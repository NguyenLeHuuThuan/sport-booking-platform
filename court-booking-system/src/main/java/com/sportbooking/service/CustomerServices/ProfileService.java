package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.model.KhachHang;

public interface ProfileService {
    public ProfileDTO getProfileCustomerById(String theId);

    void updateProfile(ProfileDTO dto);
}
