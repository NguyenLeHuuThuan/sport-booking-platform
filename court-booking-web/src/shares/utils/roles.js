// ===== Hệ thống vai trò (phân quyền) dùng chung cho toàn bộ Frontend =====
// Mã vai trò thống nhất với Backend (Spring Boot) để dễ đối chiếu.

export const ROLES = {
    ADMIN: 'ADMIN', // Quản trị viên hệ thống
    CHU_SAN: 'CHU_SAN', // Chủ sân
    NHAN_VIEN: 'NHAN_VIEN', // Nhân viên vận hành / lễ tân
    KHACH_HANG: 'KHACH_HANG', // Khách hàng
};

export const ROLE_LABELS = {
    [ROLES.ADMIN]: 'Quản trị viên',
    [ROLES.CHU_SAN]: 'Chủ sân',
    [ROLES.NHAN_VIEN]: 'Nhân viên',
    [ROLES.KHACH_HANG]: 'Khách hàng',
};

// Trang chủ tương ứng với từng vai trò sau khi đăng nhập
export const ROLE_HOME = {
    [ROLES.ADMIN]: '/admin',
    [ROLES.CHU_SAN]: '/chu-san',
    [ROLES.NHAN_VIEN]: '/nhan-vien',
    [ROLES.KHACH_HANG]: '/customer',
};

// Chuẩn hóa mọi cách đặt tên vai trò có thể gặp (từ Backend, dữ liệu cũ...)
// Ví dụ: 'ROLE_ADMIN', 'admin', 'owner', 'staff', 'customer' ...
const ROLE_ALIASES = {
    ADMIN: ROLES.ADMIN,
    QUAN_TRI: ROLES.ADMIN,
    CHU_SAN: ROLES.CHU_SAN,
    OWNER: ROLES.CHU_SAN,
    NHAN_VIEN: ROLES.NHAN_VIEN,
    STAFF: ROLES.NHAN_VIEN,
    KHACH_HANG: ROLES.KHACH_HANG,
    CUSTOMER: ROLES.KHACH_HANG,
    USER: ROLES.KHACH_HANG,
};

export const normalizeRole = (role) => {
    if (!role) return ROLES.KHACH_HANG;
    const key = String(role).trim().toUpperCase().replace(/^ROLE_/, '').replace(/[\s-]+/g, '_');
    return ROLE_ALIASES[key] ?? ROLES.KHACH_HANG;
};

export const getHomePathForRole = (role) => ROLE_HOME[normalizeRole(role)];

// Kiểm tra một đường dẫn có thuộc khu vực được phép của vai trò không
// (dùng khi quay lại trang người dùng định vào trước lúc bị yêu cầu đăng nhập)
export const canAccessPath = (role, path) => {
    if (!path) return false;
    const home = getHomePathForRole(role);
    return path === home || path.startsWith(`${home}/`);
};
