package com.sportbooking.dto.CustomerDTOs;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * DTO chứa toàn bộ thông tin hồ sơ khách hàng và thống kê cơ bản
 * Dùng cho API lấy thông tin (GET) và cập nhật thông tin cá nhân (PUT)
 */
@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfileDTO {

    // --- Thông tin cơ bản từ bảng KhachHang ---
    private String maKhachHang;

    @NotBlank(message = "Họ tên không được để trống")
    private String name;

    @NotBlank(message = "Số điện thoại không được để trống")
    private String phoneNumber;

    @NotBlank(message = "Email không được để trống")
    @Email(message = "Email không đúng định dạng")
    private String email;

    private String nickName;
    private String favouriteSport;
    private String level;
    private BigDecimal reputationScore; // DiemUyTin trong KhachHang (0.0 - 99.9)
    private String avatar;              // AnhDaiDien trong KhachHang

    // --- Thông tin tài khoản từ bảng TaiKhoan ---
    private String username;            // TenDangNhap
    private String accountStatus;       // TrangThai tài khoản (Đang mở | Đã khóa...)
    private LocalDateTime joinedDate;   // NgayThamGia

    // --- Thông tin thẻ hội viên đang hoạt động (TheThanhVien + GoiTheThanhVien) ---
    private String membershipName;      // TenGoi (VD: Gói Hội Viên Vàng 30 Ngày)
    private String membershipTier;      // HangThe (VD: Gold | Silver | Diamond)
    private Integer loyaltyPoints;      // DiemTichLuy trên thẻ thành viên
    private Integer discountPercent;    // PhanTramGiam ưu đãi của gói thẻ

    // --- Thống kê hoạt động từ bảng DonDatSan & YeuCauGhepTran ---
    private Long totalBookings;         // Tổng số đơn đặt sân hợp lệ (không tính đơn đã hủy)
    private Long completedMatches;      // Số đơn đã hoàn thành + số kèo ghép trận được chấp nhận
    private BigDecimal totalSpent;      // Tổng chi tiêu tích lũy (VNĐ)
}
