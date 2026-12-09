package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Thông tin một sân thuộc cơ sở của nhân viên, kèm bảng giá theo khung giờ.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SanNhanVienDTO {
    private String maSan;                 // Mã sân, ví dụ "SB7-A1"
    private String tenSan;                // Tên sân
    private String maLoaiSan;             // Mã loại sân, ví dụ "LS_BD7"
    private String tenLoaiSan;            // Tên loại sân
    private String monTheThao;            // Môn thể thao (Bóng đá, Cầu lông...)
    private BigDecimal giaThueThamKhao;   // Giá 1 giờ khi không thuộc khung giá nào
    private String moTa;                  // Mô tả sân
    private String hinhAnh;               // Ảnh sân
    private String trangThai;             // Trống | Đang sử dụng | Bảo trì
    private List<KhungGioGiaDTO> bangGia; // Bảng giá theo khung giờ
}
