package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * Báo giá cho một lượt đặt sân trước khi nhân viên xác nhận tạo đơn.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaoGiaDTO {
    private String maSan;                // Mã sân
    private String tenSan;               // Tên sân
    private LocalDate ngayDat;           // Ngày chơi
    private LocalTime gioBatDau;         // Giờ bắt đầu
    private LocalTime gioKetThuc;        // Giờ kết thúc
    private Integer soPhut;              // Tổng thời lượng (phút)
    private List<DoanGiaDTO> chiTietGia; // Cách tính tiền theo từng khung giờ

    private BigDecimal tongTienGoc;      // Tiền sân trước giảm giá

    private String maKhachHang;          // Khách hàng (null nếu chưa nhập SĐT)
    private String tenKhachHang;         // Họ tên khách
    private String maThe;                // Thẻ thành viên được áp dụng (null nếu không có)
    private Integer phanTramGiamThe;     // % giảm của thẻ thành viên
    private BigDecimal tienGiamThe;      // Tiền giảm nhờ thẻ thành viên

    private String maCodeKhuyenMai;      // Mã khuyến mãi được áp dụng
    private BigDecimal tienGiamKhuyenMai;// Tiền giảm nhờ khuyến mãi

    private BigDecimal tienGiamGia;      // Tổng tiền giảm (không vượt quá tiền gốc)
    private BigDecimal tongThanhToan;    // Số tiền khách phải trả
}
