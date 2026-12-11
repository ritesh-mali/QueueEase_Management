package com.queueease.dto;

import java.util.List;

public class QueueDetailResponse {
    private QueueSummaryResponse summary;
    private AppointmentResponse currentlyServing;
    private List<AppointmentResponse> waitingAppointments;
    private List<AppointmentResponse> historyAppointments;

    public QueueSummaryResponse getSummary() {
        return summary;
    }

    public void setSummary(QueueSummaryResponse summary) {
        this.summary = summary;
    }

    public AppointmentResponse getCurrentlyServing() {
        return currentlyServing;
    }

    public void setCurrentlyServing(AppointmentResponse currentlyServing) {
        this.currentlyServing = currentlyServing;
    }

    public List<AppointmentResponse> getWaitingAppointments() {
        return waitingAppointments;
    }

    public void setWaitingAppointments(List<AppointmentResponse> waitingAppointments) {
        this.waitingAppointments = waitingAppointments;
    }

    public List<AppointmentResponse> getHistoryAppointments() {
        return historyAppointments;
    }

    public void setHistoryAppointments(List<AppointmentResponse> historyAppointments) {
        this.historyAppointments = historyAppointments;
    }
}
