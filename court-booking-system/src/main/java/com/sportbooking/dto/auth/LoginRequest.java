package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API đăng nhập ({@code POST /api/auth/login}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginRequest {
    /** Email, số điện thoại hoặc tên đăng nhập của tài khoản */
    private String identifier;

    /** Mật khẩu dạng thuần do người dùng nhập */
    private String password;
}
