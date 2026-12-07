package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.model.KhachHang;
import com.sportbooking.repository.CustomerRepositories.ProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ProfileServiceImpl implements ProfileService{

    @Autowired
    private ProfileRepository profileRepository;

    @Override
    public ProfileDTO getProfileCustomerById(String theId) {

        List<KhachHang> listKhachHang = profileRepository.getProfileCustomers();

        for (KhachHang kh : listKhachHang){
            if(kh.getMaKhachHang().equals(theId)){
                return toDTO(kh);
            }
        }

        return null;
    }

    private ProfileDTO toDTO (KhachHang kh){
        ProfileDTO profileDTO = new ProfileDTO();

        profileDTO.setMaKhachHang(kh.getMaKhachHang());
        profileDTO.setName(kh.getHoTen());
        profileDTO.setPhoneNumber(kh.getSoDienThoai());
        profileDTO.setEmail(kh.getEmail());
        profileDTO.setNickName(kh.getBietDanh());
        profileDTO.setFavouriteSport(kh.getMonTheThaoYeuThich());
        profileDTO.setLevel(kh.getTrinhDoKyThuat());

        return profileDTO;
    }

    @Override
    public void updateProfile(ProfileDTO dto) {
        KhachHang kh = profileRepository.findById(dto.getMaKhachHang())
                .orElseThrow(() -> new RuntimeException("Không tìm tháy khách hàng"));

        kh.setHoTen(dto.getName());
        kh.setSoDienThoai(dto.getPhoneNumber());
        kh.setEmail(dto.getEmail());
        kh.setBietDanh(dto.getNickName());
        kh.setTrinhDoKyThuat(dto.getLevel());
        kh.setMonTheThaoYeuThich(dto.getFavouriteSport());

        profileRepository.save(kh);
    }
}
