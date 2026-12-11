package com.queueease.repository;

import com.queueease.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByServiceCentreIdOrderByNameAsc(Long serviceCentreId);
    List<Service> findByServiceCentreIdAndActiveTrueOrderByNameAsc(Long serviceCentreId);
    List<Service> findAllByOrderByServiceCentreNameAscNameAsc();
    boolean existsByServiceCentreIdAndNameIgnoreCase(Long serviceCentreId, String name);
    boolean existsByServiceCentreIdAndNameIgnoreCaseAndIdNot(Long serviceCentreId, String name, Long id);
    long countByActiveTrue();
}
