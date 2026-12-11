package com.queueease.controller;

import com.queueease.dto.ServiceCentreResponse;
import com.queueease.dto.ServiceResponse;
import com.queueease.entity.CentreCategory;
import com.queueease.service.ServiceCentreService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/centres")
public class ServiceCentreController {

    private final ServiceCentreService centreService;

    public ServiceCentreController(ServiceCentreService centreService) {
        this.centreService = centreService;
    }

    @GetMapping
    public ResponseEntity<List<ServiceCentreResponse>> getActiveCentres(
        @RequestParam(required = false) CentreCategory category,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(centreService.getActiveCentres(category, city, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceCentreResponse> getCentreDetails(@PathVariable Long id) {
        return ResponseEntity.ok(centreService.getCentreDetails(id));
    }

    @GetMapping("/{id}/services")
    public ResponseEntity<List<ServiceResponse>> getCentreServices(@PathVariable Long id) {
        return ResponseEntity.ok(centreService.getActiveServicesForCentre(id));
    }
}
