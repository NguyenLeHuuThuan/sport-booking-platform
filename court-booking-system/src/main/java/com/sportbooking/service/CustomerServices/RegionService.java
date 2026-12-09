package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.KhuVucSanDTO;
import com.sportbooking.repository.CustomerRepositories.tinhThanhRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RegionService {

    @Autowired
    private tinhThanhRepository coSoSanRepository;

    public List<KhuVucSanDTO> getRegions(){
        return coSoSanRepository.findCities()
                .stream()
                .map(thanhPho -> KhuVucSanDTO.builder()
                        .regionName(thanhPho)
                        .build())
                .toList();
    }
}
