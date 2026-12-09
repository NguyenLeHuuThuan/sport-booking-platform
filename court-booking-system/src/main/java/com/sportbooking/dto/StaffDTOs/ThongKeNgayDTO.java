package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Số liệu tổng quan trong ngày của cơ sở, hiển thị ở đầu trang Lịch sân.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ThongKeNgayDTO {
    private LocalDate ngay;         // Ngày thống kê

    private Integer tongSoDon;      // Số đơn trong ngày (không tính đơn đã hủy)
    private Integer choNhanSan;     // Số đơn chưa check-in
    private Integer dangSuDung;     // Số đơn đang chơi
    private Integer daHoanThanh;    // Số đơn đã trả sân
    private Integer daHuy;          // Số đơn đã hủy

    private BigDecimal daThu;       // Tổng tiền đã thu của các đơn trong ngày
    private BigDecimal conPhaiThu;  // Tổng tiền còn phải thu của các đơn chưa hủy

    private Integer tongSoSan;      // Tổng số sân của cơ sở
    private Integer sanTrong;       // Số sân đang trống
    private Integer sanDangSuDung;  // Số sân đang có khách
    private Integer sanBaoTri;      // Số sân đang bảo trì
}
