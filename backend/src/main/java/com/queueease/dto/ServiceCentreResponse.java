package com.queueease.dto;

import com.queueease.entity.CentreCategory;
import com.queueease.entity.ServiceCentre;

import java.time.LocalTime;
import java.util.List;

public class ServiceCentreResponse {
    private Long id;
    private String name;
    private CentreCategory category;
    private String description;
    private String address;
    private String city;
    private String phone;
    private LocalTime openingTime;
    private LocalTime closingTime;
    private boolean active;
    private int serviceCount;
    private List<ServiceResponse> services;

    public static ServiceCentreResponse from(ServiceCentre centre) {
        ServiceCentreResponse dto = new ServiceCentreResponse();
        dto.setId(centre.getId());
        dto.setName(centre.getName());
        dto.setCategory(centre.getCategory());
        dto.setDescription(centre.getDescription());
        dto.setAddress(centre.getAddress());
        dto.setCity(centre.getCity());
        dto.setPhone(centre.getPhone());
        dto.setOpeningTime(centre.getOpeningTime());
        dto.setClosingTime(centre.getClosingTime());
        dto.setActive(centre.isActive());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public CentreCategory getCategory() {
        return category;
    }

    public void setCategory(CentreCategory category) {
        this.category = category;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public LocalTime getOpeningTime() {
        return openingTime;
    }

    public void setOpeningTime(LocalTime openingTime) {
        this.openingTime = openingTime;
    }

    public LocalTime getClosingTime() {
        return closingTime;
    }

    public void setClosingTime(LocalTime closingTime) {
        this.closingTime = closingTime;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public int getServiceCount() {
        return serviceCount;
    }

    public void setServiceCount(int serviceCount) {
        this.serviceCount = serviceCount;
    }

    public List<ServiceResponse> getServices() {
        return services;
    }

    public void setServices(List<ServiceResponse> services) {
        this.services = services;
    }
}
