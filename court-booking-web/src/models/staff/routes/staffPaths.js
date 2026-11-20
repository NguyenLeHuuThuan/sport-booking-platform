import { ROLES, ROLE_HOME } from '../../../shares/utils/roles';

// Đường dẫn các trang của phân hệ Nhân viên.
// Dùng chung ở mọi nơi (menu, nút chuyển trang...) để không phải gõ cứng.
export const STAFF_BASE_PATH = ROLE_HOME[ROLES.NHAN_VIEN]; // '/nhan-vien'

export const STAFF_PATHS = {
    schedule: STAFF_BASE_PATH,
    checkin: `${STAFF_BASE_PATH}/tra-cuu`,
    createBooking: `${STAFF_BASE_PATH}/tao-don`,
    courtStatus: `${STAFF_BASE_PATH}/trang-thai-san`,
    support: `${STAFF_BASE_PATH}/ho-tro`,
    profile: `${STAFF_BASE_PATH}/tai-khoan`,
};
