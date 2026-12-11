package com.queueease.service;

import com.queueease.dto.StaffRequest;
import com.queueease.dto.StaffUpdateRequest;
import com.queueease.dto.UserResponse;
import com.queueease.entity.Role;
import com.queueease.entity.ServiceCentre;
import com.queueease.entity.User;
import com.queueease.exception.BadRequestException;
import com.queueease.exception.ConflictException;
import com.queueease.exception.ResourceNotFoundException;
import com.queueease.repository.ServiceCentreRepository;
import com.queueease.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StaffManagementService {

    private final UserRepository userRepository;
    private final ServiceCentreRepository centreRepository;
    private final PasswordEncoder passwordEncoder;

    public StaffManagementService(
        UserRepository userRepository,
        ServiceCentreRepository centreRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.centreRepository = centreRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getAllStaff() {
        return userRepository.findByRoleOrderByFullNameAsc(Role.STAFF)
            .stream()
            .map(UserResponse::from)
            .toList();
    }

    @Transactional
    public UserResponse createStaff(StaffRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("An account with this email already exists");
        }

        ServiceCentre assignedCentre = null;
        if (request.getAssignedCentreId() != null) {
            assignedCentre = centreRepository.findById(request.getAssignedCentreId())
                .orElseThrow(() -> new ResourceNotFoundException("Assigned service centre not found"));
        }

        User staff = new User();
        staff.setFullName(request.getFullName().trim());
        staff.setEmail(normalizedEmail);
        staff.setPhone(request.getPhone().trim());
        staff.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        staff.setRole(Role.STAFF);
        staff.setAssignedCentre(assignedCentre);
        staff.setActive(true);

        return UserResponse.from(userRepository.save(staff));
    }

    @Transactional
    public UserResponse updateStaff(Long id, StaffUpdateRequest request) {
        User staff = userRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Staff member not found"));

        if (staff.getRole() != Role.STAFF) {
            throw new BadRequestException("Target user is not a staff member");
        }

        ServiceCentre assignedCentre = null;
        if (request.getAssignedCentreId() != null) {
            assignedCentre = centreRepository.findById(request.getAssignedCentreId())
                .orElseThrow(() -> new ResourceNotFoundException("Assigned service centre not found"));
        }

        staff.setFullName(request.getFullName().trim());
        staff.setPhone(request.getPhone().trim());
        staff.setAssignedCentre(assignedCentre);
        if (request.getActive() != null) {
            staff.setActive(request.getActive());
        }

        return UserResponse.from(userRepository.save(staff));
    }
}
