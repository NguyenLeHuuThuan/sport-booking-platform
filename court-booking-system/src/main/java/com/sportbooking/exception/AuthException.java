package com.sportbooking.exception;

import org.springframework.http.HttpStatus;

/**
 * Ngoại lệ nghiệp vụ cho luồng xác thực (đăng nhập, đăng ký, quên mật khẩu, đổi mật khẩu).
 * Mang kèm HTTP status để {@code AuthController} trả về đúng mã lỗi và thông điệp JSON {@code { "message": ... }}.
 */
public class AuthException extends RuntimeException {

    private final HttpStatus status;

    public AuthException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
