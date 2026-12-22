package com.sportbooking.controller.AdminControllers;

import com.sportbooking.dto.admin.AdminFacilityDTO;
import com.sportbooking.dto.admin.AdminFacilityDecisionRequestDTO;
import com.sportbooking.dto.admin.AdminFacilitySummaryDTO;
import com.sportbooking.service.AdminServices.AdminFacilityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller cung cấp API Phê duyệt & Quản lý cơ sở sân cho trang Admin.
 */
@RestController
@RequestMapping("/api/admin/facilities")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminFacilityController {

    private final AdminFacilityService adminFacilityService;

    @GetMapping("/summary")
    public ResponseEntity<AdminFacilitySummaryDTO> getSummary() {
        return ResponseEntity.ok(adminFacilityService.getFacilitySummary());
    }

    @GetMapping
    public ResponseEntity<List<AdminFacilityDTO>> getFacilities(
            @RequestParam(required = false, defaultValue = "pending") String status,
            @RequestParam(required = false, defaultValue = "ALL") String city,
            @RequestParam(required = false, defaultValue = "ALL") String sport,
            @RequestParam(required = false, defaultValue = "") String keyword
    ) {
        return ResponseEntity.ok(adminFacilityService.getFacilities(status, city, sport, keyword));
    }

    @PutMapping("/{maCoSo}/approve")
    public ResponseEntity<?> approveFacility(
            @PathVariable String maCoSo,
            @RequestBody(required = false) AdminFacilityDecisionRequestDTO request
    ) {
        try {
            String maAdmin = request != null ? request.getMaAdmin() : null;
            return ResponseEntity.ok(adminFacilityService.approveFacility(maCoSo, maAdmin));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{maCoSo}/reject")
    public ResponseEntity<?> rejectFacility(
            @PathVariable String maCoSo,
            @RequestBody AdminFacilityDecisionRequestDTO request
    ) {
        try {
            return ResponseEntity.ok(adminFacilityService.rejectFacility(maCoSo, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{maCoSo}/suspend")
    public ResponseEntity<?> suspendFacility(
            @PathVariable String maCoSo,
            @RequestBody AdminFacilityDecisionRequestDTO request
    ) {
        try {
            return ResponseEntity.ok(adminFacilityService.suspendFacility(maCoSo, request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
