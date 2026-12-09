package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.time.LocalTime;

/**
 * Hồ sơ nhân viên kèm thông tin cơ sở sân nơi nhân viên làm việc.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HoSoNhanVienDTO {
    private String maNhanVien;      // Mã nhân viên, ví dụ "NV001"
    private String maTaiKhoan;      // Mã tài khoản đăng nhập, ví dụ "STF-8824"
    private String tenDangNhap;     // Tên đăng nhập (email)
    private String hoTen;           // Họ tên nhân viên
    private String soDienThoai;     // Số điện thoại nhân viên
    private String email;           // Email nhân viên
    private String caTruc;          // Ca trực, ví dụ "Ca sáng (06:00 - 14:00)"
    private String phanQuyen;       // Vai trò tại quầy, ví dụ "Lễ tân thu ngân & Check-in"
    private String maCoSo;          // Mã cơ sở nơi làm việc
    private String tenCoSo;         // Tên cơ sở
    private String diaChiCoSo;      // Địa chỉ đầy đủ: số nhà/đường, phường/xã, tỉnh/thành
    private String soDienThoaiCoSo; // Hotline của cơ sở
    private LocalTime gioMoCua;     // Giờ mở cửa của cơ sở
    private LocalTime gioDongCua;   // Giờ đóng cửa của cơ sở
}
