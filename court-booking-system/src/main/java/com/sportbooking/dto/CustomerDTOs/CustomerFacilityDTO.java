package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerFacilityDTO {
    private String maCoSo;
    private String tenCoSo;
    private String diaChi;
    private String soDienThoai;
    private String gioMoCua;
    private String gioDongCua;
    private String hinhAnh;
    private List<DanhSachSanDTO> courts;
}
