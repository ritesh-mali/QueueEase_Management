package com.queueease.repository;

import com.queueease.entity.Appointment;
import com.queueease.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.serviceCentre c
        JOIN FETCH a.service s
        JOIN FETCH a.queue q
        JOIN FETCH a.customer u
        WHERE a.customer.id = :customerId
        ORDER BY a.appointmentDate DESC, a.bookedAt DESC
    """)
    List<Appointment> findByCustomerIdWithDetails(@Param("customerId") Long customerId);

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.serviceCentre c
        JOIN FETCH a.service s
        JOIN FETCH a.queue q
        JOIN FETCH a.customer u
        WHERE a.id = :id
    """)
    Optional<Appointment> findByIdWithDetails(@Param("id") Long id);

    Optional<Appointment> findFirstByQueueIdAndStatusOrderByTokenSequenceAsc(Long queueId, AppointmentStatus status);

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.customer u
        WHERE a.queue.id = :queueId
        ORDER BY a.tokenSequence ASC
    """)
    List<Appointment> findByQueueIdWithCustomerOrderByTokenSequenceAsc(@Param("queueId") Long queueId);

    long countByQueueIdAndStatus(Long queueId, AppointmentStatus status);

    long countByQueueIdAndStatusAndTokenSequenceLessThan(Long queueId, AppointmentStatus status, Integer tokenSequence);

    boolean existsByCustomerIdAndServiceIdAndAppointmentDateAndStatusIn(
        Long customerId,
        Long serviceId,
        LocalDate appointmentDate,
        List<AppointmentStatus> statuses
    );

    @Query("""
        SELECT a FROM Appointment a
        JOIN FETCH a.serviceCentre c
        JOIN FETCH a.service s
        JOIN FETCH a.queue q
        JOIN FETCH a.customer u
        WHERE (:date IS NULL OR a.appointmentDate = :date)
          AND (:centreId IS NULL OR c.id = :centreId)
          AND (:serviceId IS NULL OR s.id = :serviceId)
          AND (:status IS NULL OR a.status = :status)
        ORDER BY a.appointmentDate DESC, a.tokenSequence ASC
    """)
    List<Appointment> findAppointmentsFiltered(
        @Param("date") LocalDate date,
        @Param("centreId") Long centreId,
        @Param("serviceId") Long serviceId,
        @Param("status") AppointmentStatus status
    );

    long countByAppointmentDate(LocalDate appointmentDate);

    long countByAppointmentDateAndStatus(LocalDate appointmentDate, AppointmentStatus status);
}
