import axios from "axios";

const profileApi = axios.create({
    baseURL: 'http://localhost:8080/api/profile/',

    headers: {
        'Content-Type': 'application/json',
    },
});

// lấy thông tin khách hàng
export const getCustomerProfile = async (maKH) => {
    try {
        const response = await profileApi.get("customer", {
            params: { maKH }
        });

        return response.data
    } catch (error) {
        console.error("Lỗi lấy thông tin khách hàng: ", error);
        throw error;
    }
};

// update dữ liệu
export const updateCustomerProfile = async (profileData) => {
    try {
        const response = await profileApi.put("updateCustomer", profileData);
        return response.data;
    } catch (error) {
        console.error("Lỗi cập nhật hồ sơ: ", error);
        throw error;
    }
};