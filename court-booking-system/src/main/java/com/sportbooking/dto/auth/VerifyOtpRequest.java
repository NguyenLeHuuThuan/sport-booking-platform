package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API kiểm tra tính hợp lệ của mã OTP ({@code POST /api/auth/verify-otp}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class VerifyOtpRequest {
    /** Email của tài khoản cần khôi phục */
    private String email;

    /** Mã OTP 6 chữ số */
    private String otp;
}
