package com.sportbooking.service;

import com.sportbooking.dto.auth.*;
import com.sportbooking.exception.AuthException;
import com.sportbooking.model.*;
import com.sportbooking.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private TaiKhoanRepository taiKhoanRepository;
    @Mock
    private VaiTroRepository vaiTroRepository;
    @Mock
    private KhachHangRepository khachHangRepository;
    @Mock
    private ChuSanRepository chuSanRepository;
    @Mock
    private NhanVienRepository nhanVienRepository;
    @Mock
    private CoSoSanRepository coSoSanRepository;

    private MutableClock clock;
    private AuthServiceImpl authService;

    private static class MutableClock extends Clock {
        private Instant current = Instant.parse("2026-12-07T14:00:00Z");

        @Override
        public ZoneId getZone() {
            return ZoneId.of("UTC");
        }

        @Override
        public Clock withZone(ZoneId zone) {
            return this;
        }

        @Override
        public Instant instant() {
            return current;
        }

        void advanceSeconds(long seconds) {
            current = current.plusSeconds(seconds);
        }
    }

    @BeforeEach
    void setUp() {
        clock = new MutableClock();
        authService = new AuthServiceImpl(
                taiKhoanRepository,
                vaiTroRepository,
                khachHangRepository,
                chuSanRepository,
                nhanVienRepository,
                coSoSanRepository,
                clock
        );
    }

    private String sha256(String raw) throws Exception {
        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] hash = md.digest(raw.getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }

    private TaiKhoan buildCustomerAccount(String id, String email, String hashedPassword, String status) {
        VaiTro role = VaiTro.builder().maVaiTro("VT_KHACHHANG").tenVaiTro("Khách hàng").build();
        return TaiKhoan.builder()
                .maTaiKhoan(id)
                .vaiTro(role)
                .tenDangNhap(email)
                .matKhau(hashedPassword)
                .trangThai(status)
                .build();
    }

    @Test
    void loginWithCustomerPhoneAndHashedPasswordSucceeds() throws Exception {
        TaiKhoan tk = buildCustomerAccount("USR-1", "minh@test.vn", sha256("Password123"), "Đang mở");
        KhachHang kh = KhachHang.builder()
                .maKhachHang("KH-1")
                .taiKhoan(tk)
                .hoTen("Nguyễn Văn Minh")
                .email("minh@test.vn")
                .soDienThoai("0988123456")
                .bietDanh("Minh10")
                .diemUyTin(new BigDecimal("99.9"))
                .build();

        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("0988123456")).thenReturn(Optional.empty());
        when(khachHangRepository.findByEmailIgnoreCase("0988123456")).thenReturn(Optional.empty());
        when(khachHangRepository.findBySoDienThoai("0988123456")).thenReturn(Optional.of(kh));
        when(khachHangRepository.findByTaiKhoan_MaTaiKhoan("USR-1")).thenReturn(Optional.of(kh));

        AuthUserResponse res = authService.login(new LoginRequest("0988123456", "Password123"));

        assertEquals("USR-1", res.getMaTaiKhoan());
        assertEquals("KH_1".replace("_", "-"), res.getMaKhachHang());
        assertEquals("KHACH_HANG", res.getRole());
        assertEquals("Nguyễn Văn Minh", res.getFullName());
        assertEquals("Minh10", res.getNickname());
    }

    @Test
    void loginWithWrongPasswordThrowsUnauthorized() throws Exception {
        TaiKhoan tk = buildCustomerAccount("USR-1", "minh@test.vn", sha256("Password123"), "Đang mở");
        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("minh@test.vn")).thenReturn(Optional.of(tk));

        AuthException ex = assertThrows(
                AuthException.class,
                () -> authService.login(new LoginRequest("minh@test.vn", "WrongPass"))
        );
        assertEquals(HttpStatus.UNAUTHORIZED, ex.getStatus());
    }

    @Test
    void loginWithPendingOrLockedAccountThrowsForbidden() throws Exception {
        TaiKhoan pending = buildCustomerAccount("USR-2", "pending@test.vn", sha256("Password123"), "Chờ kích hoạt");
        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("pending@test.vn")).thenReturn(Optional.of(pending));

        AuthException ex = assertThrows(
                AuthException.class,
                () -> authService.login(new LoginRequest("pending@test.vn", "Password123"))
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void loginOwnerIncludesFacilityDetailsAndBlocksSuspendedOwner() {
        VaiTro role = VaiTro.builder().maVaiTro("VT_CHUSAN").tenVaiTro("Chủ sân").build();
        TaiKhoan tk = TaiKhoan.builder()
                .maTaiKhoan("OWN-101")
                .vaiTro(role)
                .tenDangNhap("owner@sportslot.vn")
                .matKhau("hash_owner_123")
                .trangThai("Đang mở")
                .build();
        ChuSan cs = ChuSan.builder()
                .maChuSan("CS001")
                .taiKhoan(tk)
                .hoTen("Lê Hoàng Nam")
                .email("owner@sportslot.vn")
                .soDienThoai("0909111222")
                .trangThai("Đang hoạt động")
                .build();
        CoSoSan coSo = CoSoSan.builder().maCoSo("AS-01").tenCoSo("A-Sport").build();

        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("owner@sportslot.vn")).thenReturn(Optional.of(tk));
        when(chuSanRepository.findByTaiKhoan_MaTaiKhoan("OWN-101")).thenReturn(Optional.of(cs));
        when(coSoSanRepository.findByChuSan_MaChuSan("CS001")).thenReturn(List.of(coSo));

        AuthUserResponse res = authService.login(new LoginRequest("owner@sportslot.vn", "hash_owner_123"));
        assertEquals("CHU_SAN", res.getRole());
        assertEquals("CS001", res.getMaChuSan());
        assertEquals("AS-01", res.getMaCoSo());

        cs.setTrangThai("Tạm ngưng");
        AuthException suspendedEx = assertThrows(
                AuthException.class,
                () -> authService.login(new LoginRequest("owner@sportslot.vn", "hash_owner_123"))
        );
        assertEquals(HttpStatus.FORBIDDEN, suspendedEx.getStatus());
    }

    @Test
    void registerCreatesHashedAccountAndValidatesFields() throws Exception {
        VaiTro customerRole = VaiTro.builder().maVaiTro("VT_KHACHHANG").tenVaiTro("Khách hàng").build();
        when(taiKhoanRepository.existsByTenDangNhapIgnoreCase("new@test.vn")).thenReturn(false);
        when(khachHangRepository.existsByEmailIgnoreCase("new@test.vn")).thenReturn(false);
        when(chuSanRepository.findByEmailIgnoreCase("new@test.vn")).thenReturn(Optional.empty());
        when(nhanVienRepository.findByEmailIgnoreCase("new@test.vn")).thenReturn(Optional.empty());
        when(khachHangRepository.existsBySoDienThoai("0912345678")).thenReturn(false);
        when(chuSanRepository.findBySoDienThoai("0912345678")).thenReturn(Optional.empty());
        when(nhanVienRepository.findBySoDienThoai("0912345678")).thenReturn(Optional.empty());
        when(vaiTroRepository.findById("VT_KHACHHANG")).thenReturn(Optional.of(customerRole));
        when(taiKhoanRepository.existsById(anyString())).thenReturn(false);
        when(khachHangRepository.existsById(anyString())).thenReturn(false);
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> inv.getArgument(0));
        when(khachHangRepository.save(any(KhachHang.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthUserResponse res = authService.register(
                new RegisterRequest("Trần Văn A", "New@test.vn", "0912 345 678", "Secret123")
        );

        assertEquals("new@test.vn", res.getEmail());
        assertEquals("0912345678", res.getPhone());
        assertEquals("KHACH_HANG", res.getRole());

        String expectedHash = sha256("Secret123");
        verify(taiKhoanRepository).save(argThat(saved ->
                saved.getMatKhau().equals(expectedHash)
                        && saved.getTenDangNhap().equals("new@test.vn")
                        && saved.getTrangThai().equals("Đang mở")
        ));
    }

    @Test
    void registerRejectsInvalidPhoneShortPasswordLongEmailAndDuplicates() {
        AuthException badPhone = assertThrows(
                AuthException.class,
                () -> authService.register(new RegisterRequest("A", "a@test.vn", "12345", "Password123"))
        );
        assertEquals(HttpStatus.BAD_REQUEST, badPhone.getStatus());

        AuthException shortPass = assertThrows(
                AuthException.class,
                () -> authService.register(new RegisterRequest("A", "a@test.vn", "0912345678", "1234567"))
        );
        assertEquals(HttpStatus.BAD_REQUEST, shortPass.getStatus());

        String tooLongEmail = "a".repeat(45) + "@test.vn";
        AuthException longEmail = assertThrows(
                AuthException.class,
                () -> authService.register(new RegisterRequest("A", tooLongEmail, "0912345678", "Password123"))
        );
        assertEquals(HttpStatus.BAD_REQUEST, longEmail.getStatus());

        when(taiKhoanRepository.existsByTenDangNhapIgnoreCase("dup@test.vn")).thenReturn(true);
        AuthException dupEmail = assertThrows(
                AuthException.class,
                () -> authService.register(new RegisterRequest("A", "dup@test.vn", "0912345678", "Password123"))
        );
        assertEquals(HttpStatus.CONFLICT, dupEmail.getStatus());
    }

    @Test
    void forgotVerifyAndResetPasswordFullFlowSucceeds() throws Exception {
        TaiKhoan tk = buildCustomerAccount("USR-9", "user@test.vn", sha256("OldPass123"), "Đang mở");
        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("user@test.vn")).thenReturn(Optional.of(tk));
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> forgotRes = authService.forgotPassword(new ForgotPasswordRequest("user@test.vn", null));
        String otp = (String) forgotRes.get("otp");
        assertNotNull(otp);
        assertTrue(otp.matches("^\\d{6}$"));
        assertEquals(otp, tk.getOtp());

        Map<String, Object> verifyRes = authService.verifyOtp(new VerifyOtpRequest("user@test.vn", otp));
        assertEquals(true, verifyRes.get("valid"));

        Map<String, Object> resetRes = authService.resetPassword(
                new ResetPasswordRequest("user@test.vn", otp, "NewPass123", "NewPass123")
        );
        assertTrue(((String) resetRes.get("message")).contains("thành công"));
        assertNull(tk.getOtp());
        assertEquals(sha256("NewPass123"), tk.getMatKhau());
    }

    @Test
    void resetPasswordRejectsExpiredOtpAndMaxFailedAttempts() throws Exception {
        TaiKhoan tk = buildCustomerAccount("USR-10", "exp@test.vn", sha256("OldPass123"), "Đang mở");
        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("exp@test.vn")).thenReturn(Optional.of(tk));
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> forgotRes = authService.forgotPassword(new ForgotPasswordRequest("exp@test.vn", null));
        String otp = (String) forgotRes.get("otp");

        for (int i = 0; i < 4; i++) {
            AuthException wrong = assertThrows(
                    AuthException.class,
                    () -> authService.verifyOtp(new VerifyOtpRequest("exp@test.vn", "000000".equals(otp) ? "111111" : "000000"))
            );
            assertEquals(HttpStatus.BAD_REQUEST, wrong.getStatus());
            assertNotNull(tk.getOtp());
        }

        AuthException fifthWrong = assertThrows(
                AuthException.class,
                () -> authService.verifyOtp(new VerifyOtpRequest("exp@test.vn", "000000".equals(otp) ? "111111" : "000000"))
        );
        assertTrue(fifthWrong.getMessage().contains("5 lần"));
        assertNull(tk.getOtp());

        // Test expiry after 5 minutes
        authService.forgotPassword(new ForgotPasswordRequest("exp@test.vn", null));
        String freshOtp = tk.getOtp();
        clock.advanceSeconds(301);

        AuthException expired = assertThrows(
                AuthException.class,
                () -> authService.resetPassword(new ResetPasswordRequest("exp@test.vn", freshOtp, "NewPass123", "NewPass123"))
        );
        assertTrue(expired.getMessage().contains("hết hạn"));
        assertNull(tk.getOtp());
    }

    @Test
    void changePasswordUpdatesHashAndRejectsWrongOrIdenticalPassword() throws Exception {
        TaiKhoan tk = buildCustomerAccount("USR-11", "chg@test.vn", sha256("Current123"), "Đang mở");
        tk.setOtp("999999");
        when(taiKhoanRepository.findByTenDangNhapIgnoreCase("chg@test.vn")).thenReturn(Optional.of(tk));
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> inv.getArgument(0));

        AuthException wrongCurrent = assertThrows(
                AuthException.class,
                () -> authService.changePassword(new ChangePasswordRequest("chg@test.vn", "Wrong123", "NewPass123"))
        );
        assertEquals(HttpStatus.BAD_REQUEST, wrongCurrent.getStatus());

        AuthException samePass = assertThrows(
                AuthException.class,
                () -> authService.changePassword(new ChangePasswordRequest("chg@test.vn", "Current123", "Current123"))
        );
        assertEquals(HttpStatus.BAD_REQUEST, samePass.getStatus());

        Map<String, Object> ok = authService.changePassword(
                new ChangePasswordRequest("chg@test.vn", "Current123", "NewPass123")
        );
        assertTrue(((String) ok.get("message")).contains("thành công"));
        assertEquals(sha256("NewPass123"), tk.getMatKhau());
        assertNull(tk.getOtp());
    }
}
