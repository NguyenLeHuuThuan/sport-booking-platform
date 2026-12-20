import axios from 'axios';

const communityApi = axios.create({
    baseURL: 'http://localhost:8080/api/community',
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
        'Không kết nối được tới máy chủ Backend (http://localhost:8080). Vui lòng kiểm tra Spring Boot đã chạy chưa.'
    );
};

/**
 * Lấy danh sách bài đăng cộng đồng kèm danh sách bình luận từ Backend
 * GET /api/community/posts
 */
export const getCommunityPosts = async () => {
    try {
        const response = await communityApi.get('/posts');
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải bài đăng cộng đồng');
    }
};

/**
 * Tạo bài đăng tìm kèo mới trên cộng đồng
 * POST /api/community/posts
 */
export const createCommunityPost = async (payload) => {
    try {
        const response = await communityApi.post('/posts', payload);
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể đăng tin tìm kèo');
    }
};

/**
 * Gửi bình luận mới cho bài đăng cộng đồng
 * POST /api/community/comments
 */
export const addCommunityComment = async ({ maBaiDang, maKhachHang, noiDung }) => {
    try {
        const response = await communityApi.post('/comments', {
            maBaiDang,
            maKhachHang,
            noiDung,
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể gửi bình luận');
    }
};

/**
 * Xóa bình luận của chính khách hàng đang đăng nhập
 * DELETE /api/community/comments/{maYeuCau}?maKhachHang=...
 */
export const deleteCommunityComment = async (maYeuCau, maKhachHang) => {
    try {
        const response = await communityApi.delete(`/comments/${maYeuCau}`, {
            params: { maKhachHang },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể xóa bình luận');
    }
};
