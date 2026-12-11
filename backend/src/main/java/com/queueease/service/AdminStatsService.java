package com.queueease.service;

import com.queueease.dto.AdminStatsResponse;
import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.QueueStatus;
import com.queueease.entity.Role;
import com.queueease.repository.AppointmentRepository;
import com.queueease.repository.QueueRepository;
import com.queueease.repository.ServiceCentreRepository;
import com.queueease.repository.ServiceRepository;
import com.queueease.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

@Service
public class AdminStatsService {

    private final ServiceCentreRepository centreRepository;
    private final ServiceRepository serviceRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final QueueRepository queueRepository;

    public AdminStatsService(
        ServiceCentreRepository centreRepository,
        ServiceRepository serviceRepository,
        UserRepository userRepository,
        AppointmentRepository appointmentRepository,
        QueueRepository queueRepository
    ) {
        this.centreRepository = centreRepository;
        this.serviceRepository = serviceRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.queueRepository = queueRepository;
    }

    @Transactional(readOnly = true)
    public AdminStatsResponse getDashboardStats() {
        LocalDate today = LocalDate.now();
        AdminStatsResponse stats = new AdminStatsResponse();
        stats.setTotalCentres(centreRepository.count());
        stats.setActiveCentres(centreRepository.countByActiveTrue());
        stats.setTotalServices(serviceRepository.count());
        stats.setActiveServices(serviceRepository.countByActiveTrue());
        stats.setTotalStaff(userRepository.countByRole(Role.STAFF));
        stats.setTotalCustomers(userRepository.countByRole(Role.CUSTOMER));
        stats.setTodayAppointments(appointmentRepository.countByAppointmentDate(today));
        stats.setTodayWaiting(appointmentRepository.countByAppointmentDateAndStatus(today, AppointmentStatus.WAITING));
        stats.setTodayServing(appointmentRepository.countByAppointmentDateAndStatus(today, AppointmentStatus.SERVING));
        stats.setTodayCompleted(appointmentRepository.countByAppointmentDateAndStatus(today, AppointmentStatus.COMPLETED));
        stats.setTodayCancelled(appointmentRepository.countByAppointmentDateAndStatus(today, AppointmentStatus.CANCELLED));
        stats.setOpenQueuesToday(queueRepository.countByQueueDateAndStatus(today, QueueStatus.OPEN));
        return stats;
    }
}
