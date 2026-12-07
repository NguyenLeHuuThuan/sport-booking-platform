// ===== Gọi API Backend của phân hệ Nhân viên (/api/staff/{maTaiKhoan}/...) =====
// Đổi dữ liệu Backend trả về sang dạng các trang giao diện đang dùng (court, booking, notification).
import axios from 'axios';
import { STAFF_PATHS } from '../routes/staffPaths';
import { BOOKING_STATUS, getOverlappingSlots, toPaymentKey, toPaymentValue } from './scheduleServiceStaff';

const API_BASE_URL = import.meta.env.VITE_STAFF_API_URL || 'http://localhost:8080/api/staff';

// Khi chưa có API đăng nhập thật (đang đăng nhập bằng dữ liệu giả lập), dùng tài khoản nhân viên mẫu trong CSDL
const DEFAULT_STAFF_ACCOUNT = import.meta.env.VITE_STAFF_ACCOUNT_ID || 'STF-8824';

const NETWORK_ERROR_MESSAGE = 'Không kết nối được máy chủ. Kiểm tra Backend đã chạy ở cổng 8080 chưa.';

// Ghi chú của đơn đặt qua điện thoại bắt đầu bằng chuỗi này (CSDL chưa có cột "kênh đặt")
export const PHONE_ORDER_NOTE = 'Đặt qua điện thoại';

const staffApi = axios.create({ baseURL: API_BASE_URL, timeout: 10000 });

// Mã tài khoản nhân viên đang đăng nhập
export const getStaffAccountId = (user) => user?.maTaiKhoan || DEFAULT_STAFF_ACCOUNT;

// Lỗi Backend trả về luôn có trường `thongBao`; không kết nối được thì báo lỗi mạng
export const toErrorMessage = (error) => {
    if (error?.response?.data?.thongBao) return error.response.data.thongBao;
    if (error?.response) return `Máy chủ báo lỗi ${error.response.status}`;
    return NETWORK_ERROR_MESSAGE;
};

const call = async (request) => {
    try {
        const response = await request;
        return response.data;
    } catch (error) {
        throw new Error(toErrorMessage(error), { cause: error });
    }
};

// ---------- Đổi dữ liệu Backend -> giao diện ----------
const toNumber = (value) => Number(value ?? 0);
const toHHmm = (time) => (time ? String(time).slice(0, 5) : '');
const toMillis = (dateTime) => (dateTime ? new Date(dateTime).getTime() : null);

// Đơn chạy đến 00:00 được hiển thị là '24:00' để so sánh giờ cho đúng
const toEndTime = (time) => (toHHmm(time) === '00:00' ? '24:00' : toHHmm(time));

const COURT_TYPE_BY_CODE = { LS_BD7: 'san7', LS_BD5: 'san5', LS_CL: 'caulong', LS_PB: 'pickleball', LS_TN: 'tennis' };

const toCourtType = (dto) => {
    if (COURT_TYPE_BY_CODE[dto.maLoaiSan]) return COURT_TYPE_BY_CODE[dto.maLoaiSan];
    const sport = (dto.monTheThao ?? '').toLowerCase();
    if (sport.includes('cầu lông')) return 'caulong';
    if (sport.includes('pickleball')) return 'pickleball';
    if (sport.includes('tennis')) return 'tennis';
    return (dto.tenLoaiSan ?? '').includes('5') ? 'san5' : 'san7';
};

export const mapCourt = (dto, facility) => ({
    id: dto.maSan,
    name: dto.tenSan,
    description: dto.moTa || dto.tenLoaiSan,
    type: toCourtType(dto),
    status: dto.trangThai, // Trống | Đang sử dụng | Bảo trì
    basePrice: toNumber(dto.giaThueThamKhao),
    priceTable: (dto.bangGia ?? []).map((f) => ({
        start: toHHmm(f.gioBatDau),
        end: toEndTime(f.gioKetThuc),
        kind: f.loaiKhungGio,
        price: toNumber(f.donGia),
    })),
    openTime: facility?.openTime ?? null,
    closeTime: facility?.closeTime ?? null,
});

const BOOKING_STATUS_BY_DB = {
    'Chờ thanh toán': BOOKING_STATUS.CHO_NHAN_SAN,
    'Chờ thanh toán tại quầy': BOOKING_STATUS.CHO_NHAN_SAN,
    'Đã thanh toán': BOOKING_STATUS.CHO_NHAN_SAN,
    'Đang sử dụng': BOOKING_STATUS.DANG_SU_DUNG,
    'Đã hoàn thành': BOOKING_STATUS.HOAN_THANH,
    'Đã hủy': BOOKING_STATUS.DA_HUY,
};

export const mapBooking = (dto) => {
    const startTime = toHHmm(dto.gioBatDau);
    const endTime = toEndTime(dto.gioKetThuc);
    const total = toNumber(dto.tongThanhToan);
    const paidInFull = dto.trangThaiThanhToan === 'Đã thanh toán' || dto.trangThaiThanhToan === 'Đã hoàn tiền';
    const note = dto.ghiChu ?? '';
    const atCounter = dto.nguonDat === 'Tại quầy';
    return {
        id: dto.maDatSan,
        code: dto.maDatSan,
        qrCode: dto.maQRCheckIn,
        courtId: dto.maSan,
        dateKey: dto.ngayDat,
        startTime,
        endTime,
        slotIndexes: getOverlappingSlots(startTime, endTime),
        customer: dto.tenKhachHang,
        customerId: dto.maKhachHang,
        phone: dto.soDienThoaiKhach ?? '',
        source: atCounter ? (note.startsWith(PHONE_ORDER_NOTE) ? 'dien_thoai' : 'tai_quay') : 'app',
        createdBy: dto.tenNhanVienTao,
        activity: '',
        note,
        promoCode: dto.maCodeKhuyenMai,
        cardCode: dto.maThe,
        subtotal: toNumber(dto.tongTienGoc),
        discount: toNumber(dto.tienGiamGia),
        total,
        paid: paidInFull ? total : 0,
        refunded: dto.trangThaiThanhToan === 'Đã hoàn tiền',
        invoiceCode: dto.maHoaDon,
        paymentStatus: dto.trangThaiThanhToan,
        paymentMethod: toPaymentKey(dto.phuongThucTT),
        paidAt: toMillis(dto.ngayThanhToan),
        status: BOOKING_STATUS_BY_DB[dto.trangThaiDon] ?? BOOKING_STATUS.CHO_NHAN_SAN,
        statusText: dto.trangThaiDon,
        checkedInAt: toMillis(dto.gioCheckIn),
        finishedAt: toMillis(dto.gioCheckOut),
        cancelReason: dto.lyDoHuy,
    };
};

// Loại thông báo được đoán theo tiêu đề để chọn biểu tượng
const guessNotificationType = (title = '') => {
    const text = title.toLowerCase();
    if (text.includes('thanh toán') || text.includes('thu tiền')) return 'payment';
    if (text.includes('đặt') || text.includes('đơn')) return 'booking';
    if (text.includes('sự cố') || text.includes('bảo trì')) return 'incident';
    if (text.includes('tin nhắn') || text.includes('hỗ trợ')) return 'support';
    return 'system';
};

export const mapNotification = (dto) => ({
    id: dto.maThongBao,
    type: guessNotificationType(dto.tieuDe),
    title: dto.tieuDe,
    body: dto.noiDung,
    at: toMillis(dto.thoiGian) ?? Date.now(),
    read: Boolean(dto.daDoc),
    link: STAFF_PATHS.checkin,
});

export const mapProfile = (dto) => ({
    accountId: dto.maTaiKhoan,
    name: dto.hoTen,
    code: dto.maNhanVien,
    email: dto.email,
    phone: dto.soDienThoai,
    role: dto.phanQuyen,
    shiftText: dto.caTruc,
    facility: {
        id: dto.maCoSo,
        name: dto.tenCoSo,
        address: dto.diaChiCoSo,
        hotline: dto.soDienThoaiCoSo,
        openTime: toHHmm(dto.gioMoCua),
        closeTime: toEndTime(dto.gioDongCua),
    },
});

export const mapQuote = (dto) => ({
    minutes: dto.soPhut,
    segments: (dto.chiTietGia ?? []).map((s) => ({
        start: toHHmm(s.tuGio),
        end: toEndTime(s.denGio),
        minutes: s.soPhut,
        kind: s.loaiGia,
        pricePerHour: toNumber(s.donGiaMotGio),
        amount: toNumber(s.thanhTien),
    })),
    subtotal: toNumber(dto.tongTienGoc),
    customerId: dto.maKhachHang,
    customerName: dto.tenKhachHang,
    cardCode: dto.maThe,
    cardPercent: toNumber(dto.phanTramGiamThe),
    cardDiscount: toNumber(dto.tienGiamThe),
    promoCode: dto.maCodeKhuyenMai,
    promoDiscount: toNumber(dto.tienGiamKhuyenMai),
    discount: toNumber(dto.tienGiamGia),
    total: toNumber(dto.tongThanhToan),
});

// '24:00' không phải giờ hợp lệ với Backend: đơn kết thúc lúc nửa đêm gửi '23:59'
const toApiTime = (hhmm) => (hhmm === '24:00' ? '23:59' : hhmm);

// Dữ liệu gửi lên khi báo giá / tạo đơn
const toBookingRequest = ({ courtId, dateKey, startTime, endTime, phone, promoCode, payNow, method, note }) => ({
    maSan: courtId,
    ngayDat: dateKey,
    gioBatDau: toApiTime(startTime),
    gioKetThuc: toApiTime(endTime),
    soDienThoaiKhach: phone || null,
    maKhuyenMai: promoCode || null,
    thanhToanNgay: Boolean(payNow),
    phuongThucTT: payNow ? toPaymentValue(method) : null,
    ghiChu: note || null,
});

// Gửi kèm hình thức thanh toán khi muốn thu tiền
const paymentBody = (method) => ({ phuongThucTT: toPaymentValue(method) });

// ---------- Các API ----------
export const createStaffApi = (accountId) => {
    const base = `/${encodeURIComponent(accountId)}`;
    return {
        getProfile: async () => mapProfile(await call(staffApi.get(`${base}/profile`))),

        getCourts: async (facility) => (await call(staffApi.get(`${base}/courts`))).map((dto) => mapCourt(dto, facility)),

        setCourtStatus: (courtId, status) =>
            call(staffApi.put(`${base}/courts/${encodeURIComponent(courtId)}/status`, { trangThai: status })),

        getBookingsByDate: async (dateKey) =>
            (await call(staffApi.get(`${base}/bookings`, { params: { ngay: dateKey } }))).map(mapBooking),

        searchBookings: async (keyword) =>
            (await call(staffApi.get(`${base}/bookings/search`, { params: { tuKhoa: keyword } }))).map(mapBooking),

        quote: async (form) => mapQuote(await call(staffApi.post(`${base}/bookings/quote`, toBookingRequest(form)))),

        createBooking: async (form) => mapBooking(await call(staffApi.post(`${base}/bookings`, toBookingRequest(form)))),

        checkIn: async (bookingId, method) =>
            mapBooking(
                await call(
                    staffApi.put(`${base}/bookings/${encodeURIComponent(bookingId)}/check-in`, method ? paymentBody(method) : undefined)
                )
            ),

        collectPayment: async (bookingId, method) =>
            mapBooking(await call(staffApi.put(`${base}/bookings/${encodeURIComponent(bookingId)}/payment`, paymentBody(method)))),

        checkOut: async (bookingId, method) =>
            mapBooking(
                await call(
                    staffApi.put(`${base}/bookings/${encodeURIComponent(bookingId)}/check-out`, method ? paymentBody(method) : undefined)
                )
            ),

        cancelBooking: async (bookingId, reason) =>
            mapBooking(await call(staffApi.put(`${base}/bookings/${encodeURIComponent(bookingId)}/cancel`, { lyDo: reason }))),

        getNotifications: async () => (await call(staffApi.get(`${base}/notifications`))).map(mapNotification),

        markNotificationRead: (id) => call(staffApi.put(`${base}/notifications/${encodeURIComponent(id)}/read`)),

        markAllNotificationsRead: () => call(staffApi.put(`${base}/notifications/read-all`)),
    };
};
