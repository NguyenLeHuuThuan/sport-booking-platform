import { ROLES, ROLE_HOME } from '../../../shares/utils/roles';

// Đường dẫn các trang của phân hệ Chủ sân (dùng chung cho menu, nút chuyển trang...)
export const OWNER_BASE_PATH = ROLE_HOME[ROLES.CHU_SAN]; // '/chu-san'

export const OWNER_PATHS = {
    dashboard: OWNER_BASE_PATH,
    courts: `${OWNER_BASE_PATH}/san-bang-gia`,
    vouchers: `${OWNER_BASE_PATH}/voucher`,
    memberships: `${OWNER_BASE_PATH}/the-thanh-vien`,
    reviews: `${OWNER_BASE_PATH}/danh-gia`,
    community: `${OWNER_BASE_PATH}/dang-tin`,
    adminChat: `${OWNER_BASE_PATH}/tro-chuyen-admin`,
    settings: `${OWNER_BASE_PATH}/cai-dat`,
};
