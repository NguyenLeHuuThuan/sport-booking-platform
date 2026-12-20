package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerBookingResponseDTO {
    private String id;
    private String code;
    private String maSan;
    private String maCoSo;
    private String maTaiKhoanChuSan;
    private String maHoaDon;
    private String maQRCheckIn;
    private String status;
    private String statusText;
    private String paymentStatusText;
    private String paymentMethod;
    private String sportCategory;
    private String sportIcon;
    private String courtName;
    private String facilityName;
    private String subCourtInfo;
    private String address;
    private String image;
    private String timeSlot;
    private String dateText;
    private String fullDate;
    private String durationNote;
    private String customerName;
    private String customerPhone;
    private String customerEmail;
    private String basePrice;
    private String discount;
    private String totalPrice;
    private BigDecimal tongTienGoc;
    private BigDecimal tienGiamGia;
    private BigDecimal tongThanhToan;
    private String codeBadge;
    private String readyBadge;
    private String paidAt;
    private String ghiChu;
}
