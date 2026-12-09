// ===== GIẢ LẬP MÁY CHỦ ĐĂNG NHẬP - CHỈ DÙNG KHI CHẠY `npm run dev` =====
// Giúp nhóm dựng giao diện khi chưa bật Backend Spring Boot.
//
// authService chỉ gọi file này bên trong `if (import.meta.env.DEV)`. Khi build bản
// chạy thật (`npm run build`), Vite thay DEV = false và loại bỏ toàn bộ file này,
// nên các tài khoản mẫu KHÔNG tồn tại và KHÔNG đăng nhập được trên bản production.
import { ROLES } from '../../../shares/utils/roles';

const LOCAL_USERS_KEY = 'sporthub_registered_users';
const MOCK_OTP_KEY = 'sporthub_mock_otps';
const DEMO_OVERRIDES_KEY = 'sporthub_demo_password_overrides';
const DEMO_PASSWORD = '123456';
const OTP_TTL_MS = 5 * 60 * 1000;

// Tài khoản thử nghiệm theo vai trò (mật khẩu mặc định: 123456)
const DEMO_ACCOUNTS = [
  { email: 'admin@sporthub.vn', fullName: 'Hoàng Minh Trí', role: ROLES.ADMIN },
  { email: 'chusan@sporthub.vn', fullName: 'Phạm Quốc Bảo', role: ROLES.CHU_SAN },
  { email: 'nhanvien@sporthub.vn', fullName: 'Trần Minh Tuấn', role: ROLES.NHAN_VIEN, staffCode: 'NV-8824' },
  { email: 'khachhang@sporthub.vn', fullName: 'Nguyễn Văn Minh', role: ROLES.KHACH_HANG },
];

const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeJson = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
};

const getLocalUsers = () => readJson(LOCAL_USERS_KEY, []);
const saveLocalUsers = (users) => writeJson(LOCAL_USERS_KEY, users);

const getDemoOverrides = () => readJson(DEMO_OVERRIDES_KEY, {});
const saveDemoOverrides = (overrides) => writeJson(DEMO_OVERRIDES_KEY, overrides);

const getOtpMap = () => readJson(MOCK_OTP_KEY, {});
const saveOtpMap = (otpMap) => writeJson(MOCK_OTP_KEY, otpMap);

const findDemoAccount = (identifier) =>
  DEMO_ACCOUNTS.find((a) => a.email === (identifier || '').toLowerCase());

const getDemoPassword = (email) => getDemoOverrides()[email.toLowerCase()] || DEMO_PASSWORD;

const ensureAccountExists = (email) => {
  const lower = email.toLowerCase();
  const demo = findDemoAccount(lower);
  if (demo) return { type: 'demo', account: demo };

  const users = getLocalUsers();
  const local = users.find((u) => u.email.toLowerCase() === lower);
  if (local) return { type: 'local', account: local, users };

  throw new Error('Không tìm thấy tài khoản nào khớp với email này.');
};

const validateStoredOtp = (email, otp) => {
  const cleanOtp = (otp || '').trim();
  if (!/^\d{6}$/.test(cleanOtp)) {
    throw new Error('Mã OTP phải gồm đúng 6 chữ số.');
  }

  const otpMap = getOtpMap();
  const record = otpMap[email.toLowerCase()];
  if (!record) {
    throw new Error('Chưa có mã OTP khôi phục hoặc mã đã được sử dụng. Vui lòng yêu cầu mã mới.');
  }
  if (Date.now() > record.expiresAt) {
    delete otpMap[email.toLowerCase()];
    saveOtpMap(otpMap);
    throw new Error('Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới.');
  }
  if (record.otp !== cleanOtp) {
    throw new Error('Mã OTP không chính xác. Vui lòng kiểm tra lại.');
  }
  return otpMap;
};

export const mockAuth = {
  login(identifier, password) {
    // 1. Tài khoản thử nghiệm theo vai trò
    const demo = findDemoAccount(identifier);
    if (demo) {
      if (password !== getDemoPassword(demo.email)) {
        throw new Error('Sai email/số điện thoại hoặc mật khẩu. Vui lòng kiểm tra lại.');
      }
      return { ...demo };
    }

    // 2. Tài khoản đã đăng ký trên máy này (luôn là Khách hàng)
    const matched = getLocalUsers().find(
      (u) =>
        (u.email.toLowerCase() === identifier.toLowerCase() || u.phone === identifier) &&
        u.password === password
    );
    if (matched) {
      return {
        fullName: matched.fullName,
        email: matched.email,
        phone: matched.phone,
        role: ROLES.KHACH_HANG,
      };
    }

    throw new Error('Sai email/số điện thoại hoặc mật khẩu. Vui lòng kiểm tra lại.');
  },

  register({ fullName, email, phone, password }) {
    const lowerEmail = email.toLowerCase();
    const users = getLocalUsers();
    if (findDemoAccount(lowerEmail) || users.some((u) => u.email.toLowerCase() === lowerEmail)) {
      throw new Error('Email này đã được sử dụng.');
    }
    if (users.some((u) => u.phone === phone)) {
      throw new Error('Số điện thoại này đã được đăng ký.');
    }
    users.push({ fullName, email: lowerEmail, phone, password });
    saveLocalUsers(users);
    return { message: 'Đăng ký thành công' };
  },

  forgotPassword(email) {
    const cleanEmail = (email || '').trim().toLowerCase();
    ensureAccountExists(cleanEmail);

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpMap = getOtpMap();
    otpMap[cleanEmail] = { otp, expiresAt: Date.now() + OTP_TTL_MS };
    saveOtpMap(otpMap);

    return {
      message: `Đã tạo mã OTP khôi phục mật khẩu cho ${cleanEmail} (mã kiểm thử: ${otp}, hiệu lực 5 phút).`,
      otp,
      expiresInMinutes: 5,
    };
  },

  verifyOtp(email, otp) {
    const cleanEmail = (email || '').trim().toLowerCase();
    ensureAccountExists(cleanEmail);
    validateStoredOtp(cleanEmail, otp);
    return { valid: true, message: 'Mã OTP hợp lệ. Bạn có thể đặt mật khẩu mới.' };
  },

  resetPassword(email, otp, newPassword, confirmPassword) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const cleanPassword = (newPassword || '').trim();
    if (cleanPassword.length < 8) {
      throw new Error('Mật khẩu mới phải có tối thiểu 8 ký tự.');
    }
    if (confirmPassword !== undefined && cleanPassword !== confirmPassword.trim()) {
      throw new Error('Xác nhận mật khẩu mới không khớp.');
    }

    const found = ensureAccountExists(cleanEmail);
    const otpMap = validateStoredOtp(cleanEmail, otp);

    if (found.type === 'demo') {
      const overrides = getDemoOverrides();
      overrides[cleanEmail] = cleanPassword;
      saveDemoOverrides(overrides);
    } else {
      found.account.password = cleanPassword;
      saveLocalUsers(found.users);
    }

    delete otpMap[cleanEmail];
    saveOtpMap(otpMap);
    return { message: 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.' };
  },

  changePassword(email, currentPassword, newPassword) {
    const demo = findDemoAccount(email || '');
    if (demo) {
      if (currentPassword !== getDemoPassword(demo.email)) {
        throw new Error('Mật khẩu hiện tại không đúng.');
      }
      const overrides = getDemoOverrides();
      overrides[demo.email.toLowerCase()] = newPassword;
      saveDemoOverrides(overrides);
      return { message: 'Đổi mật khẩu thành công.' };
    }

    const users = getLocalUsers();
    const user = users.find((u) => u.email.toLowerCase() === (email || '').toLowerCase());
    if (!user) throw new Error('Không tìm thấy tài khoản.');
    if (user.password !== currentPassword) throw new Error('Mật khẩu hiện tại không đúng.');
    user.password = newPassword;
    saveLocalUsers(users);
    return { message: 'Đổi mật khẩu thành công.' };
  },
};
