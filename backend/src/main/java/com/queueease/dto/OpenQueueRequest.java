package com.queueease.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class OpenQueueRequest {

    @NotNull(message = "Service ID is required")
    private Long serviceId;

    @NotNull(message = "Queue date is required")
    private LocalDate queueDate;

    private Long assignedStaffId;

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public LocalDate getQueueDate() {
        return queueDate;
    }

    public void setQueueDate(LocalDate queueDate) {
        this.queueDate = queueDate;
    }

    public Long getAssignedStaffId() {
        return assignedStaffId;
    }

    public void setAssignedStaffId(Long assignedStaffId) {
        this.assignedStaffId = assignedStaffId;
    }
}
