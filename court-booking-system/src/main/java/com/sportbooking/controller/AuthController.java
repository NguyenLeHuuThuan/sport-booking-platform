package com.sportbooking.controller;

import com.sportbooking.dto.auth.*;
import com.sportbooking.exception.AuthException;
import com.sportbooking.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * REST Controller xử lý các chức năng xác thực tài khoản:
 * Đăng nhập, Đăng ký, Quên mật khẩu (gửi OTP, xác thực OTP, đặt lại mật khẩu) và Đổi mật khẩu.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Đăng nhập hệ thống bằng email, số điện thoại hoặc tên đăng nhập.
     *
     * @param request thông tin đăng nhập
     * @return thông tin người dùng và vai trò
     */
    @PostMapping("/login")
    public ResponseEntity<AuthUserResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /**
     * Đăng ký tài khoản khách hàng mới.
     *
     * @param request thông tin đăng ký
     * @return thông tin tài khoản vừa tạo
     */
    @PostMapping("/register")
    public ResponseEntity<AuthUserResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(request));
    }

    /**
     * Gửi yêu cầu khôi phục mật khẩu và sinh mã OTP 6 chữ số.
     *
     * @param request email tài khoản cần khôi phục
     * @return thông báo kết quả kèm mã OTP kiểm thử và thời hạn hiệu lực
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, Object>> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        return ResponseEntity.ok(authService.forgotPassword(request));
    }

    /**
     * Kiểm tra mã OTP khôi phục mật khẩu trước khi đặt lại mật khẩu.
     *
     * @param request email và mã OTP
     * @return trạng thái hợp lệ của mã OTP
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<Map<String, Object>> verifyOtp(@RequestBody VerifyOtpRequest request) {
        return ResponseEntity.ok(authService.verifyOtp(request));
    }

    /**
     * Đặt lại mật khẩu mới bằng mã OTP đã nhận.
     *
     * @param request email, mã OTP và mật khẩu mới
     * @return thông báo đặt lại mật khẩu thành công
     */
    @PostMapping("/reset-password")
    public ResponseEntity<Map<String, Object>> resetPassword(@RequestBody ResetPasswordRequest request) {
        return ResponseEntity.ok(authService.resetPassword(request));
    }

    /**
     * Đổi mật khẩu cho tài khoản đang đăng nhập.
     *
     * @param request định danh, mật khẩu hiện tại và mật khẩu mới
     * @return thông báo đổi mật khẩu thành công
     */
    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(@RequestBody ChangePasswordRequest request) {
        return ResponseEntity.ok(authService.changePassword(request));
    }

    /**
     * Xử lý ngoại lệ nghiệp vụ xác thực, trả về JSON { "message": "..." } đồng bộ với Frontend.
     */
    @ExceptionHandler(AuthException.class)
    public ResponseEntity<Map<String, String>> handleAuthException(AuthException ex) {
        return ResponseEntity.status(ex.getStatus()).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Xử lý trường hợp body JSON gửi lên rỗng hoặc sai định dạng.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleInvalidBody() {
        return ResponseEntity.badRequest().body(Map.of("message", "Dữ liệu gửi lên không hợp lệ."));
    }
}
