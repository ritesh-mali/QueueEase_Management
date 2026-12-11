package com.queueease.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ServiceRequest {

    @NotNull(message = "Service centre is required")
    private Long serviceCentreId;

    @NotBlank(message = "Service name is required")
    @Size(min = 2, max = 150, message = "Service name must be between 2 and 150 characters")
    private String name;

    @Size(max = 500, message = "Description must not exceed 500 characters")
    private String description;

    @NotNull(message = "Estimated duration is required")
    @Min(value = 1, message = "Estimated duration must be at least 1 minute")
    @Max(value = 480, message = "Estimated duration cannot exceed 480 minutes")
    private Integer estimatedDurationMinutes;

    @NotNull(message = "Max daily tokens is required")
    @Min(value = 1, message = "Max daily tokens must be at least 1")
    @Max(value = 1000, message = "Max daily tokens cannot exceed 1000")
    private Integer maxDailyTokens;

    private Boolean active = true;

    public Long getServiceCentreId() {
        return serviceCentreId;
    }

    public void setServiceCentreId(Long serviceCentreId) {
        this.serviceCentreId = serviceCentreId;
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

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}
