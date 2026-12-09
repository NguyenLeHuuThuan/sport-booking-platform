package com.sportbooking.service;

import com.sportbooking.dto.auth.*;
import com.sportbooking.exception.AuthException;
import com.sportbooking.model.*;
import com.sportbooking.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

/**
 * Triển khai nghiệp vụ xác thực cho SportSlot / SportHub:
 * đăng nhập đa vai trò, đăng ký khách hàng, khôi phục mật khẩu qua OTP và đổi mật khẩu.
 */
@Service
public class AuthServiceImpl implements AuthService {

    private static final String ROLE_ADMIN = "VT_ADMIN";
    private static final String ROLE_OWNER = "VT_CHUSAN";
    private static final String ROLE_STAFF = "VT_NHANVIEN";
    private static final String ROLE_CUSTOMER = "VT_KHACHHANG";

    private static final String STATUS_ACTIVE = "Đang mở";
    private static final String STATUS_LOCKED = "Đã khóa";
    private static final String STATUS_PENDING = "Chờ kích hoạt";

    private static final Duration OTP_TTL = Duration.ofMinutes(5);
    private static final int MAX_OTP_ATTEMPTS = 5;
    private static final int MIN_PASSWORD_LENGTH = 8;
    private static final int MAX_PASSWORD_LENGTH = 100;
    private static final int MAX_USERNAME_LENGTH = 50;
    private static final int MAX_FULLNAME_LENGTH = 100;

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^0\\d{9}$");
    private static final Pattern OTP_PATTERN = Pattern.compile("^\\d{6}$");

    private final TaiKhoanRepository taiKhoanRepository;
    private final VaiTroRepository vaiTroRepository;
    private final KhachHangRepository khachHangRepository;
    private final ChuSanRepository chuSanRepository;
    private final NhanVienRepository nhanVienRepository;
    private final CoSoSanRepository coSoSanRepository;
    private final Clock clock;

    /** Bộ sinh số ngẫu nhiên an toàn cho mã OTP */
    private final SecureRandom secureRandom = new SecureRandom();

    /** Lưu thời hạn hiệu lực và số lần nhập sai OTP theo từng MaTaiKhoan */
    private final Map<String, OtpState> otpStates = new ConcurrentHashMap<>();

    private record OtpState(String otp, Instant expiresAt, int failedAttempts) {}

    @Autowired
    public AuthServiceImpl(
            TaiKhoanRepository taiKhoanRepository,
            VaiTroRepository vaiTroRepository,
            KhachHangRepository khachHangRepository,
            ChuSanRepository chuSanRepository,
            NhanVienRepository nhanVienRepository,
            CoSoSanRepository coSoSanRepository
    ) {
        this(
                taiKhoanRepository,
                vaiTroRepository,
                khachHangRepository,
                chuSanRepository,
                nhanVienRepository,
                coSoSanRepository,
                Clock.systemUTC()
        );
    }

    AuthServiceImpl(
            TaiKhoanRepository taiKhoanRepository,
            VaiTroRepository vaiTroRepository,
            KhachHangRepository khachHangRepository,
            ChuSanRepository chuSanRepository,
            NhanVienRepository nhanVienRepository,
            CoSoSanRepository coSoSanRepository,
            Clock clock
    ) {
        this.taiKhoanRepository = taiKhoanRepository;
        this.vaiTroRepository = vaiTroRepository;
        this.khachHangRepository = khachHangRepository;
        this.chuSanRepository = chuSanRepository;
        this.nhanVienRepository = nhanVienRepository;
        this.coSoSanRepository = coSoSanRepository;
        this.clock = clock;
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(readOnly = true)
    public AuthUserResponse login(LoginRequest request) {
        String identifier = safeTrim(request != null ? request.getIdentifier() : null);
        String password = safeTrim(request != null ? request.getPassword() : null);

        if (identifier.isEmpty() || password.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ thông tin đăng nhập.");
        }

        Optional<TaiKhoan> tkOpt = resolveAccount(identifier);
        if (tkOpt.isEmpty() || !matchesPassword(password, tkOpt.get().getMatKhau())) {
            throw new AuthException(
                    HttpStatus.UNAUTHORIZED,
                    "Sai email/số điện thoại hoặc mật khẩu. Vui lòng kiểm tra lại."
            );
        }

        TaiKhoan tk = tkOpt.get();
        ensureAccountActive(tk);
        return buildUserPayload(tk);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public AuthUserResponse register(RegisterRequest request) {
        String fullName = safeTrim(request != null ? request.getFullName() : null);
        String email = safeTrim(request != null ? request.getEmail() : null).toLowerCase(Locale.ROOT);
        String phone = normalizePhone(request != null ? request.getPhone() : null);
        String password = safeTrim(request != null ? request.getPassword() : null);

        validateRegistrationInput(fullName, email, phone, password);

        if (isEmailAlreadyRegistered(email)) {
            throw new AuthException(HttpStatus.CONFLICT, "Email này đã được sử dụng.");
        }
        if (isPhoneAlreadyRegistered(phone)) {
            throw new AuthException(HttpStatus.CONFLICT, "Số điện thoại này đã được đăng ký.");
        }

        VaiTro roleCustomer = vaiTroRepository.findById(ROLE_CUSTOMER)
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy vai trò VT_KHACHHANG trong CSDL."));

        String accountId = generateUniqueAccountId();
        String customerId = generateUniqueCustomerId();

        TaiKhoan tk = TaiKhoan.builder()
                .maTaiKhoan(accountId)
                .vaiTro(roleCustomer)
                .tenDangNhap(email)
                .matKhau(sha256(password))
                .trangThai(STATUS_ACTIVE)
                .ngayThamGia(LocalDateTime.now(clock))
                .build();
        taiKhoanRepository.save(tk);

        KhachHang kh = KhachHang.builder()
                .maKhachHang(customerId)
                .taiKhoan(tk)
                .hoTen(fullName)
                .email(email)
                .soDienThoai(phone)
                .diemUyTin(new BigDecimal("99.9"))
                .build();
        khachHangRepository.save(kh);

        return buildUserPayload(tk, kh);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> forgotPassword(ForgotPasswordRequest request) {
        String rawEmail = request != null && !safeTrim(request.getEmail()).isEmpty()
                ? request.getEmail()
                : (request != null ? request.getIdentifier() : null);
        String email = safeTrim(rawEmail).toLowerCase(Locale.ROOT);

        if (email.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Vui lòng nhập địa chỉ email đã đăng ký.");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Địa chỉ email không hợp lệ.");
        }

        TaiKhoan tk = resolveAccountByEmail(email)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản nào khớp với email này."
                ));
        ensureAccountActive(tk);

        String otp = String.format("%06d", secureRandom.nextInt(1_000_000));
        tk.setOtp(otp);
        taiKhoanRepository.save(tk);

        otpStates.put(tk.getMaTaiKhoan(), new OtpState(otp, clock.instant().plus(OTP_TTL), 0));

        Map<String, Object> result = new LinkedHashMap<>();
        result.put(
                "message",
                "Đã tạo mã OTP khôi phục mật khẩu cho " + email + " (mã kiểm thử: " + otp + ", hiệu lực 5 phút)."
        );
        result.put("otp", otp);
        result.put("expiresInMinutes", OTP_TTL.toMinutes());
        return result;
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(noRollbackFor = AuthException.class)
    public Map<String, Object> verifyOtp(VerifyOtpRequest request) {
        String email = safeTrim(request != null ? request.getEmail() : null).toLowerCase(Locale.ROOT);
        String otp = safeTrim(request != null ? request.getOtp() : null);

        if (email.isEmpty() || otp.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ email và mã OTP.");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Địa chỉ email không hợp lệ.");
        }

        TaiKhoan tk = resolveAccountByEmail(email)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản nào khớp với email này."
                ));
        ensureAccountActive(tk);
        validateOtpForAccount(tk, otp);

        return Map.of(
                "valid", true,
                "message", "Mã OTP hợp lệ. Bạn có thể đặt mật khẩu mới."
        );
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(noRollbackFor = AuthException.class)
    public Map<String, Object> resetPassword(ResetPasswordRequest request) {
        String email = safeTrim(request != null ? request.getEmail() : null).toLowerCase(Locale.ROOT);
        String otp = safeTrim(request != null ? request.getOtp() : null);
        String newPassword = safeTrim(request != null ? request.getNewPassword() : null);
        String confirmPassword = request != null ? request.getConfirmPassword() : null;

        if (email.isEmpty() || otp.isEmpty() || newPassword.isEmpty()) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập đầy đủ email, mã OTP và mật khẩu mới."
            );
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Địa chỉ email không hợp lệ.");
        }
        validatePasswordLength(newPassword, "Mật khẩu mới");
        if (confirmPassword != null && !newPassword.equals(confirmPassword.trim())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Xác nhận mật khẩu mới không khớp.");
        }

        TaiKhoan tk = resolveAccountByEmail(email)
                .orElseThrow(() -> new AuthException(
                        HttpStatus.NOT_FOUND,
                        "Không tìm thấy tài khoản nào khớp với email này."
                ));
        ensureAccountActive(tk);
        validateOtpForAccount(tk, otp);

        tk.setMatKhau(sha256(newPassword));
        tk.setOtp(null);
        taiKhoanRepository.save(tk);
        otpStates.remove(tk.getMaTaiKhoan());

        return Map.of("message", "Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.");
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> changePassword(ChangePasswordRequest request) {
        String identifier = safeTrim(request != null ? request.getIdentifier() : null);
        String currentPassword = safeTrim(request != null ? request.getCurrentPassword() : null);
        String newPassword = safeTrim(request != null ? request.getNewPassword() : null);

        if (identifier.isEmpty() || currentPassword.isEmpty() || newPassword.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Vui lòng nhập đầy đủ thông tin đổi mật khẩu.");
        }
        validatePasswordLength(newPassword, "Mật khẩu mới");

        TaiKhoan tk = resolveAccount(identifier)
                .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản."));
        ensureAccountActive(tk);

        if (!matchesPassword(currentPassword, tk.getMatKhau())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Mật khẩu hiện tại không đúng.");
        }
        if (matchesPassword(newPassword, tk.getMatKhau())) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Mật khẩu mới phải khác mật khẩu hiện tại.");
        }

        tk.setMatKhau(sha256(newPassword));
        tk.setOtp(null);
        taiKhoanRepository.save(tk);
        otpStates.remove(tk.getMaTaiKhoan());

        return Map.of("message", "Đổi mật khẩu thành công!");
    }

    /**
     * Kiểm tra dữ liệu đăng ký theo ràng buộc nghiệp vụ và giới hạn cột trong CSDL.
     */
    private void validateRegistrationInput(String fullName, String email, String phone, String password) {
        if (fullName.isEmpty() || email.isEmpty() || phone.isEmpty() || password.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Vui lòng điền đầy đủ thông tin đăng ký.");
        }
        if (fullName.length() > MAX_FULLNAME_LENGTH) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Họ và tên không được vượt quá 100 ký tự.");
        }
        if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Địa chỉ email không hợp lệ.");
        }
        if (email.length() > MAX_USERNAME_LENGTH) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Email không được vượt quá 50 ký tự.");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "Số điện thoại không hợp lệ (cần gồm 10 chữ số và bắt đầu bằng số 0)."
            );
        }
        validatePasswordLength(password, "Mật khẩu");
    }

    private void validatePasswordLength(String password, String fieldLabel) {
        if (password.length() < MIN_PASSWORD_LENGTH) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    fieldLabel + " phải có tối thiểu " + MIN_PASSWORD_LENGTH + " ký tự."
            );
        }
        if (password.length() > MAX_PASSWORD_LENGTH) {
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    fieldLabel + " không được vượt quá " + MAX_PASSWORD_LENGTH + " ký tự."
            );
        }
    }

    private boolean isEmailAlreadyRegistered(String email) {
        return taiKhoanRepository.existsByTenDangNhapIgnoreCase(email)
                || khachHangRepository.existsByEmailIgnoreCase(email)
                || chuSanRepository.findByEmailIgnoreCase(email).isPresent()
                || nhanVienRepository.findByEmailIgnoreCase(email).isPresent();
    }

    private boolean isPhoneAlreadyRegistered(String phone) {
        return khachHangRepository.existsBySoDienThoai(phone)
                || chuSanRepository.findBySoDienThoai(phone).isPresent()
                || nhanVienRepository.findBySoDienThoai(phone).isPresent();
    }

    /**
     * Đối chiếu mã OTP của tài khoản: kiểm tra định dạng, hạn sử dụng và giới hạn 5 lần nhập sai.
     */
    private void validateOtpForAccount(TaiKhoan tk, String rawOtp) {
        if (!OTP_PATTERN.matcher(rawOtp).matches()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "Mã OTP phải gồm đúng 6 chữ số.");
        }

        String storedOtp = safeTrim(tk.getOtp());
        if (storedOtp.isEmpty()) {
            otpStates.remove(tk.getMaTaiKhoan());
            throw new AuthException(
                    HttpStatus.BAD_REQUEST,
                    "Chưa có mã OTP khôi phục hoặc mã đã được sử dụng. Vui lòng yêu cầu mã mới."
            );
        }

        OtpState state = otpStates.get(tk.getMaTaiKhoan());
        Instant now = clock.instant();
        if (state != null && !secureEquals(state.otp(), storedOtp)) {
            otpStates.remove(tk.getMaTaiKhoan());
            state = null;
        }
        if (state != null && now.isAfter(state.expiresAt())) {
            clearAccountOtp(tk);
            throw new AuthException(HttpStatus.BAD_REQUEST, "Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.");
        }

        if (!secureEquals(rawOtp, storedOtp)) {
            int nextAttempts = (state != null ? state.failedAttempts() : 0) + 1;
            if (nextAttempts >= MAX_OTP_ATTEMPTS) {
                clearAccountOtp(tk);
                throw new AuthException(
                        HttpStatus.BAD_REQUEST,
                        "Bạn đã nhập sai OTP quá " + MAX_OTP_ATTEMPTS + " lần. Vui lòng yêu cầu mã OTP mới."
                );
            }
            Instant expiresAt = state != null ? state.expiresAt() : now.plus(OTP_TTL);
            otpStates.put(tk.getMaTaiKhoan(), new OtpState(storedOtp, expiresAt, nextAttempts));
            throw new AuthException(HttpStatus.BAD_REQUEST, "Mã OTP không chính xác. Vui lòng kiểm tra lại.");
        }
    }

    private void clearAccountOtp(TaiKhoan tk) {
        tk.setOtp(null);
        taiKhoanRepository.save(tk);
        otpStates.remove(tk.getMaTaiKhoan());
    }

    /**
     * Đảm bảo tài khoản (và hồ sơ chủ sân nếu có) đang ở trạng thái được phép hoạt động.
     */
    private void ensureAccountActive(TaiKhoan tk) {
        String status = safeTrim(tk.getTrangThai());
        if (STATUS_LOCKED.equalsIgnoreCase(status)) {
            throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản này đang bị khóa. Vui lòng liên hệ quản trị viên."
            );
        }
        if (STATUS_PENDING.equalsIgnoreCase(status)) {
            throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "Tài khoản này đang chờ kích hoạt. Vui lòng liên hệ quản trị viên."
            );
        }

        String maVaiTro = tk.getVaiTro() != null ? safeTrim(tk.getVaiTro().getMaVaiTro()) : "";
        if (ROLE_OWNER.equalsIgnoreCase(maVaiTro)) {
            chuSanRepository.findByTaiKhoan_MaTaiKhoan(tk.getMaTaiKhoan()).ifPresent(cs -> {
                String ownerStatus = safeTrim(cs.getTrangThai());
                if (STATUS_LOCKED.equalsIgnoreCase(ownerStatus)) {
                    throw new AuthException(
                            HttpStatus.FORBIDDEN,
                            "Tài khoản chủ sân này đang bị khóa. Vui lòng liên hệ quản trị viên."
                    );
                }
                if ("Tạm ngưng".equalsIgnoreCase(ownerStatus)) {
                    throw new AuthException(
                            HttpStatus.FORBIDDEN,
                            "Tài khoản chủ sân này đang tạm ngưng hoạt động."
                    );
                }
            });
        }
    }

    /**
     * Tìm tài khoản theo tên đăng nhập, email hoặc số điện thoại ở cả 3 bảng hồ sơ.
     */
    private Optional<TaiKhoan> resolveAccount(String identifier) {
        if (identifier == null || identifier.isBlank()) {
            return Optional.empty();
        }
        String key = identifier.trim();

        Optional<TaiKhoan> byUsername = taiKhoanRepository.findByTenDangNhapIgnoreCase(key);
        if (byUsername.isPresent()) {
            return byUsername;
        }

        Optional<TaiKhoan> byCustomer = khachHangRepository.findByEmailIgnoreCase(key)
                .or(() -> khachHangRepository.findBySoDienThoai(key))
                .map(KhachHang::getTaiKhoan);
        if (byCustomer.isPresent()) {
            return byCustomer;
        }

        Optional<TaiKhoan> byOwner = chuSanRepository.findByEmailIgnoreCase(key)
                .or(() -> chuSanRepository.findBySoDienThoai(key))
                .map(ChuSan::getTaiKhoan);
        if (byOwner.isPresent()) {
            return byOwner;
        }

        return nhanVienRepository.findByEmailIgnoreCase(key)
                .or(() -> nhanVienRepository.findBySoDienThoai(key))
                .map(NhanVien::getTaiKhoan);
    }

    /**
     * Tìm tài khoản theo email phục vụ khôi phục mật khẩu.
     */
    private Optional<TaiKhoan> resolveAccountByEmail(String email) {
        if (email == null || email.isBlank()) {
            return Optional.empty();
        }
        String key = email.trim();

        Optional<TaiKhoan> byUsername = taiKhoanRepository.findByTenDangNhapIgnoreCase(key);
        if (byUsername.isPresent()) {
            return byUsername;
        }

        Optional<TaiKhoan> byCustomer = khachHangRepository.findByEmailIgnoreCase(key)
                .map(KhachHang::getTaiKhoan);
        if (byCustomer.isPresent()) {
            return byCustomer;
        }

        Optional<TaiKhoan> byOwner = chuSanRepository.findByEmailIgnoreCase(key)
                .map(ChuSan::getTaiKhoan);
        if (byOwner.isPresent()) {
            return byOwner;
        }

        return nhanVienRepository.findByEmailIgnoreCase(key)
                .map(NhanVien::getTaiKhoan);
    }

    private AuthUserResponse buildUserPayload(TaiKhoan tk) {
        return buildUserPayload(tk, null);
    }

    private AuthUserResponse buildUserPayload(TaiKhoan tk, KhachHang createdCustomer) {
        String role = mapRole(tk.getVaiTro() != null ? tk.getVaiTro().getMaVaiTro() : null);

        AuthUserResponse.AuthUserResponseBuilder builder = AuthUserResponse.builder()
                .maTaiKhoan(tk.getMaTaiKhoan())
                .tenDangNhap(tk.getTenDangNhap())
                .role(role)
                .status(tk.getTrangThai());

        String fullName = tk.getTenDangNhap();
        String email = tk.getTenDangNhap();
        String phone = "";

        if ("KHACH_HANG".equals(role)) {
            Optional<KhachHang> khOpt = createdCustomer != null
                    ? Optional.of(createdCustomer)
                    : khachHangRepository.findByTaiKhoan_MaTaiKhoan(tk.getMaTaiKhoan());
            if (khOpt.isPresent()) {
                KhachHang kh = khOpt.get();
                fullName = kh.getHoTen();
                email = kh.getEmail();
                phone = kh.getSoDienThoai();
                builder.maKhachHang(kh.getMaKhachHang());
                builder.nickname(kh.getBietDanh());
            }
        } else if ("CHU_SAN".equals(role)) {
            Optional<ChuSan> csOpt = chuSanRepository.findByTaiKhoan_MaTaiKhoan(tk.getMaTaiKhoan());
            if (csOpt.isPresent()) {
                ChuSan cs = csOpt.get();
                fullName = cs.getHoTen();
                email = cs.getEmail();
                phone = cs.getSoDienThoai();
                builder.maChuSan(cs.getMaChuSan());
                List<CoSoSan> facilities = coSoSanRepository.findByChuSan_MaChuSan(cs.getMaChuSan());
                if (facilities != null && !facilities.isEmpty()) {
                    builder.maCoSo(facilities.get(0).getMaCoSo());
                    builder.facilityName(facilities.get(0).getTenCoSo());
                }
            }
        } else if ("NHAN_VIEN".equals(role)) {
            Optional<NhanVien> nvOpt = nhanVienRepository.findByTaiKhoan_MaTaiKhoan(tk.getMaTaiKhoan());
            if (nvOpt.isPresent()) {
                NhanVien nv = nvOpt.get();
                fullName = nv.getHoTen();
                email = nv.getEmail();
                phone = nv.getSoDienThoai();
                builder.maNhanVien(nv.getMaNhanVien());
                builder.staffCode(tk.getMaTaiKhoan());
                builder.caTruc(nv.getCaTruc());
                if (nv.getCoSoSan() != null) {
                    builder.maCoSo(nv.getCoSoSan().getMaCoSo());
                    builder.facilityName(nv.getCoSoSan().getTenCoSo());
                }
            }
        } else if ("ADMIN".equals(role)) {
            fullName = "Quản trị viên SportHub";
        }

        return builder
                .fullName(fullName)
                .email(email)
                .phone(phone)
                .build();
    }

    private String mapRole(String maVaiTro) {
        if (maVaiTro == null) {
            return "KHACH_HANG";
        }
        return switch (maVaiTro.trim().toUpperCase(Locale.ROOT)) {
            case ROLE_ADMIN -> "ADMIN";
            case ROLE_OWNER -> "CHU_SAN";
            case ROLE_STAFF -> "NHAN_VIEN";
            default -> "KHACH_HANG";
        };
    }

    private String generateUniqueAccountId() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String candidate = "USR-" + randomSuffix();
            if (!taiKhoanRepository.existsById(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Không thể sinh mã tài khoản duy nhất.");
    }

    private String generateUniqueCustomerId() {
        for (int attempt = 0; attempt < 5; attempt++) {
            String candidate = "KH-" + randomSuffix();
            if (!khachHangRepository.existsById(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Không thể sinh mã khách hàng duy nhất.");
    }

    private String randomSuffix() {
        return UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase(Locale.ROOT);
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Không hỗ trợ thuật toán băm SHA-256.", e);
        }
    }

    private boolean matchesPassword(String raw, String stored) {
        if (raw == null || raw.isBlank() || stored == null || stored.isBlank()) {
            return false;
        }
        return secureEquals(raw, stored)
                || secureEquals(sha256(raw), stored.toLowerCase(Locale.ROOT));
    }

    private boolean secureEquals(String a, String b) {
        if (a == null || b == null) {
            return false;
        }
        return MessageDigest.isEqual(
                a.getBytes(StandardCharsets.UTF_8),
                b.getBytes(StandardCharsets.UTF_8)
        );
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String normalizePhone(String value) {
        return value == null ? "" : value.replaceAll("\\s+", "").trim();
    }
}
