// ===== GIẢ LẬP MÁY CHỦ ĐĂNG NHẬP - CHỈ DÙNG KHI CHẠY `npm run dev` =====
// Giúp nhóm dựng giao diện khi chưa bật Backend Spring Boot.
//
// authService chỉ gọi file này bên trong `if (import.meta.env.DEV)`. Khi build bản
// chạy thật (`npm run build`), Vite thay DEV = false và loại bỏ toàn bộ file này,
// nên các tài khoản mẫu KHÔNG tồn tại và KHÔNG đăng nhập được trên bản production.
import { ROLES } from '../../../shares/utils/roles';

const LOCAL_USERS_KEY = 'sporthub_registered_users';
const DEMO_PASSWORD = '123456';

// Tài khoản thử nghiệm theo vai trò (mật khẩu chung: 123456)
const DEMO_ACCOUNTS = [
  { email: 'admin@sporthub.vn', fullName: 'Hoàng Minh Trí', role: ROLES.ADMIN },
  { email: 'chusan@sporthub.vn', fullName: 'Phạm Quốc Bảo', role: ROLES.CHU_SAN },
  { email: 'nhanvien@sporthub.vn', fullName: 'Trần Minh Tuấn', role: ROLES.NHAN_VIEN, staffCode: 'NV-8824' },
  { email: 'khachhang@sporthub.vn', fullName: 'Nguyễn Văn Minh', role: ROLES.KHACH_HANG },
];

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

const findDemoAccount = (identifier) =>
  DEMO_ACCOUNTS.find((a) => a.email === identifier.toLowerCase());

export const mockAuth = {
  login(identifier, password) {
    // 1. Tài khoản thử nghiệm theo vai trò
    const demo = findDemoAccount(identifier);
    if (demo) {
      if (password !== DEMO_PASSWORD) {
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

    // 3. Đăng nhập nhanh vai trò Khách hàng để thử giao diện
    if (password.length >= 6) {
      const displayName = identifier.includes('@') ? identifier.split('@')[0] : identifier;
      return { fullName: displayName, email: identifier, role: ROLES.KHACH_HANG };
    }

    throw new Error('Sai email/số điện thoại hoặc mật khẩu. Vui lòng kiểm tra lại.');
  },

  register({ fullName, email, phone, password }) {
    const users = getLocalUsers();
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('Email này đã được đăng ký. Vui lòng dùng email khác.');
    }
    if (users.some((u) => u.phone === phone)) {
      throw new Error('Số điện thoại này đã được sử dụng.');
    }
    users.push({ fullName, email, phone, password });
    saveLocalUsers(users);
    return { message: 'Đăng ký thành công' };
  },

  forgotPassword(email) {
    return {
      message: `Liên kết khôi phục mật khẩu đã được gửi tới ${email}. Vui lòng kiểm tra hộp thư.`,
    };
  },

  changePassword(email, currentPassword, newPassword) {
    if (findDemoAccount(email || '')) {
      if (currentPassword !== DEMO_PASSWORD) throw new Error('Mật khẩu hiện tại không đúng.');
      return { message: 'Đổi mật khẩu thành công (chế độ thử nghiệm: tài khoản mẫu không lưu mật khẩu mới).' };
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
