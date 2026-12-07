package com.sportbooking.dto.StaffDTOs;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * Dữ liệu khi nhân viên thu tiền một đơn (thu riêng, hoặc thu kèm khi check-in / trả sân).
 * Ví dụ JSON: { "phuongThucTT": "Chuyển khoản VietQR", "maGiaoDich": "VQR-20261207-0001" }
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ThanhToanRequest {

    @NotBlank(message = "Vui lòng chọn phương thức thanh toán")
    @Size(max = 50, message = "Phương thức thanh toán tối đa 50 ký tự")
    private String phuongThucTT; // Tiền mặt tại quầy | Chuyển khoản VietQR | Ví điện tử MoMo...

    @Size(max = 100, message = "Mã giao dịch tối đa 100 ký tự")
    private String maGiaoDich;   // Mã giao dịch (không bắt buộc với tiền mặt)
}
