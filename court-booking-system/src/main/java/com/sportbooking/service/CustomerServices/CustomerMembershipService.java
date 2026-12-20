package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CustomerMembershipCardDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipPackageDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipRegisterRequest;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipUsageDTO;

import java.util.List;

public interface CustomerMembershipService {
    List<CustomerMembershipCardDTO> getMyMembershipCards(String maKH);
    List<CustomerMembershipPackageDTO> getAvailablePackages(String maKH);
    List<CustomerMembershipUsageDTO> getUsageHistory(String maKH);
    CustomerMembershipCardDTO registerPackage(CustomerMembershipRegisterRequest request);
    CustomerMembershipCardDTO renewCard(String maThe, String maKH);
}
