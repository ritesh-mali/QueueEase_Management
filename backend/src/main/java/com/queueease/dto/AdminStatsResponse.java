package com.queueease.dto;

public class AdminStatsResponse {
    private long totalCentres;
    private long activeCentres;
    private long totalServices;
    private long activeServices;
    private long totalStaff;
    private long totalCustomers;
    private long todayAppointments;
    private long todayWaiting;
    private long todayServing;
    private long todayCompleted;
    private long todayCancelled;
    private long openQueuesToday;

    public long getTotalCentres() {
        return totalCentres;
    }

    public void setTotalCentres(long totalCentres) {
        this.totalCentres = totalCentres;
    }

    public long getActiveCentres() {
        return activeCentres;
    }

    public void setActiveCentres(long activeCentres) {
        this.activeCentres = activeCentres;
    }

    public long getTotalServices() {
        return totalServices;
    }

    public void setTotalServices(long totalServices) {
        this.totalServices = totalServices;
    }

    public long getActiveServices() {
        return activeServices;
    }

    public void setActiveServices(long activeServices) {
        this.activeServices = activeServices;
    }

    public long getTotalStaff() {
        return totalStaff;
    }

    public void setTotalStaff(long totalStaff) {
        this.totalStaff = totalStaff;
    }

    public long getTotalCustomers() {
        return totalCustomers;
    }

    public void setTotalCustomers(long totalCustomers) {
        this.totalCustomers = totalCustomers;
    }

    public long getTodayAppointments() {
        return todayAppointments;
    }

    public void setTodayAppointments(long todayAppointments) {
        this.todayAppointments = todayAppointments;
    }

    public long getTodayWaiting() {
        return todayWaiting;
    }

    public void setTodayWaiting(long todayWaiting) {
        this.todayWaiting = todayWaiting;
    }

    public long getTodayServing() {
        return todayServing;
    }

    public void setTodayServing(long todayServing) {
        this.todayServing = todayServing;
    }

    public long getTodayCompleted() {
        return todayCompleted;
    }

    public void setTodayCompleted(long todayCompleted) {
        this.todayCompleted = todayCompleted;
    }

    public long getTodayCancelled() {
        return todayCancelled;
    }

    public void setTodayCancelled(long todayCancelled) {
        this.todayCancelled = todayCancelled;
    }

    public long getOpenQueuesToday() {
        return openQueuesToday;
    }

    public void setOpenQueuesToday(long openQueuesToday) {
        this.openQueuesToday = openQueuesToday;
    }
}
