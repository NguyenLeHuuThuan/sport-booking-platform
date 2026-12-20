import axios from 'axios';

const membershipApi = axios.create({
    baseURL: 'http://localhost:8080/api/customer/memberships',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Lấy danh sách thẻ thành viên của khách hàng
 * GET /api/customer/memberships/my-cards?maKH=...
 */
export const getMyMembershipCards = async (maKH) => {
    const response = await membershipApi.get('/my-cards', {
        params: { maKH },
    });
    return Array.isArray(response.data) ? response.data : [];
};

/**
 * Lấy danh sách gói thẻ thành viên đang mở bán trên hệ thống
 * GET /api/customer/memberships/packages?maKH=...
 */
export const getMembershipPackages = async (maKH = '') => {
    const response = await membershipApi.get('/packages', {
        params: { maKH },
    });
    return Array.isArray(response.data) ? response.data : [];
};

/**
 * Đăng ký mới một gói thẻ thành viên cho khách hàng
 * POST /api/customer/memberships/register
 */
export const registerMembershipPackage = async (maKhachHang, maGoiThe) => {
    const response = await membershipApi.post('/register', {
        maKhachHang,
        maGoiThe,
    });
    return response.data;
};

/**
 * Gia hạn thẻ thành viên hiện có
 * PUT /api/customer/memberships/renew/{maThe}?maKH=...
 */
export const renewMembershipCard = async (maThe, maKH) => {
    const response = await membershipApi.put(`/renew/${encodeURIComponent(maThe)}`, null, {
        params: { maKH },
    });
    return response.data;
};

/**
 * Lấy lịch sử các đơn đặt sân đã áp dụng thẻ thành viên
 * GET /api/customer/memberships/usage-history?maKH=...
 */
export const getMembershipUsageHistory = async (maKH) => {
    const response = await membershipApi.get('/usage-history', {
        params: { maKH },
    });
    return Array.isArray(response.data) ? response.data : [];
};
