import axios from 'axios';

const communityApi = axios.create({
    baseURL: 'http://localhost:8080/api/community',
    headers: {
        'Content-Type': 'application/json',
    },
});

/**
 * Lấy danh sách bài đăng cộng đồng kèm danh sách bình luận từ Backend
 * GET /api/community/posts
 */
export const getCommunityPosts = async () => {
    const response = await communityApi.get('/posts');
    return response.data;
};
