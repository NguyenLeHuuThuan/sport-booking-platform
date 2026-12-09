import axios from 'axios';

// Cấu hình Axios instance dùng chung cho các API tin nhắn của khách hàng
const messageApi = axios.create({
    baseURL: 'http://localhost:8080/api/messages',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Lấy danh sách tin nhắn / cuộc hội thoại của khách hàng theo mã khách hàng
 * GET /api/messages/sent/{maKhachHang}
 */
export const getCustomerConversations = async (maKhachHang) => {
    const response = await messageApi.get(`/sent/${maKhachHang}`);
    return response.data;
};

/**
 * Lấy toàn bộ tin nhắn giữa 2 tài khoản (user1 và user2 là maTaiKhoan)
 * GET /api/messages/conversation?user1=...&user2=...
 */
export const getConversationMessages = async (user1, user2) => {
    const response = await messageApi.get('/conversation', {
        params: { user1, user2 },
    });
    return response.data;
};

/**
 * Gửi tin nhắn mới lên Backend
 * POST /api/messages/send
 */
export const sendCustomerMessage = async (payload) => {
    const response = await messageApi.post('/send', payload);
    return response.data;
};
