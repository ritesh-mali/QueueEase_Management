package com.queueease.repository;

import com.queueease.entity.CentreCategory;
import com.queueease.entity.ServiceCentre;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceCentreRepository extends JpaRepository<ServiceCentre, Long> {

    List<ServiceCentre> findAllByOrderByNameAsc();

    List<ServiceCentre> findByActiveTrueOrderByNameAsc();

    @Query("""
        SELECT c FROM ServiceCentre c
        WHERE c.active = true
          AND (:category IS NULL OR c.category = :category)
          AND (:city IS NULL OR LOWER(c.city) LIKE LOWER(CONCAT('%', :city, '%')))
          AND (:search IS NULL OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.description) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(c.address) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY c.name ASC
    """)
    List<ServiceCentre> searchActiveCentres(
        @Param("category") CentreCategory category,
        @Param("city") String city,
        @Param("search") String search
    );

    long countByActiveTrue();
}
