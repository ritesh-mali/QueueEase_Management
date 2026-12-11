package com.queueease.service;

import com.queueease.dto.ServiceCentreRequest;
import com.queueease.dto.ServiceCentreResponse;
import com.queueease.dto.ServiceResponse;
import com.queueease.entity.CentreCategory;
import com.queueease.entity.ServiceCentre;
import com.queueease.exception.BadRequestException;
import com.queueease.exception.ResourceNotFoundException;
import com.queueease.repository.ServiceCentreRepository;
import com.queueease.repository.ServiceRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ServiceCentreService {

    private final ServiceCentreRepository centreRepository;
    private final ServiceRepository serviceRepository;

    public ServiceCentreService(
        ServiceCentreRepository centreRepository,
        ServiceRepository serviceRepository
    ) {
        this.centreRepository = centreRepository;
        this.serviceRepository = serviceRepository;
    }

    @Transactional(readOnly = true)
    public List<ServiceCentreResponse> getActiveCentres(CentreCategory category, String city, String search) {
        String cityFilter = (city != null && !city.isBlank()) ? city.trim() : null;
        String searchFilter = (search != null && !search.isBlank()) ? search.trim() : null;

        return centreRepository.searchActiveCentres(category, cityFilter, searchFilter)
            .stream()
            .map(centre -> {
                ServiceCentreResponse dto = ServiceCentreResponse.from(centre);
                List<ServiceResponse> services = serviceRepository
                    .findByServiceCentreIdAndActiveTrueOrderByNameAsc(centre.getId())
                    .stream()
                    .map(ServiceResponse::from)
                    .toList();
                dto.setServiceCount(services.size());
                dto.setServices(services);
                return dto;
            })
            .toList();
    }

    @Transactional(readOnly = true)
    public ServiceCentreResponse getCentreDetails(Long id) {
        ServiceCentre centre = centreRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));
        if (!centre.isActive()) {
            throw new ResourceNotFoundException("Service centre is currently inactive");
        }
        ServiceCentreResponse dto = ServiceCentreResponse.from(centre);
        List<ServiceResponse> services = serviceRepository
            .findByServiceCentreIdAndActiveTrueOrderByNameAsc(centre.getId())
            .stream()
            .map(ServiceResponse::from)
            .toList();
        dto.setServiceCount(services.size());
        dto.setServices(services);
        return dto;
    }

    @Transactional(readOnly = true)
    public List<ServiceResponse> getActiveServicesForCentre(Long centreId) {
        ServiceCentre centre = centreRepository.findById(centreId)
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));
        if (!centre.isActive()) {
            throw new ResourceNotFoundException("Service centre is currently inactive");
        }
        return serviceRepository.findByServiceCentreIdAndActiveTrueOrderByNameAsc(centreId)
            .stream()
            .map(ServiceResponse::from)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ServiceCentreResponse> getAllCentresForAdmin() {
        return centreRepository.findAllByOrderByNameAsc()
            .stream()
            .map(centre -> {
                ServiceCentreResponse dto = ServiceCentreResponse.from(centre);
                int count = serviceRepository.findByServiceCentreIdOrderByNameAsc(centre.getId()).size();
                dto.setServiceCount(count);
                return dto;
            })
            .toList();
    }

    @Transactional
    public ServiceCentreResponse createCentre(ServiceCentreRequest request) {
        validateTimings(request);
        ServiceCentre centre = new ServiceCentre();
        applyRequest(centre, request);
        ServiceCentre saved = centreRepository.save(centre);
        ServiceCentreResponse dto = ServiceCentreResponse.from(saved);
        dto.setServiceCount(0);
        return dto;
    }

    @Transactional
    public ServiceCentreResponse updateCentre(Long id, ServiceCentreRequest request) {
        validateTimings(request);
        ServiceCentre centre = centreRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));
        applyRequest(centre, request);
        ServiceCentre saved = centreRepository.save(centre);
        ServiceCentreResponse dto = ServiceCentreResponse.from(saved);
        dto.setServiceCount(serviceRepository.findByServiceCentreIdOrderByNameAsc(saved.getId()).size());
        return dto;
    }

    @Transactional
    public ServiceCentreResponse toggleCentreStatus(Long id, boolean active) {
        ServiceCentre centre = centreRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service centre not found"));
        centre.setActive(active);
        ServiceCentre saved = centreRepository.save(centre);
        ServiceCentreResponse dto = ServiceCentreResponse.from(saved);
        dto.setServiceCount(serviceRepository.findByServiceCentreIdOrderByNameAsc(saved.getId()).size());
        return dto;
    }

    private void validateTimings(ServiceCentreRequest request) {
        if (!request.getClosingTime().isAfter(request.getOpeningTime())) {
            throw new BadRequestException("Closing time must be after opening time");
        }
    }

    private void applyRequest(ServiceCentre centre, ServiceCentreRequest request) {
        centre.setName(request.getName().trim());
        centre.setCategory(request.getCategory());
        centre.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        centre.setAddress(request.getAddress().trim());
        centre.setCity(request.getCity().trim());
        centre.setPhone(request.getPhone().trim());
        centre.setOpeningTime(request.getOpeningTime());
        centre.setClosingTime(request.getClosingTime());
        if (request.getActive() != null) {
            centre.setActive(request.getActive());
        }
    }
}
