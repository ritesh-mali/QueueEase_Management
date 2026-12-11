package com.queueease.controller;

import com.queueease.dto.QueueSummaryResponse;
import com.queueease.service.QueueService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/queues")
public class QueuePublicController {

    private final QueueService queueService;

    public QueuePublicController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping("/status")
    public ResponseEntity<QueueSummaryResponse> getQueueStatus(
        @RequestParam Long serviceId,
        @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ResponseEntity.ok(queueService.getPublicQueueStatus(serviceId, date));
    }
}
