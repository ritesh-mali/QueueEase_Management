package com.queueease.service;

import com.queueease.dto.AppointmentResponse;
import com.queueease.dto.QueueSummaryResponse;
import com.queueease.entity.Appointment;
import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.Queue;
import com.queueease.entity.Service;
import com.queueease.exception.ResourceNotFoundException;
import com.queueease.repository.AppointmentRepository;
import com.queueease.repository.QueueRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Optional;

@Component
public class QueueHelperService {

    private final QueueRepository queueRepository;
    private final AppointmentRepository appointmentRepository;
    private final QueueCreationService queueCreationService;

    public QueueHelperService(
        QueueRepository queueRepository,
        AppointmentRepository appointmentRepository,
        QueueCreationService queueCreationService
    ) {
        this.queueRepository = queueRepository;
        this.appointmentRepository = appointmentRepository;
        this.queueCreationService = queueCreationService;
    }

    /**
     * Acquires a PESSIMISTIC_WRITE lock on the queue row for (service, date),
     * safely creating the row first if simultaneous requests arrive before any queue exists.
     */
    public Queue getOrCreateQueueWithLock(Service service, LocalDate date) {
        Optional<Queue> existing = queueRepository.findByServiceIdAndQueueDateWithLock(service.getId(), date);
        if (existing.isPresent()) {
            return existing.get();
        }
        try {
            queueCreationService.createQueueIfAbsent(service, date);
        } catch (DataIntegrityViolationException ignored) {
            // Another concurrent request created the queue row first; proceed to lock it below.
        }
        return queueRepository.findByServiceIdAndQueueDateWithLock(service.getId(), date)
            .orElseThrow(() -> new ResourceNotFoundException("Unable to lock queue for service and date"));
    }

    public AppointmentResponse toAppointmentResponse(Appointment appt) {
        Queue queue = appt.getQueue();
        Service service = appt.getService();

        Optional<Appointment> servingOpt = appointmentRepository
            .findFirstByQueueIdAndStatusOrderByTokenSequenceAsc(queue.getId(), AppointmentStatus.SERVING);

        long totalWaiting = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.WAITING);

        AppointmentResponse dto = new AppointmentResponse();
        dto.setId(appt.getId());
        dto.setCustomerId(appt.getCustomer().getId());
        dto.setCustomerName(appt.getCustomer().getFullName());
        dto.setCustomerEmail(appt.getCustomer().getEmail());
        dto.setCustomerPhone(appt.getCustomer().getPhone());
        dto.setServiceCentreId(appt.getServiceCentre().getId());
        dto.setServiceCentreName(appt.getServiceCentre().getName());
        dto.setServiceCentreCity(appt.getServiceCentre().getCity());
        dto.setServiceCentreAddress(appt.getServiceCentre().getAddress());
        dto.setServiceId(service.getId());
        dto.setServiceName(service.getName());
        dto.setServiceDurationMinutes(service.getEstimatedDurationMinutes());
        dto.setQueueId(queue.getId());
        dto.setQueueStatus(queue.getStatus());
        dto.setAppointmentDate(appt.getAppointmentDate());
        dto.setTokenSequence(appt.getTokenSequence());
        dto.setTokenNumber(appt.getTokenNumber());
        dto.setStatus(appt.getStatus());
        dto.setNotes(appt.getNotes());
        dto.setCurrentlyServingToken(servingOpt.map(Appointment::getTokenNumber).orElse(null));
        dto.setTotalWaitingInQueue(totalWaiting);
        dto.setBookedAt(appt.getBookedAt());
        dto.setCalledAt(appt.getCalledAt());
        dto.setCompletedAt(appt.getCompletedAt());
        dto.setCancelledAt(appt.getCancelledAt());

        if (appt.getStatus() == AppointmentStatus.WAITING) {
            int ahead = (int) appointmentRepository.countByQueueIdAndStatusAndTokenSequenceLessThan(
                queue.getId(), AppointmentStatus.WAITING, appt.getTokenSequence()
            );
            dto.setPeopleAhead(ahead);
            dto.setQueuePosition(ahead + 1);
            dto.setEstimatedWaitMinutes(computeEstimatedWait(
                ahead,
                service.getEstimatedDurationMinutes(),
                servingOpt.orElse(null)
            ));
        } else if (appt.getStatus() == AppointmentStatus.SERVING) {
            dto.setPeopleAhead(0);
            dto.setQueuePosition(0);
            dto.setEstimatedWaitMinutes(0);
        }

        return dto;
    }

    public QueueSummaryResponse toQueueSummary(Queue queue) {
        Service service = queue.getService();
        Optional<Appointment> servingOpt = appointmentRepository
            .findFirstByQueueIdAndStatusOrderByTokenSequenceAsc(queue.getId(), AppointmentStatus.SERVING);

        long waitingCount = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.WAITING);
        long completedCount = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.COMPLETED);
        long skippedCount = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.SKIPPED);
        long cancelledCount = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.CANCELLED);

        QueueSummaryResponse summary = new QueueSummaryResponse();
        summary.setId(queue.getId());
        summary.setServiceId(service.getId());
        summary.setServiceName(service.getName());
        summary.setServiceDurationMinutes(service.getEstimatedDurationMinutes());
        summary.setMaxDailyTokens(service.getMaxDailyTokens());
        summary.setServiceCentreId(service.getServiceCentre().getId());
        summary.setServiceCentreName(service.getServiceCentre().getName());
        summary.setQueueDate(queue.getQueueDate());
        summary.setStatus(queue.getStatus());
        summary.setLastTokenNumber(queue.getLastTokenNumber());
        if (queue.getAssignedStaff() != null) {
            summary.setAssignedStaffId(queue.getAssignedStaff().getId());
            summary.setAssignedStaffName(queue.getAssignedStaff().getFullName());
        }
        summary.setCurrentlyServingToken(servingOpt.map(Appointment::getTokenNumber).orElse(null));
        summary.setWaitingCount(waitingCount);
        summary.setCompletedCount(completedCount);
        summary.setSkippedCount(skippedCount);
        summary.setCancelledCount(cancelledCount);
        summary.setEstimatedWaitMinutesForNewBooking(computeEstimatedWait(
            (int) waitingCount,
            service.getEstimatedDurationMinutes(),
            servingOpt.orElse(null)
        ));
        summary.setOpenedAt(queue.getOpenedAt());
        summary.setClosedAt(queue.getClosedAt());
        return summary;
    }

    public int computeEstimatedWait(int waitingAhead, int durationMinutes, Appointment currentlyServing) {
        int wait = waitingAhead * durationMinutes;
        if (currentlyServing != null) {
            int remainingCurrent = durationMinutes;
            if (currentlyServing.getCalledAt() != null) {
                long elapsed = Duration.between(currentlyServing.getCalledAt(), LocalDateTime.now()).toMinutes();
                remainingCurrent = (int) Math.max(1L, durationMinutes - Math.max(0L, elapsed));
            }
            wait += remainingCurrent;
        }
        return wait;
    }
}
