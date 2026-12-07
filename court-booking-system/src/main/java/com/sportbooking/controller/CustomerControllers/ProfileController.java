package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.service.CustomerServices.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.stereotype.Repository;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

@Controller
@RequestMapping("/api/profile")
@CrossOrigin("*")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @GetMapping("customer")
    public ResponseEntity<ProfileDTO> getCustomerById (@RequestParam String maKH){
        ProfileDTO profileDTO = profileService.getProfileCustomerById(maKH);

        return ResponseEntity.ok(profileDTO);
    }

}
