package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminDashboardResponseDTO;

public interface AdminDashboardService {
    AdminDashboardResponseDTO getDashboardData(String period, Integer year);
}
