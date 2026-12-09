package com.sportbooking.dto.auth;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu hồ sơ tài khoản trả về cho Frontend sau khi đăng nhập hoặc đăng ký thành công.
 * Không bao giờ chứa mật khẩu hay mã OTP.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class AuthUserResponse {
    private String maTaiKhoan;
    private String tenDangNhap;
    private String role;
    private String status;

    private String maKhachHang;
    private String nickname;

    private String maChuSan;
    private String maCoSo;
    private String facilityName;

    private String maNhanVien;
    private String staffCode;
    private String caTruc;

    private String fullName;
    private String email;
    private String phone;
}
