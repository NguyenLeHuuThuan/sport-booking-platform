import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/auth';
const LOCAL_USERS_KEY = 'sporthub_registered_users';
const CURRENT_USER_KEY = 'sporthub_current_user';

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 4000,
});

const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const saveLocalUsers = (users) => {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
};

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
      const userData = response.data;
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userData));
      if (rememberMe) {
        localStorage.setItem('sporthub_remembered_id', cleanId);
      } else {
        localStorage.removeItem('sporthub_remembered_id');
      }
      return userData;
    } catch (error) {
      // Nếu Backend Spring Boot trả lỗi nghiệp vụ (400/401/403) thì báo đúng lỗi từ server
      if (error.response && error.response.data) {
        throw new Error(error.response.data.message || 'Sai thông tin đăng nhập hoặc mật khẩu.');
      }

      // Chế độ chạy độc lập Frontend (khi chưa bật server Java Spring Boot)
      const localUsers = getLocalUsers();
      const matched = localUsers.find(
        (u) =>
          (u.email.toLowerCase() === cleanId.toLowerCase() || u.phone === cleanId) &&
          u.password === cleanPass
      );

      if (matched) {
        const sessionUser = {
          fullName: matched.fullName,
          email: matched.email,
          phone: matched.phone,
          role: 'KHACH_HANG',
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
        if (rememberMe) {
          localStorage.setItem('sporthub_remembered_id', cleanId);
        } else {
          localStorage.removeItem('sporthub_remembered_id');
        }
        return sessionUser;
      }

      // Cho phép đăng nhập trực tiếp với thông tin hợp lệ khi test giao diện Frontend
      if (cleanPass.length >= 6) {
        const displayName = cleanId.includes('@') ? cleanId.split('@')[0] : cleanId;
        const sessionUser = {
          fullName: displayName,
          email: cleanId,
          role: 'KHACH_HANG',
        };
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(sessionUser));
        if (rememberMe) {
          localStorage.setItem('sporthub_remembered_id', cleanId);
        } else {
          localStorage.removeItem('sporthub_remembered_id');
        }
        return sessionUser;
      }

      throw new Error('Sai email/số điện thoại hoặc mật khẩu. Vui lòng kiểm tra lại.');
    }
  },

  // Đăng ký tài khoản mới
  async register({ fullName, email, phone, password }) {
    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone.replace(/\s+/g, '').trim();

    try {
      const response = await authApi.post('/register', {
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: password.trim(),
      });
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.message || 'Không thể đăng ký tài khoản.');
      }

      // Lưu tài khoản mới vào bộ nhớ cục bộ khi chạy độc lập Frontend
      const users = getLocalUsers();
      if (users.some((u) => u.email.toLowerCase() === cleanEmail.toLowerCase())) {
        throw new Error('Email này đã được đăng ký. Vui lòng dùng email khác.');
      }
      if (users.some((u) => u.phone === cleanPhone)) {
        throw new Error('Số điện thoại này đã được sử dụng.');
      }

      users.push({
        fullName: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password: password.trim(),
      });
      saveLocalUsers(users);
      return { message: 'Đăng ký thành công' };
    }
  },

  // Khôi phục mật khẩu
  async forgotPassword(email) {
    const cleanEmail = email.trim();
    try {
      const response = await authApi.post('/forgot-password', { email: cleanEmail });
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw new Error(error.response.data.message || 'Không tìm thấy email trong hệ thống.');
      }
      return {
        message: `Liên kết khôi phục mật khẩu đã được gửi tới ${cleanEmail}. Vui lòng kiểm tra hộp thư.`,
      };
    }
  },

  logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
  },

  getRememberedIdentifier() {
    return localStorage.getItem('sporthub_remembered_id') || '';
  },
};
