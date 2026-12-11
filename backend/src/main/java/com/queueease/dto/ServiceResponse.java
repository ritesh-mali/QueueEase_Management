package com.queueease.dto;

import com.queueease.entity.Service;

public class ServiceResponse {
    private Long id;
    private Long serviceCentreId;
    private String serviceCentreName;
    private String name;
    private String description;
    private Integer estimatedDurationMinutes;
    private Integer maxDailyTokens;
    private boolean active;

    public static ServiceResponse from(Service service) {
        ServiceResponse dto = new ServiceResponse();
        dto.setId(service.getId());
        dto.setServiceCentreId(service.getServiceCentre().getId());
        dto.setServiceCentreName(service.getServiceCentre().getName());
        dto.setName(service.getName());
        dto.setDescription(service.getDescription());
        dto.setEstimatedDurationMinutes(service.getEstimatedDurationMinutes());
        dto.setMaxDailyTokens(service.getMaxDailyTokens());
        dto.setActive(service.isActive());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getServiceCentreId() {
        return serviceCentreId;
    }

    public void setServiceCentreId(Long serviceCentreId) {
        this.serviceCentreId = serviceCentreId;
    }

    public String getServiceCentreName() {
        return serviceCentreName;
    }

    public void setServiceCentreName(String serviceCentreName) {
        this.serviceCentreName = serviceCentreName;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getEstimatedDurationMinutes() {
        return estimatedDurationMinutes;
    }

    public void setEstimatedDurationMinutes(Integer estimatedDurationMinutes) {
        this.estimatedDurationMinutes = estimatedDurationMinutes;
    }

    public Integer getMaxDailyTokens() {
        return maxDailyTokens;
    }

    public void setMaxDailyTokens(Integer maxDailyTokens) {
        this.maxDailyTokens = maxDailyTokens;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }
}
