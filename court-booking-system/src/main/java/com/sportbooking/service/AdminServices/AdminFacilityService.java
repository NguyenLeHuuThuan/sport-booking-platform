package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminFacilityDTO;
import com.sportbooking.dto.admin.AdminFacilityDecisionRequestDTO;
import com.sportbooking.dto.admin.AdminFacilitySummaryDTO;

import java.util.List;

public interface AdminFacilityService {

    AdminFacilitySummaryDTO getFacilitySummary();

    List<AdminFacilityDTO> getFacilities(String status, String city, String sport, String keyword);

    AdminFacilityDTO approveFacility(String maCoSo, String maAdmin);

    AdminFacilityDTO rejectFacility(String maCoSo, AdminFacilityDecisionRequestDTO request);

    AdminFacilityDTO suspendFacility(String maCoSo, AdminFacilityDecisionRequestDTO request);
}
