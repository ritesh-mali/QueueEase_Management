package com.queueease.repository;

import com.queueease.entity.Queue;
import com.queueease.entity.QueueStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface QueueRepository extends JpaRepository<Queue, Long> {

    Optional<Queue> findByServiceIdAndQueueDate(Long serviceId, LocalDate queueDate);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM Queue q WHERE q.id = :id")
    Optional<Queue> findByIdWithLock(@Param("id") Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT q FROM Queue q WHERE q.service.id = :serviceId AND q.queueDate = :queueDate")
    Optional<Queue> findByServiceIdAndQueueDateWithLock(
        @Param("serviceId") Long serviceId,
        @Param("queueDate") LocalDate queueDate
    );

    @Query("""
        SELECT q FROM Queue q
        JOIN FETCH q.service s
        JOIN FETCH s.serviceCentre c
        LEFT JOIN FETCH q.assignedStaff st
        WHERE (:date IS NULL OR q.queueDate = :date)
          AND (:centreId IS NULL OR c.id = :centreId)
          AND (:status IS NULL OR q.status = :status)
        ORDER BY q.queueDate DESC, c.name ASC, s.name ASC
    """)
    List<Queue> findQueuesFiltered(
        @Param("date") LocalDate date,
        @Param("centreId") Long centreId,
        @Param("status") QueueStatus status
    );

    @Query("""
        SELECT q FROM Queue q
        JOIN FETCH q.service s
        JOIN FETCH s.serviceCentre c
        LEFT JOIN FETCH q.assignedStaff st
        WHERE q.queueDate = :date
          AND (
            st.id = :staffId
            OR (:centreId IS NOT NULL AND c.id = :centreId)
          )
        ORDER BY c.name ASC, s.name ASC
    """)
    List<Queue> findStaffQueuesForDate(
        @Param("staffId") Long staffId,
        @Param("centreId") Long centreId,
        @Param("date") LocalDate date
    );

    long countByQueueDateAndStatus(LocalDate queueDate, QueueStatus status);
}
