package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.KhuVucSanDTO;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.repository.CustomerRepositories.CoSoSanRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class RegionService {

    @Autowired
    private CoSoSanRepository coSoSanRepository;

    public List<KhuVucSanDTO> getRegions(){
        return coSoSanRepository.findAll()
                .stream()
                .map(coso -> new KhuVucSanDTO(coso.getDiaChi()))
                .toList();
    }


}
