package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API đổi mật khẩu tài khoản đang đăng nhập ({@code POST /api/auth/change-password}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChangePasswordRequest {
    /** Email hoặc tên đăng nhập của tài khoản đang đăng nhập */
    private String identifier;

    /** Mật khẩu hiện tại */
    private String currentPassword;

    /** Mật khẩu mới */
    private String newPassword;
}
