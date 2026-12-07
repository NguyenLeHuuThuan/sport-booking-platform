import axios from "axios";

const profileApi = axios.create({
    baseURL: 'http://localhost:8080/api/profile/customer',

    headers: {
        'Content-Type': 'application/json',
    },
});

// lấy thông tin khách hàng
export const getCustomerProfile = async (maKH) => {
    try {
        const response = await profileApi.get("", {
            params: {
                maKH,
            },
        });

        return response.data
    } catch (error) {
        console.error("Lỗi lấy thông tin khách hàng: ", error);
        throw error;
    }
}