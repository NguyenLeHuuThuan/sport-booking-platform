package com.sportbooking.controller;

import com.sportbooking.dto.auth.AuthUserResponse;
import com.sportbooking.exception.AuthException;
import com.sportbooking.service.AuthService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private AuthService authService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new AuthController(authService)).build();
    }

    @Test
    void loginReturnsOkUserPayloadAndOmitsNullFields() throws Exception {
        AuthUserResponse user = AuthUserResponse.builder()
                .maTaiKhoan("USR-1")
                .tenDangNhap("user@test.vn")
                .role("KHACH_HANG")
                .status("Đang mở")
                .maKhachHang("KH-1")
                .fullName("Nguyễn Văn A")
                .email("user@test.vn")
                .phone("0988123456")
                .build();

        when(authService.login(any())).thenReturn(user);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"user@test.vn\",\"password\":\"Password123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maTaiKhoan").value("USR-1"))
                .andExpect(jsonPath("$.role").value("KHACH_HANG"))
                .andExpect(jsonPath("$.maChuSan").doesNotExist());
    }

    @Test
    void registerReturnsCreated() throws Exception {
        AuthUserResponse created = AuthUserResponse.builder()
                .maTaiKhoan("USR-2")
                .role("KHACH_HANG")
                .email("new@test.vn")
                .build();

        when(authService.register(any())).thenReturn(created);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"Test\",\"email\":\"new@test.vn\",\"phone\":\"0912345678\",\"password\":\"Password123\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.maTaiKhoan").value("USR-2"))
                .andExpect(jsonPath("$.email").value("new@test.vn"));
    }

    @Test
    void forgotVerifyAndResetEndpointsReturnExpectedJson() throws Exception {
        when(authService.forgotPassword(any()))
                .thenReturn(Map.of("message", "OTP sent", "otp", "654321", "expiresInMinutes", 5));
        when(authService.verifyOtp(any()))
                .thenReturn(Map.of("valid", true, "message", "OTP valid"));
        when(authService.resetPassword(any()))
                .thenReturn(Map.of("message", "Đặt lại mật khẩu thành công!"));

        mockMvc.perform(post("/api/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@test.vn\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.otp").value("654321"));

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@test.vn\",\"otp\":\"654321\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.valid").value(true));

        mockMvc.perform(post("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"user@test.vn\",\"otp\":\"654321\",\"newPassword\":\"NewPass123\",\"confirmPassword\":\"NewPass123\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("Đặt lại mật khẩu thành công!"));
    }

    @Test
    void authExceptionAndMalformedBodyReturnJsonMessage() throws Exception {
        when(authService.login(any()))
                .thenThrow(new AuthException(HttpStatus.UNAUTHORIZED, "Sai thông tin đăng nhập."));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"identifier\":\"x\",\"password\":\"y\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Sai thông tin đăng nhập."));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Dữ liệu gửi lên không hợp lệ."));
    }
}
