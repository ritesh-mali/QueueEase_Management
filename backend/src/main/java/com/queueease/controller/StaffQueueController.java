package com.queueease.controller;

import com.queueease.dto.QueueDetailResponse;
import com.queueease.dto.QueueSummaryResponse;
import com.queueease.security.CustomUserDetails;
import com.queueease.service.QueueService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/staff")
public class StaffQueueController {

    private final QueueService queueService;

    public StaffQueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/queues")
    public ResponseEntity<List<QueueSummaryResponse>> getAssignedQueues(
        @AuthenticationPrincipal CustomUserDetails currentUser,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(queueService.getStaffQueues(currentUser, date));
    }

    @GetMapping("/queues/{queueId}/details")
    public ResponseEntity<QueueDetailResponse> getQueueDetails(@PathVariable Long queueId) {
        return ResponseEntity.ok(queueService.getQueueDetails(queueId));
    }

    @PostMapping("/queues/{queueId}/call-next")
    public ResponseEntity<QueueDetailResponse> callNext(@PathVariable Long queueId) {
        return ResponseEntity.ok(queueService.callNextCustomer(queueId));
    }

    @PostMapping("/appointments/{appointmentId}/complete")
    public ResponseEntity<QueueDetailResponse> completeAppointment(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(queueService.completeAppointment(appointmentId));
    }

    @PostMapping("/appointments/{appointmentId}/skip")
    public ResponseEntity<QueueDetailResponse> skipAppointment(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(queueService.skipAppointment(appointmentId));
    }
}
