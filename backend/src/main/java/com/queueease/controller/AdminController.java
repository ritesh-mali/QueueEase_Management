package com.queueease.controller;

import com.queueease.dto.*;
import com.queueease.entity.AppointmentStatus;
import com.queueease.entity.QueueStatus;
import com.queueease.service.*;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminStatsService adminStatsService;
    private final ServiceCentreService centreService;
    private final ServiceCatalogService catalogService;
    private final StaffManagementService staffService;
    private final QueueService queueService;

    public AdminController(
        AdminStatsService adminStatsService,
        ServiceCentreService centreService,
        ServiceCatalogService catalogService,
        StaffManagementService staffService,
        QueueService queueService
    ) {
        this.adminStatsService = adminStatsService;
        this.centreService = centreService;
        this.catalogService = catalogService;
        this.staffService = staffService;
        this.queueService = queueService;
    }

    @GetMapping("/stats")
    public ResponseEntity<AdminStatsResponse> getStats() {
        return ResponseEntity.ok(adminStatsService.getDashboardStats());
    }

    @GetMapping("/centres")
    public ResponseEntity<List<ServiceCentreResponse>> getAllCentres() {
        return ResponseEntity.ok(centreService.getAllCentresForAdmin());
    }

    @PostMapping("/centres")
    public ResponseEntity<ServiceCentreResponse> createCentre(@Valid @RequestBody ServiceCentreRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(centreService.createCentre(request));
    }

    @PutMapping("/centres/{id}")
    public ResponseEntity<ServiceCentreResponse> updateCentre(
        @PathVariable Long id,
        @Valid @RequestBody ServiceCentreRequest request
    ) {
        return ResponseEntity.ok(centreService.updateCentre(id, request));
    }

    @PatchMapping("/centres/{id}/status")
    public ResponseEntity<ServiceCentreResponse> toggleCentreStatus(
        @PathVariable Long id,
        @RequestBody StatusToggleRequest request
    ) {
        return ResponseEntity.ok(centreService.toggleCentreStatus(id, request.isActive()));
    }

    @GetMapping("/services")
    public ResponseEntity<List<ServiceResponse>> getAllServices(@RequestParam(required = false) Long centreId) {
        return ResponseEntity.ok(catalogService.getAllServices(centreId));
    }

    @PostMapping("/services")
    public ResponseEntity<ServiceResponse> createService(@Valid @RequestBody ServiceRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(catalogService.createService(request));
    }

    @PutMapping("/services/{id}")
    public ResponseEntity<ServiceResponse> updateService(
        @PathVariable Long id,
        @Valid @RequestBody ServiceRequest request
    ) {
        return ResponseEntity.ok(catalogService.updateService(id, request));
    }

    @PatchMapping("/services/{id}/status")
    public ResponseEntity<ServiceResponse> toggleServiceStatus(
        @PathVariable Long id,
        @RequestBody StatusToggleRequest request
    ) {
        return ResponseEntity.ok(catalogService.toggleServiceStatus(id, request.isActive()));
    }

    @GetMapping("/staff")
    public ResponseEntity<List<UserResponse>> getAllStaff() {
        return ResponseEntity.ok(staffService.getAllStaff());
    }

    @PostMapping("/staff")
    public ResponseEntity<UserResponse> createStaff(@Valid @RequestBody StaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(staffService.createStaff(request));
    }

    @PutMapping("/staff/{id}")
    public ResponseEntity<UserResponse> updateStaff(
        @PathVariable Long id,
        @Valid @RequestBody StaffUpdateRequest request
    ) {
        return ResponseEntity.ok(staffService.updateStaff(id, request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> getAllAppointments(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required = false) Long centreId,
        @RequestParam(required = false) Long serviceId,
        @RequestParam(required = false) AppointmentStatus status
    ) {
        return ResponseEntity.ok(queueService.getAppointmentsFiltered(date, centreId, serviceId, status));
    }

    @GetMapping("/queues")
    public ResponseEntity<List<QueueSummaryResponse>> getAllQueues(
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
        @RequestParam(required = false) Long centreId,
        @RequestParam(required = false) QueueStatus status
    ) {
        return ResponseEntity.ok(queueService.getAllQueuesFiltered(date, centreId, status));
    }

    @PostMapping("/queues/open")
    public ResponseEntity<QueueSummaryResponse> openOrCreateQueue(@Valid @RequestBody OpenQueueRequest request) {
        return ResponseEntity.ok(queueService.openOrCreateQueue(request));
    }

    @PatchMapping("/queues/{id}/open")
    public ResponseEntity<QueueSummaryResponse> openQueue(@PathVariable Long id) {
        return ResponseEntity.ok(queueService.openQueue(id));
    }

    @PatchMapping("/queues/{id}/close")
    public ResponseEntity<QueueSummaryResponse> closeQueue(@PathVariable Long id) {
        return ResponseEntity.ok(queueService.closeQueue(id));
    }

    @PatchMapping("/queues/{id}/assign-staff")
    public ResponseEntity<QueueSummaryResponse> assignStaff(
        @PathVariable Long id,
        @RequestBody AssignStaffRequest request
    ) {
        return ResponseEntity.ok(queueService.assignStaff(id, request.getStaffId()));
    }
}
