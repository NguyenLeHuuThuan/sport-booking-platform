package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API yêu cầu OTP khôi phục mật khẩu ({@code POST /api/auth/forgot-password}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ForgotPasswordRequest {
    /** Địa chỉ email đã đăng ký */
    private String email;

    /** Dự phòng trường hợp client gửi field identifier thay cho email */
    private String identifier;
}
