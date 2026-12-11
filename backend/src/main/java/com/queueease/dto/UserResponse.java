package com.queueease.dto;

import com.queueease.entity.Role;
import com.queueease.entity.User;

import java.time.LocalDateTime;

public class UserResponse {
    private Long id;
    private String fullName;
    private String email;
    private String phone;
    private Role role;
    private Long assignedCentreId;
    private String assignedCentreName;
    private boolean active;
    private LocalDateTime createdAt;

    public static UserResponse from(User user) {
        UserResponse dto = new UserResponse();
        dto.setId(user.getId());
        dto.setFullName(user.getFullName());
        dto.setEmail(user.getEmail());
        dto.setPhone(user.getPhone());
        dto.setRole(user.getRole());
        if (user.getAssignedCentre() != null) {
            dto.setAssignedCentreId(user.getAssignedCentre().getId());
            dto.setAssignedCentreName(user.getAssignedCentre().getName());
        }
        dto.setActive(user.isActive());
        dto.setCreatedAt(user.getCreatedAt());
        return dto;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public Long getAssignedCentreId() {
        return assignedCentreId;
    }

    public void setAssignedCentreId(Long assignedCentreId) {
        this.assignedCentreId = assignedCentreId;
    }

    public String getAssignedCentreName() {
        return assignedCentreName;
    }

    public void setAssignedCentreName(String assignedCentreName) {
        this.assignedCentreName = assignedCentreName;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}
