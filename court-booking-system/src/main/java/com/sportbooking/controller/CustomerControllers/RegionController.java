package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.KhuVucSanDTO;
import com.sportbooking.service.CustomerServices.RegionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

@Controller
@RequestMapping("api/regions")
@CrossOrigin(origins = "*")
public class RegionController {
    @Autowired
    private RegionService regionService;

    @GetMapping
    public ResponseEntity<List<KhuVucSanDTO>> getAllRegions(){
        List<KhuVucSanDTO> regions = regionService.getRegions();

        return ResponseEntity.ok(regions);
    }
}
