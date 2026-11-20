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

// Lỗi nghiệp vụ do Backend trả về (400/401/403...) -> báo đúng nội dung từ server
const toServerError = (error, fallback) =>
  new Error(error.response?.data?.message || fallback, { cause: error });

// Quy tắc chung khi gọi API:
// - Máy chủ trả lỗi            -> báo lỗi của máy chủ.
// - Không kết nối được máy chủ -> CHỈ khi chạy `npm run dev` mới dùng dữ liệu giả lập
//                                 (mockAuthService); bản build production báo lỗi kết nối.
export const authService = {
  // Đăng nhập
  async login({ identifier, password, rememberMe }) {
    const cleanId = identifier.trim();
    const cleanPass = password.trim();

    try {
      const response = await authApi.post('/login', {
        identifier: cleanId,
        password: cleanPass,
      });
      return saveSession(response.data, cleanId, rememberMe);
    } catch (error) {
      if (error.response) throw toServerError(error, 'Sai thông tin đăng nhập hoặc mật khẩu.');
      if (import.meta.env.DEV) {
        return saveSession(mockAuth.login(cleanId, cleanPass), cleanId, rememberMe);
      }
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
    }
  },

  // Đăng ký tài khoản mới
  async register({ fullName, email, phone, password }) {
    const payload = {
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.replace(/\s+/g, '').trim(),
      password: password.trim(),
    };

    try {
      const response = await authApi.post('/register', payload);
      return response.data;
    } catch (error) {
      if (error.response) throw toServerError(error, 'Không thể đăng ký tài khoản.');
      if (import.meta.env.DEV) {
        return mockAuth.register(payload);
      }
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
    }
  },

  // Khôi phục mật khẩu
  async forgotPassword(email) {
    const cleanEmail = email.trim();
    try {
      const response = await authApi.post('/forgot-password', { email: cleanEmail });
      return response.data;
    } catch (error) {
      if (error.response) throw toServerError(error, 'Không tìm thấy email trong hệ thống.');
      if (import.meta.env.DEV) {
        return mockAuth.forgotPassword(cleanEmail);
      }
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
    }
  },

  // Đổi mật khẩu cho tài khoản đang đăng nhập
  async changePassword({ currentPassword, newPassword }) {
    const user = readCurrentUser();
    try {
      const response = await authApi.post('/change-password', {
        identifier: user?.email,
        currentPassword,
        newPassword,
      });
      return response.data;
    } catch (error) {
      if (error.response) throw toServerError(error, 'Không thể đổi mật khẩu.');
      if (import.meta.env.DEV) {
        return mockAuth.changePassword(user?.email, currentPassword, newPassword);
      }
      throw new Error(NETWORK_ERROR_MESSAGE, { cause: error });
    }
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
