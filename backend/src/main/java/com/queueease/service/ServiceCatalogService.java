package com.queueease.service;

import com.queueease.dto.ServiceRequest;
import com.queueease.dto.ServiceResponse;
import com.queueease.entity.ServiceCentre;
import com.queueease.exception.ConflictException;
import com.queueease.exception.ResourceNotFoundException;
import com.queueease.repository.ServiceCentreRepository;
import com.queueease.repository.ServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServiceCatalogService {

    private final ServiceRepository serviceRepository;
    private final ServiceCentreRepository centreRepository;

    public ServiceCatalogService(
        ServiceRepository serviceRepository,
        ServiceCentreRepository centreRepository
    ) {
        this.serviceRepository = serviceRepository;
        this.centreRepository = centreRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> getAllServices(Long centreId) {
        List<com.queueease.entity.Service> services = centreId != null
            ? serviceRepository.findByServiceCentreIdOrderByNameAsc(centreId)
            : serviceRepository.findAllByOrderByServiceCentreNameAscNameAsc();
        return services.stream().map(ServiceResponse::from).toList();
    }

    @Transactional
    public ServiceResponse createService(ServiceRequest request) {
        ServiceCentre centre = centreRepository.findById(request.getServiceCentreId())
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));

        String trimmedName = request.getName().trim();
        if (serviceRepository.existsByServiceCentreIdAndNameIgnoreCase(centre.getId(), trimmedName)) {
            throw new ConflictException("A service named '" + trimmedName + "' already exists at this centre");
        }

        com.queueease.entity.Service service = new com.queueease.entity.Service();
        service.setServiceCentre(centre);
        service.setName(trimmedName);
        service.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        service.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        service.setMaxDailyTokens(request.getMaxDailyTokens());
        service.setActive(request.getActive() == null || request.getActive());

        return ServiceResponse.from(serviceRepository.save(service));
    }

    @Transactional
    public ServiceResponse updateService(Long id, ServiceRequest request) {
        com.queueease.entity.Service service = serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));

        ServiceCentre centre = centreRepository.findById(request.getServiceCentreId())
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));

        String trimmedName = request.getName().trim();
        if (serviceRepository.existsByServiceCentreIdAndNameIgnoreCaseAndIdNot(centre.getId(), trimmedName, id)) {
            throw new ConflictException("Another service named '" + trimmedName + "' already exists at this centre");
        }

        service.setServiceCentre(centre);
        service.setName(trimmedName);
        service.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        service.setEstimatedDurationMinutes(request.getEstimatedDurationMinutes());
        service.setMaxDailyTokens(request.getMaxDailyTokens());
        if (request.getActive() != null) {
            service.setActive(request.getActive());
        }

        return ServiceResponse.from(serviceRepository.save(service));
    }

    @Transactional
    public ServiceResponse toggleServiceStatus(Long id, boolean active) {
        com.queueease.entity.Service service = serviceRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service not found"));
        service.setActive(active);
        return ServiceResponse.from(serviceRepository.save(service));
    }
}
