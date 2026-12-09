package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API đặt lại mật khẩu bằng mã OTP ({@code POST /api/auth/reset-password}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ResetPasswordRequest {
    /** Email của tài khoản cần khôi phục */
    private String email;

    /** Mã OTP 6 chữ số đã nhận */
    private String otp;

    /** Mật khẩu mới (tối thiểu 8 ký tự) */
    private String newPassword;

    /** Xác nhận mật khẩu mới (tùy chọn nếu client gửi kèm) */
    private String confirmPassword;
}
