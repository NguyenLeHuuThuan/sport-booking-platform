import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/messages';

const messageApi = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

const extractApiError = (error, fallbackMessage) => {
    if (error.response) {
        return new Error(
            error.response.data?.message || `${fallbackMessage} (HTTP ${error.response.status})`
        );
    }
    return new Error(
        'Không kết nối được tới máy chủ Backend (http://localhost:8080). Vui lòng kiểm tra Spring Boot đã chạy/khởi động lại chưa hoặc kiểm tra CORS.'
    );
};

// 1. Lấy danh sách hội thoại theo mã khách hàng
export const getCustomerConversations = async (maKhachHang) => {
    try {
        const response = await messageApi.get(`/sent/${maKhachHang}`);
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải danh sách hội thoại');
    }
};

// 2. Lấy lịch sử tin nhắn giữa 2 tài khoản
export const getConversationMessages = async (user1, user2) => {
    try {
        const response = await messageApi.get('/conversation', {
            params: { user1, user2 },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải lịch sử tin nhắn');
    }
};

// 3. Gửi tin nhắn mới lên Server
export const sendCustomerMessage = async ({ senderID, receiverID, content, attachment = null }) => {
    try {
        const response = await messageApi.post('/send', {
            senderID,
            receiverID,
            content,
            attachment,
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Gửi tin nhắn thất bại');
    }
};
