import axios from 'axios';
import { normalizeRole } from '../../../shares/utils/roles';
import { mockAuth } from './mockAuthService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/auth';
const CURRENT_USER_KEY = 'sporthub_current_user';
const REMEMBERED_ID_KEY = 'sporthub_remembered_id';
const NETWORK_ERROR_MESSAGE = 'Không kết nối được máy chủ. Vui lòng thử lại sau.';

// Không bao giờ lưu mật khẩu (kể cả đã mã hóa) xuống trình duyệt
const SENSITIVE_FIELDS = ['password', 'matKhau', 'passwordHash', 'confirmPassword'];

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 4000,
});

// Lưu phiên đăng nhập (vai trò luôn được chuẩn hóa, đã bỏ các trường nhạy cảm)
const saveSession = (user, identifier, rememberMe) => {
  const sessionUser = { ...user, role: normalizeRole(user.role) };
  SENSITIVE_FIELDS.forEach((field) => delete sessionUser[field]);
  localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
  if (rememberMe) {
    localStorage.setItem(REMEMBERED_ID_KEY, identifier);
  } else {
    localStorage.removeItem(REMEMBERED_ID_KEY);
  }
  return sessionUser;
};

const readCurrentUser = () => {
  try {
    const raw = localStorage.getItem(CURRENT_USER_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    return { ...user, role: normalizeRole(user.role) };
  } catch {
    return null;
  }
};

// Lỗi nghiệp vụ do Backend trả về (400/401/403/404/409...) -> báo đúng nội dung từ server
const toServerError = (error, fallback) =>
  new Error(error.response?.data?.message || fallback, { cause: error });

// Quy tắc chung khi gọi API:
// - Máy chủ trả lỗi            -> báo lỗi của máy chủ.
// - Không kết nối được máy chủ -> CHỈ khi chạy `npm run dev` mới dùng dữ liệu giả lập
//                                 (mockAuthService); bản build production báo lỗi kết nối.
const postWithDevFallback = async (path, payload, fallbackMessage, devFallback) => {
  try {
    const response = await authApi.post(path, payload);
    return response.data;
  } catch (error) {
    if (error.response) throw toServerError(error, fallbackMessage);
    if (import.meta.env.DEV) {
      return devFallback();
    }
    throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
  }
};

export const authService = {
  // Đăng nhập
  async login({ identifier, password, rememberMe }) {
    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    const userData = await postWithDevFallback(
      '/login',
      { identifier: cleanId, password: cleanPass },
      'Sai thông tin đăng nhập hoặc mật khẩu.',
      () => mockAuth.login(cleanId, cleanPass)
    );
    return saveSession(userData, cleanId, rememberMe);
  },

  // Đăng ký tài khoản mới
  async register({ fullName, email, phone, password }) {
    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.replace(/\s+/g, '').trim(),
      password: password.trim(),
    };

    return postWithDevFallback(
      '/register',
      payload,
      'Không thể đăng ký tài khoản.',
      () => mockAuth.register(payload)
    );
  },

  // Yêu cầu mã OTP khôi phục mật khẩu
  async forgotPassword(email) {
    const cleanEmail = email.trim();
    return postWithDevFallback(
      '/forgot-password',
      { email: cleanEmail },
      'Không tìm thấy email trong hệ thống.',
      () => mockAuth.forgotPassword(cleanEmail)
    );
  },

  // Kiểm tra mã OTP khôi phục mật khẩu
  async verifyOtp({ email, otp }) {
    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    return postWithDevFallback(
      '/verify-otp',
      { email: cleanEmail, otp: cleanOtp },
      'Mã OTP không hợp lệ hoặc đã hết hạn.',
      () => mockAuth.verifyOtp(cleanEmail, cleanOtp)
    );
  },

  // Đặt lại mật khẩu mới bằng mã OTP
  async resetPassword({ email, otp, newPassword, confirmPassword }) {
    const cleanEmail = email.trim();
    const cleanOtp = otp.trim();
    const cleanPassword = newPassword.trim();
    const cleanConfirm = confirmPassword !== undefined ? confirmPassword.trim() : undefined;

    return postWithDevFallback(
      '/reset-password',
      {
        email: cleanEmail,
        otp: cleanOtp,
        newPassword: cleanPassword,
        ...(cleanConfirm !== undefined ? { confirmPassword: cleanConfirm } : {}),
      },
      'Không thể đặt lại mật khẩu.',
      () => mockAuth.resetPassword(cleanEmail, cleanOtp, cleanPassword, cleanConfirm)
    );
  },

  // Đổi mật khẩu cho tài khoản đang đăng nhập
  async changePassword({ currentPassword, newPassword }) {
    const user = readCurrentUser();
    return postWithDevFallback(
      '/change-password',
      {
        identifier: user?.email,
        currentPassword,
        newPassword,
      },
      'Không thể đổi mật khẩu.',
      () => mockAuth.changePassword(user?.email, currentPassword, newPassword)
    );
  },

  logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  // Người dùng đang đăng nhập (null nếu chưa đăng nhập)
  getCurrentUser() {
    return readCurrentUser();
  },

  getRememberedIdentifier() {
    return localStorage.getItem(REMEMBERED_ID_KEY) || '';
  },
};
