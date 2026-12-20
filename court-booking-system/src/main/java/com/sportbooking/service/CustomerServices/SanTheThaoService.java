package com.sportbooking.service.CustomerServices;

import com.sportbooking.CourtBookingApplication;
import com.sportbooking.dto.CustomerDTOs.DanhSachSanDTO;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class SanTheThaoService {

    @Autowired
    private SanTheThaoRepository sanTheThaoRepository;

    public List<DanhSachSanDTO> getCourtsForHomePage(){
        List<SanTheThao> courts = sanTheThaoRepository.findAll();
        List<DanhSachSanDTO> dtoList = new ArrayList<>();

        for(SanTheThao court : courts){
            List<String> amentities = new ArrayList<>();

            // tách mô tả hoặc tạo danh sách tiện ích
            if(court.getMoTa() != null && !court.getMoTa().isBlank()){
                amentities.add(court.getMoTa());
            }else {
                amentities.add("Tiêu chuẩn thi đấu");
                amentities.add("Đèn LED chiếu sáng");
            }

            String address = "";
            if (court.getCoSoSan() != null && court.getCoSoSan().getPhuongXa() != null) {
                var px = court.getCoSoSan().getPhuongXa();
                address = px.getTinhThanh() != null
                        ? px.getTenPhuongXa() + ", " + px.getTinhThanh().getTenTinhThanh()
                        : px.getTenPhuongXa();
            }

            DanhSachSanDTO dto = DanhSachSanDTO.builder()
                    .id(court.getMaSan())
                    .name(court.getTenSan())
                    .sportType(court.getLoaiSan() != null ? court.getLoaiSan().getMonTheThao() : "Khác")
                    .facilityName(court.getCoSoSan() != null ? court.getCoSoSan().getTenCoSo() : "")
                    .address(address)
                    .price(court.getGiaThueThamKhao())
                    .status(court.getTrangThai())
                    .image(court.getHinhAnh())
                    .rating(5.0)
                    .reviews(15)
                    .amentities(amentities)
                    .gioMoCua(court.getCoSoSan() != null && court.getCoSoSan().getGioMoCua() != null
                            ? court.getCoSoSan().getGioMoCua().toString() : "05:00")
                    .gioDongCua(court.getCoSoSan() != null && court.getCoSoSan().getGioDongCua() != null
                            ? court.getCoSoSan().getGioDongCua().toString() : "23:00")
                    .build();

            dtoList.add(dto);
        }

        return dtoList;

    }
}
