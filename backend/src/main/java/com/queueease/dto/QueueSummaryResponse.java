package com.queueease.dto;

import com.queueease.entity.QueueStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class QueueSummaryResponse {
    private Long id;
    private Long serviceId;
    private String serviceName;
    private Integer serviceDurationMinutes;
    private Integer maxDailyTokens;
    private Long serviceCentreId;
    private String serviceCentreName;
    private LocalDate queueDate;
    private QueueStatus status;
    private Integer lastTokenNumber;
    private Long assignedStaffId;
    private String assignedStaffName;
    private String currentlyServingToken;
    private long waitingCount;
    private long completedCount;
    private long skippedCount;
    private long cancelledCount;
    private int estimatedWaitMinutesForNewBooking;
    private LocalDateTime openedAt;
    private LocalDateTime closedAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getServiceId() {
        return serviceId;
    }

    public void setServiceId(Long serviceId) {
        this.serviceId = serviceId;
    }

    public String getServiceName() {
        return serviceName;
    }

    public void setServiceName(String serviceName) {
        this.serviceName = serviceName;
    }

    public Integer getServiceDurationMinutes() {
        return serviceDurationMinutes;
    }

    public void setServiceDurationMinutes(Integer serviceDurationMinutes) {
        this.serviceDurationMinutes = serviceDurationMinutes;
    }

    public Integer getMaxDailyTokens() {
        return maxDailyTokens;
    }

    public void setMaxDailyTokens(Integer maxDailyTokens) {
        this.maxDailyTokens = maxDailyTokens;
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

    public LocalDate getQueueDate() {
        return queueDate;
    }

    public void setQueueDate(LocalDate queueDate) {
        this.queueDate = queueDate;
    }

    public QueueStatus getStatus() {
        return status;
    }

    public void setStatus(QueueStatus status) {
        this.status = status;
    }

    public Integer getLastTokenNumber() {
        return lastTokenNumber;
    }

    public void setLastTokenNumber(Integer lastTokenNumber) {
        this.lastTokenNumber = lastTokenNumber;
    }

    public Long getAssignedStaffId() {
        return assignedStaffId;
    }

    public void setAssignedStaffId(Long assignedStaffId) {
        this.assignedStaffId = assignedStaffId;
    }

    public String getAssignedStaffName() {
        return assignedStaffName;
    }

    public void setAssignedStaffName(String assignedStaffName) {
        this.assignedStaffName = assignedStaffName;
    }

    public String getCurrentlyServingToken() {
        return currentlyServingToken;
    }

    public void setCurrentlyServingToken(String currentlyServingToken) {
        this.currentlyServingToken = currentlyServingToken;
    }

    public long getWaitingCount() {
        return waitingCount;
    }

    public void setWaitingCount(long waitingCount) {
        this.waitingCount = waitingCount;
    }

    public long getCompletedCount() {
        return completedCount;
    }

    public void setCompletedCount(long completedCount) {
        this.completedCount = completedCount;
    }

    public long getSkippedCount() {
        return skippedCount;
    }

    public void setSkippedCount(long skippedCount) {
        this.skippedCount = skippedCount;
    }

    public long getCancelledCount() {
        return cancelledCount;
    }

    public void setCancelledCount(long cancelledCount) {
        this.cancelledCount = cancelledCount;
    }

    public int getEstimatedWaitMinutesForNewBooking() {
        return estimatedWaitMinutesForNewBooking;
    }

    public void setEstimatedWaitMinutesForNewBooking(int estimatedWaitMinutesForNewBooking) {
        this.estimatedWaitMinutesForNewBooking = estimatedWaitMinutesForNewBooking;
    }

    public LocalDateTime getOpenedAt() {
        return openedAt;
    }

    public void setOpenedAt(LocalDateTime openedAt) {
        this.openedAt = openedAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(LocalDateTime closedAt) {
        this.closedAt = closedAt;
    }
}
