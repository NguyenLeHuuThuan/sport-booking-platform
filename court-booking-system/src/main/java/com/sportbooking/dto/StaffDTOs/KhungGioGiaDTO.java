package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Một dòng trong bảng giá theo khung giờ của sân.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KhungGioGiaDTO {
    private String maKhungGio;   // Mã khung giờ
    private LocalTime gioBatDau; // Giờ bắt đầu khung
    private LocalTime gioKetThuc;// Giờ kết thúc khung
    private String loaiKhungGio; // Ngày thường | Giờ vàng | Cuối tuần | Ngày lễ
    private BigDecimal donGia;   // Giá thuê cho 1 giờ
}
