package com.queueease.service;

import com.queueease.dto.AppointmentResponse;
import com.queueease.dto.BookAppointmentRequest;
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
import com.queueease.repository.ServiceRepository;
import com.queueease.repository.UserRepository;
import com.queueease.security.CustomUserDetails;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;
    private final QueueHelperService queueHelperService;

    public AppointmentService(
        AppointmentRepository appointmentRepository,
        ServiceRepository serviceRepository,
        UserRepository userRepository,
        QueueHelperService queueHelperService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
        this.queueHelperService = queueHelperService;
    }

    @Transactional
    public AppointmentResponse bookAppointment(Long customerId, BookAppointmentRequest request) {
        LocalDate date = request.getAppointmentDate();
        if (date.isBefore(LocalDate.now())) {
            throw new BadRequestException("Appointment date cannot be in the past");
        }

        User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer account not found"));

        com.queueease.entity.Service service = serviceRepository.findById(request.getServiceId())
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        if (!service.isActive() || !service.getServiceCentre().isActive()) {
            throw new BadRequestException("This service or service centre is currently unavailable for booking");
        }

        boolean alreadyBooked = appointmentRepository.existsByCustomerIdAndServiceIdAndAppointmentDateAndStatusIn(
            customerId,
            service.getId(),
            date,
            List.of(AppointmentStatus.WAITING, AppointmentStatus.SERVING)
        );
        if (alreadyBooked) {
            throw new ConflictException("You already have an active appointment for this service on " + date);
        }

        Queue queue = queueHelperService.getOrCreateQueueWithLock(service, date);

        if (queue.getStatus() != QueueStatus.OPEN) {
            throw new ConflictException("The queue for " + service.getName() + " on " + date + " is currently closed");
        }

        long cancelledCount = appointmentRepository.countByQueueIdAndStatus(queue.getId(), AppointmentStatus.CANCELLED);
        long activeIssuedTokens = queue.getLastTokenNumber() - cancelledCount;
        if (activeIssuedTokens >= service.getMaxDailyTokens()) {
            throw new ConflictException("Daily booking capacity has been reached for " + service.getName() + " on " + date);
        }

        int nextSequence = queue.getLastTokenNumber() + 1;
        queue.setLastTokenNumber(nextSequence);
        String tokenNumber = String.format("T-%03d", nextSequence);

        Appointment appointment = new Appointment();
        appointment.setCustomer(customer);
        appointment.setServiceCentre(service.getServiceCentre());
        appointment.setService(service);
        appointment.setQueue(queue);
        appointment.setAppointmentDate(date);
        appointment.setTokenSequence(nextSequence);
        appointment.setTokenNumber(tokenNumber);
        appointment.setStatus(AppointmentStatus.WAITING);
        appointment.setNotes(request.getNotes() != null && !request.getNotes().isBlank() ? request.getNotes().trim() : null);

        Appointment saved = appointmentRepository.save(appointment);
        return queueHelperService.toAppointmentResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponse> getMyAppointments(Long customerId) {
        return appointmentRepository.findByCustomerIdWithDetails(customerId)
            .stream()
            .map(queueHelperService::toAppointmentResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public AppointmentResponse getAppointmentById(Long appointmentId, CustomUserDetails currentUser) {
        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (currentUser.getRole() == Role.CUSTOMER
            && !appointment.getCustomer().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("You can only view your own appointments");
        }

        return queueHelperService.toAppointmentResponse(appointment);
    }

    @Transactional
    public AppointmentResponse cancelAppointment(Long appointmentId, CustomUserDetails currentUser) {
        Appointment appointment = appointmentRepository.findByIdWithDetails(appointmentId)
            .orElseThrow(() -> new ResourceNotFoundException("Appointment not found"));

        if (currentUser.getRole() == Role.CUSTOMER
            && !appointment.getCustomer().getId().equals(currentUser.getId())) {
            throw new AccessDeniedException("You can only cancel your own appointments");
        }

        if (appointment.getStatus() != AppointmentStatus.WAITING) {
            throw new ConflictException("Only appointments in WAITING status can be cancelled (current status: " + appointment.getStatus() + ")");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setCancelledAt(LocalDateTime.now());
        Appointment saved = appointmentRepository.save(appointment);
        return queueHelperService.toAppointmentResponse(saved);
    }
}
