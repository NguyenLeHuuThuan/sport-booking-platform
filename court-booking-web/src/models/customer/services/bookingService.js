import axios from 'axios';

const bookingApi = axios.create({
    baseURL: 'http://localhost:8080/api/customer/bookings',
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

// 1. Lấy danh sách cơ sở sân và các sân đang hoạt động
export const getBookingFacilities = async () => {
    try {
        const response = await bookingApi.get('/facilities');
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải danh sách cơ sở sân');
    }
};

// 2. Lấy các khung giờ đã có người đặt của 1 sân trong ngày
export const getBookedSlots = async (maSan, ngayDat) => {
    try {
        const response = await bookingApi.get('/slots', {
            params: { maSan, ngayDat },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải lịch trống của sân');
    }
};

// 3. Tính tiền tạm tính (theo bảng giá khung giờ & thẻ thành viên)
export const calculateBookingQuote = async (payload) => {
    try {
        const response = await bookingApi.post('/quote', payload);
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tính tiền đặt sân');
    }
};

// 4. Tạo đơn đặt sân và hóa đơn thanh toán ban đầu
export const createCustomerBooking = async (payload) => {
    try {
        const response = await bookingApi.post('', payload);
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Đặt sân thất bại');
    }
};

// 5. Lấy lịch sử đặt sân của khách hàng
export const getCustomerBookings = async (maKH) => {
    try {
        const response = await bookingApi.get('', {
            params: { maKH },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Không thể tải danh sách lịch đặt');
    }
};

// 6. Thanh toán đơn đặt sân đang chờ thanh toán
export const payCustomerBooking = async (maDatSan, maKH, phuongThucTT) => {
    try {
        const response = await bookingApi.put(`/${encodeURIComponent(maDatSan)}/pay`, { phuongThucTT }, {
            params: { maKH },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Thanh toán đơn đặt sân thất bại');
    }
};

// 7. Hủy đơn đặt sân của khách hàng
export const cancelCustomerBooking = async (maDatSan, maKH) => {
    try {
        const response = await bookingApi.put(`/${encodeURIComponent(maDatSan)}/cancel`, null, {
            params: { maKH },
        });
        return response.data;
    } catch (error) {
        throw extractApiError(error, 'Hủy đơn đặt sân thất bại');
    }
};
