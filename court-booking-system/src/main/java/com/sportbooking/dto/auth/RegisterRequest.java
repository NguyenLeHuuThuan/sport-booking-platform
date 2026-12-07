package com.sportbooking.dto.auth;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu đầu vào cho API đăng ký tài khoản khách hàng mới ({@code POST /api/auth/register}).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class RegisterRequest {
    /** Họ và tên người dùng */
    private String fullName;

    /** Email đăng ký (đồng thời dùng làm TenDangNhap) */
    private String email;

    /** Số điện thoại 10 chữ số bắt đầu bằng 0 */
    private String phone;

    /** Mật khẩu tối thiểu 8 ký tự */
    private String password;
}
