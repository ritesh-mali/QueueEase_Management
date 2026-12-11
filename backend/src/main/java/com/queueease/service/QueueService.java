package com.queueease.service;

import com.queueease.dto.AppointmentResponse;
import com.queueease.dto.OpenQueueRequest;
import com.queueease.dto.QueueDetailResponse;
import com.queueease.dto.QueueSummaryResponse;
import com.queueease.entity.Appointment;
import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.Queue;
import com.queueease.entity.QueueStatus;
import com.queueease.entity.Role;
import com.queueease.entity.User;
import com.queueease.exception.BadRequestException;
import com.queueease.exception.ConflictException;
import com.queueease.exception.ResourceNotFoundException;
import com.queueease.repository.AppointmentRepository;
import com.queueease.repository.QueueRepository;
import com.queueease.repository.ServiceRepository;
import com.queueease.repository.UserRepository;
import com.queueease.security.CustomUserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class QueueService {

    private final QueueRepository queueRepository;
    private final AppointmentRepository appointmentRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;
    private final QueueHelperService queueHelperService;

    public QueueService(
        QueueRepository queueRepository,
        AppointmentRepository appointmentRepository,
        ServiceRepository serviceRepository,
        UserRepository userRepository,
        QueueHelperService queueHelperService
    ) {
        this.queueRepository = queueRepository;
        this.appointmentRepository = appointmentRepository;
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
        this.queueHelperService = queueHelperService;
    }

    @Transactional(readOnly = true)
    public QueueSummaryResponse getPublicQueueStatus(Long serviceId, LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        com.queueease.entity.Service service = serviceRepository.findById(serviceId)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        Optional<Queue> queueOpt = queueRepository.findByServiceIdAndQueueDate(serviceId, targetDate);
        if (queueOpt.isPresent()) {
            return queueHelperService.toQueueSummary(queueOpt.get());
        }

        QueueSummaryResponse summary = new QueueSummaryResponse();
        summary.setServiceId(service.getId());
        summary.setServiceName(service.getName());
        summary.setServiceDurationMinutes(service.getEstimatedDurationMinutes());
        summary.setMaxDailyTokens(service.getMaxDailyTokens());
        summary.setServiceCentreId(service.getServiceCentre().getId());
        summary.setServiceCentreName(service.getServiceCentre().getName());
        summary.setQueueDate(targetDate);
        summary.setStatus(QueueStatus.OPEN);
        summary.setLastTokenNumber(0);
        summary.setWaitingCount(0);
        summary.setCompletedCount(0);
        summary.setSkippedCount(0);
        summary.setCancelledCount(0);
        summary.setEstimatedWaitMinutesForNewBooking(0);
        return summary;
    }

    @Transactional(readOnly = true)
    public List<QueueSummaryResponse> getStaffQueues(CustomUserDetails staffUser, LocalDate date) {
        LocalDate targetDate = date != null ? date : LocalDate.now();
        List<Queue> queues;
        if (staffUser.getRole() == Role.ADMIN) {
            queues = queueRepository.findQueuesFiltered(targetDate, null, null);
        } else {
            queues = queueRepository.findStaffQueuesForDate(
                staffUser.getId(),
                staffUser.getAssignedCentreId(),
                targetDate
            );
        }
        return queues.stream().map(queueHelperService::toQueueSummary).toList();
    }

    @Transactional(readOnly = true)
    public QueueDetailResponse getQueueDetails(Long queueId) {
        Queue queue = queueRepository.findById(queueId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        List<Appointment> all = appointmentRepository.findByQueueIdWithCustomerOrderByTokenSequenceAsc(queueId);

        AppointmentResponse serving = all.stream()
            .filter(a -> a.getStatus() == AppointmentStatus.SERVING)
            .findFirst()
            .map(queueHelperService::toAppointmentResponse)
            .orElse(null);

        List<AppointmentResponse> waiting = all.stream()
            .filter(a -> a.getStatus() == AppointmentStatus.WAITING)
            .map(queueHelperService::toAppointmentResponse)
            .toList();

        List<AppointmentResponse> history = all.stream()
            .filter(a -> a.getStatus() != AppointmentStatus.WAITING && a.getStatus() != AppointmentStatus.SERVING)
            .map(queueHelperService::toAppointmentResponse)
            .toList();

        QueueDetailResponse detail = new QueueDetailResponse();
        detail.setSummary(queueHelperService.toQueueSummary(queue));
        detail.setCurrentlyServing(serving);
        detail.setWaitingAppointments(waiting);
        detail.setHistoryAppointments(history);
        return detail;
    }

    @Transactional
    public QueueDetailResponse callNextCustomer(Long queueId) {
        Queue queue = queueRepository.findByIdWithLock(queueId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        if (queue.getStatus() != QueueStatus.OPEN) {
            throw new ConflictException("Cannot call customers when the queue is CLOSED");
        }

        Optional<Appointment> currentlyServing = appointmentRepository
            .findFirstByQueueIdAndStatusOrderByTokenSequenceAsc(queueId, AppointmentStatus.SERVING);
        if (currentlyServing.isPresent()) {
            throw new ConflictException(
                "Token " + currentlyServing.get().getTokenNumber()
                    + " is currently being served. Mark it completed or skipped before calling the next customer."
            );
        }

        Appointment nextWaiting = appointmentRepository
            .findFirstByQueueIdAndStatusOrderByTokenSequenceAsc(queueId, AppointmentStatus.WAITING)
            .orElseThrow(() -> new ConflictException("No waiting customers remaining in this queue"));

        nextWaiting.setStatus(AppointmentStatus.SERVING);
        nextWaiting.setCalledAt(LocalDateTime.now());
        appointmentRepository.saveAndFlush(nextWaiting);

        return getQueueDetails(queueId);
    }

    @Transactional
    public QueueDetailResponse completeAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        queueRepository.findByIdWithLock(appointment.getQueue().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        if (appointment.getStatus() != AppointmentStatus.SERVING) {
            throw new ConflictException("Only an appointment in SERVING status can be marked as completed");
        }

        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointment.setCompletedAt(LocalDateTime.now());
        appointmentRepository.saveAndFlush(appointment);

        return getQueueDetails(appointment.getQueue().getId());
    }

    @Transactional
    public QueueDetailResponse skipAppointment(Long appointmentId) {
        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        queueRepository.findByIdWithLock(appointment.getQueue().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        if (appointment.getStatus() != AppointmentStatus.WAITING && appointment.getStatus() != AppointmentStatus.SERVING) {
            throw new ConflictException("Only WAITING or SERVING appointments can be skipped");
        }

        appointment.setStatus(AppointmentStatus.SKIPPED);
        appointment.setCompletedAt(LocalDateTime.now());
        appointmentRepository.saveAndFlush(appointment);

        return getQueueDetails(appointment.getQueue().getId());
    }

    @Transactional(readOnly = true)
    public List<QueueSummaryResponse> getAllQueuesFiltered(LocalDate date, Long centreId, QueueStatus status) {
        return queueRepository.findQueuesFiltered(date, centreId, status)
            .stream()
            .map(queueHelperService::toQueueSummary)
            .toList();
    }

    @Transactional
    public QueueSummaryResponse openOrCreateQueue(OpenQueueRequest request) {
        com.queueease.entity.Service service = serviceRepository.findById(request.getServiceId())
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        Queue queue = queueHelperService.getOrCreateQueueWithLock(service, request.getQueueDate());
        queue.setStatus(QueueStatus.OPEN);
        queue.setOpenedAt(LocalDateTime.now());
        queue.setClosedAt(null);

        if (request.getAssignedStaffId() != null) {
            User staff = validateStaffUser(request.getAssignedStaffId());
            queue.setAssignedStaff(staff);
        }

        return queueHelperService.toQueueSummary(queueRepository.save(queue));
    }

    @Transactional
    public QueueSummaryResponse openQueue(Long queueId) {
        Queue queue = queueRepository.findByIdWithLock(queueId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));
        queue.setStatus(QueueStatus.OPEN);
        queue.setOpenedAt(LocalDateTime.now());
        queue.setClosedAt(null);
        return queueHelperService.toQueueSummary(queueRepository.save(queue));
    }

    @Transactional
    public QueueSummaryResponse closeQueue(Long queueId) {
        Queue queue = queueRepository.findByIdWithLock(queueId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));
        queue.setStatus(QueueStatus.CLOSED);
        queue.setClosedAt(LocalDateTime.now());
        return queueHelperService.toQueueSummary(queueRepository.save(queue));
    }

    @Transactional
    public QueueSummaryResponse assignStaff(Long queueId, Long staffId) {
        Queue queue = queueRepository.findByIdWithLock(queueId)
            .orElseThrow(() -> new ResourceNotFoundException("Queue not found"));

        if (staffId == null) {
            queue.setAssignedStaff(null);
        } else {
            queue.setAssignedStaff(validateStaffUser(staffId));
        }
        return queueHelperService.toQueueSummary(queueRepository.save(queue));
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getAppointmentsFiltered(
        LocalDate date,
        Long centreId,
        Long serviceId,
        AppointmentStatus status
    ) {
        return appointmentRepository.findAppointmentsFiltered(date, centreId, serviceId, status)
            .stream()
            .map(queueHelperService::toAppointmentResponse)
            .toList();
    }

    private User validateStaffUser(Long staffId) {
        User staff = userRepository.findById(staffId)
            .orElseThrow(() -> new ResourceNotFoundException("Staff member not found"));
        if (staff.getRole() != Role.STAFF && staff.getRole() != Role.ADMIN) {
            throw new BadRequestException("Selected user is not a staff member");
        }
        return staff;
    }
}
