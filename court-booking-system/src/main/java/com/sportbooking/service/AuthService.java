package com.sportbooking.service;

import com.sportbooking.dto.auth.*;

import java.util.Map;

/**
 * Giao diện dịch vụ nghiệp vụ xác thực tài khoản:
 * đăng nhập, đăng ký, quên mật khẩu (OTP) và đổi mật khẩu.
 */
public interface AuthService {

    /**
     * Xác thực đăng nhập bằng tên đăng nhập, email hoặc số điện thoại.
     *
     * @param request thông tin đăng nhập gồm identifier và password
     * @return hồ sơ người dùng kèm vai trò chuẩn hóa
     */
    AuthUserResponse login(LoginRequest request);

    /**
     * Đăng ký mới tài khoản khách hàng.
     *
     * @param request thông tin họ tên, email, số điện thoại và mật khẩu
     * @return hồ sơ tài khoản vừa tạo
     */
    AuthUserResponse register(RegisterRequest request);

    /**
     * Tạo mã OTP 6 chữ số và lưu vào tài khoản để khôi phục mật khẩu.
     *
     * @param request email của tài khoản cần khôi phục
     * @return thông điệp kết quả kèm mã OTP kiểm thử và thời hạn hiệu lực
     */
    Map<String, Object> forgotPassword(ForgotPasswordRequest request);

    /**
     * Kiểm tra mã OTP khôi phục mật khẩu còn hiệu lực và khớp với tài khoản.
     *
     * @param request email và mã OTP 6 chữ số
     * @return kết quả xác thực hợp lệ
     */
    Map<String, Object> verifyOtp(VerifyOtpRequest request);

    /**
     * Đặt lại mật khẩu mới sau khi xác thực mã OTP hợp lệ.
     *
     * @param request email, mã OTP và mật khẩu mới
     * @return thông điệp xác nhận đặt lại mật khẩu thành công
     */
    Map<String, Object> resetPassword(ResetPasswordRequest request);

    /**
     * Đổi mật khẩu cho tài khoản đang đăng nhập sau khi kiểm tra mật khẩu hiện tại.
     *
     * @param request định danh tài khoản, mật khẩu cũ và mật khẩu mới
     * @return thông điệp xác nhận đổi mật khẩu thành công
     */
    Map<String, Object> changePassword(ChangePasswordRequest request);
}
