package com.sportbooking.controller.AdminControllers;

import com.sportbooking.dto.admin.AdminDashboardResponseDTO;
import com.sportbooking.service.AdminServices.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class AdminDashboardController {

    private final AdminDashboardService adminDashboardService;

    @GetMapping
    public ResponseEntity<AdminDashboardResponseDTO> getDashboard(
            @RequestParam(defaultValue = "month") String period,
            @RequestParam(required = false) Integer year
    ) {
        return ResponseEntity.ok(adminDashboardService.getDashboardData(period, year));
    }
}
