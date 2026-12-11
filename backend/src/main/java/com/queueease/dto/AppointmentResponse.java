package com.queueease.dto;

import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.QueueStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class AppointmentResponse {
    private Long id;
    private Long customerId;
    private String customerName;
    private String customerEmail;
    private String customerPhone;
    private Long serviceCentreId;
    private String serviceCentreName;
    private String serviceCentreCity;
    private String serviceCentreAddress;
    private Long serviceId;
    private String serviceName;
    private Integer serviceDurationMinutes;
    private Long queueId;
    private QueueStatus queueStatus;
    private LocalDate appointmentDate;
    private Integer tokenSequence;
    private String tokenNumber;
    private AppointmentStatus status;
    private String notes;
    private String currentlyServingToken;
    private Integer peopleAhead;
    private Integer queuePosition;
    private Integer estimatedWaitMinutes;
    private Long totalWaitingInQueue;
    private LocalDateTime bookedAt;
    private LocalDateTime calledAt;
    private LocalDateTime completedAt;
    private LocalDateTime cancelledAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public void setCustomerId(Long customerId) {
        this.customerId = customerId;
    }

    public String getCustomerName() {
        return customerName;
    }

    public void setCustomerName(String customerName) {
        this.customerName = customerName;
    }

    public String getCustomerEmail() {
        return customerEmail;
    }

    public void setCustomerEmail(String customerEmail) {
        this.customerEmail = customerEmail;
    }

    public String getCustomerPhone() {
        return customerPhone;
    }

    public void setCustomerPhone(String customerPhone) {
        this.customerPhone = customerPhone;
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

    public String getServiceCentreCity() {
        return serviceCentreCity;
    }

    public void setServiceCentreCity(String serviceCentreCity) {
        this.serviceCentreCity = serviceCentreCity;
    }

    public String getServiceCentreAddress() {
        return serviceCentreAddress;
    }

    public void setServiceCentreAddress(String serviceCentreAddress) {
        this.serviceCentreAddress = serviceCentreAddress;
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

    public Long getQueueId() {
        return queueId;
    }

    public void setQueueId(Long queueId) {
        this.queueId = queueId;
    }

    public QueueStatus getQueueStatus() {
        return queueStatus;
    }

    public void setQueueStatus(QueueStatus queueStatus) {
        this.queueStatus = queueStatus;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public Integer getTokenSequence() {
        return tokenSequence;
    }

    public void setTokenSequence(Integer tokenSequence) {
        this.tokenSequence = tokenSequence;
    }

    public String getTokenNumber() {
        return tokenNumber;
    }

    public void setTokenNumber(String tokenNumber) {
        this.tokenNumber = tokenNumber;
    }

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getCurrentlyServingToken() {
        return currentlyServingToken;
    }

    public void setCurrentlyServingToken(String currentlyServingToken) {
        this.currentlyServingToken = currentlyServingToken;
    }

    public Integer getPeopleAhead() {
        return peopleAhead;
    }

    public void setPeopleAhead(Integer peopleAhead) {
        this.peopleAhead = peopleAhead;
    }

    public Integer getQueuePosition() {
        return queuePosition;
    }

    public void setQueuePosition(Integer queuePosition) {
        this.queuePosition = queuePosition;
    }

    public Integer getEstimatedWaitMinutes() {
        return estimatedWaitMinutes;
    }

    public void setEstimatedWaitMinutes(Integer estimatedWaitMinutes) {
        this.estimatedWaitMinutes = estimatedWaitMinutes;
    }

    public Long getTotalWaitingInQueue() {
        return totalWaitingInQueue;
    }

    public void setTotalWaitingInQueue(Long totalWaitingInQueue) {
        this.totalWaitingInQueue = totalWaitingInQueue;
    }

    public LocalDateTime getBookedAt() {
        return bookedAt;
    }

    public void setBookedAt(LocalDateTime bookedAt) {
        this.bookedAt = bookedAt;
    }

    public LocalDateTime getCalledAt() {
        return calledAt;
    }

    public void setCalledAt(LocalDateTime calledAt) {
        this.calledAt = calledAt;
    }

    public LocalDateTime getCompletedAt() {
        return completedAt;
    }

    public void setCompletedAt(LocalDateTime completedAt) {
        this.completedAt = completedAt;
    }

    public LocalDateTime getCancelledAt() {
        return cancelledAt;
    }

    public void setCancelledAt(LocalDateTime cancelledAt) {
        this.cancelledAt = cancelledAt;
    }
}
