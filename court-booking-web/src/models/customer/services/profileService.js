import axios from "axios";

// Cấu hình Axios instance dùng chung cho các API hồ sơ khách hàng
const profileApi = axios.create({
    baseURL: "http://localhost:8080/api/profile/",
    headers: {
        "Content-Type": "application/json",
    },
});

/**
 * Lấy toàn bộ thông tin hồ sơ, thẻ hội viên và thống kê hoạt động của khách hàng
 * GET /api/profile/customer?maKH=...
 */
export const getCustomerProfile = async (maKH) => {
    try {
        const response = await profileApi.get("customer", {
            params: { maKH },
        });
        return response.data;
    } catch (error) {
        console.error("Lỗi lấy thông tin khách hàng: ", error);
        throw error;
    }
};

/**
 * Cập nhật thông tin cá nhân & sở thích thể thao của khách hàng
 * PUT /api/profile/updateCustomer
 */
export const updateCustomerProfile = async (profileData) => {
    try {
        const response = await profileApi.put("updateCustomer", profileData);
        return response.data;
    } catch (error) {
        console.error("Lỗi cập nhật hồ sơ: ", error);
        throw error;
    }
};

/**
 * Đổi mật khẩu đăng nhập của khách hàng
 * PUT /api/profile/change-password
 */
export const changeCustomerPassword = async (passwordPayload) => {
    try {
        const response = await profileApi.put("change-password", passwordPayload);
        return response.data;
    } catch (error) {
        console.error("Lỗi đổi mật khẩu: ", error);
        throw error;
    }
};

/**
 * Cập nhật đường dẫn ảnh đại diện của khách hàng
 * PUT /api/profile/avatar
 */
export const updateCustomerAvatar = async (maKhachHang, avatar) => {
    try {
        const response = await profileApi.put("avatar", { maKhachHang, avatar });
        return response.data;
    } catch (error) {
        console.error("Lỗi cập nhật ảnh đại diện: ", error);
        throw error;
    }
};