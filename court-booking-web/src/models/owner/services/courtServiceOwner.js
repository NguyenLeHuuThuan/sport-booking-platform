// ===== Sân & Bảng giá của Chủ sân (DỮ LIỆU MẪU) =====

export const SPORT_LABEL = { bong_da: 'Bóng đá', pickleball: 'Pickleball', cau_long: 'Cầu lông' };

export const COURT_TYPES = [
    { key: 'san7', label: 'Bóng đá sân 7', sport: 'bong_da', defaultCapacity: 14 },
    { key: 'san5', label: 'Bóng đá sân 5', sport: 'bong_da', defaultCapacity: 10 },
    { key: 'caulong', label: 'Cầu lông', sport: 'cau_long', defaultCapacity: 4 },
    { key: 'pickleball', label: 'Pickleball', sport: 'pickleball', defaultCapacity: 4 },
];

export const COURT_TYPE_BY_KEY = Object.fromEntries(COURT_TYPES.map((t) => [t.key, t]));

export const AMENITIES = [
    'Đèn LED',
    'Mái che',
    'Phòng thay đồ',
    'Bãi gửi xe',
    'Căng tin',
    'Wifi miễn phí',
    'Camera an ninh',
    'Cho thuê dụng cụ',
];

export const COURT_STATUS = {
    hoat_dong: { label: 'Đang hoạt động', badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    tam_ngung: { label: 'Tạm ngưng', badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    cho_duyet: { label: 'Chờ Admin duyệt', badge: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
    tu_choi: { label: 'Bị từ chối', badge: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
};

// revenue: doanh thu tháng này (triệu đồng). Tổng các sân = 168.45tr, khớp trang Tổng quan:
// bóng đá 114.6 · pickleball 36.2 · cầu lông 17.65
export const createCourtSeeds = (now) => {
    const day = 86400000;
    return [
        { id: 'A1', name: 'Sân 7 - A1', type: 'san7', surface: 'Cỏ FIFA Star 2', capacity: 14, amenities: ['Đèn LED', 'Phòng thay đồ', 'Bãi gửi xe', 'Camera an ninh'], rating: 4.8, reviewCount: 46, occupancy: 86, revenue: 26.4, status: 'hoat_dong', description: 'Sân chính, mặt cỏ chuẩn FIFA, đèn LED 400W chống chói.' },
        { id: 'A2', name: 'Sân 7 - A2', type: 'san7', surface: 'Cỏ nhân tạo 50mm', capacity: 14, amenities: ['Đèn LED', 'Phòng thay đồ', 'Bãi gửi xe'], rating: 4.7, reviewCount: 39, occupancy: 81, revenue: 24.8, status: 'hoat_dong', description: 'Có khán đài nhỏ 40 chỗ, phù hợp giao hữu công ty.' },
        { id: 'A3', name: 'Sân 7 - A3', type: 'san7', surface: 'Cỏ nhân tạo 50mm', capacity: 14, amenities: ['Đèn LED', 'Bãi gửi xe'], rating: 4.3, reviewCount: 28, occupancy: 68, revenue: 19.6, status: 'hoat_dong', description: 'Sân ngoài trời, gần bãi gửi xe.' },
        { id: 'A4', name: 'Sân 7 - A4', type: 'san7', surface: 'Cỏ mới 2026', capacity: 14, amenities: ['Đèn LED', 'Camera an ninh'], rating: 4.5, reviewCount: 17, occupancy: 54, revenue: 14.2, status: 'hoat_dong', description: 'Vừa thay mặt cỏ mới, đang chạy khuyến mãi khung sáng.' },
        { id: 'B1', name: 'Sân 5 - B1', type: 'san5', surface: 'Cỏ nhân tạo 40mm', capacity: 10, amenities: ['Mái che', 'Đèn LED', 'Phòng thay đồ'], rating: 4.9, reviewCount: 52, occupancy: 88, revenue: 16.3, status: 'hoat_dong', description: 'Sân trong nhà có lưới chắn nóc, chơi được cả khi mưa.' },
        { id: 'B2', name: 'Sân 5 - B2', type: 'san5', surface: 'Cỏ nhân tạo 40mm', capacity: 10, amenities: ['Đèn LED', 'Bãi gửi xe'], rating: 4.6, reviewCount: 33, occupancy: 76, revenue: 13.3, status: 'hoat_dong', description: 'Sân ngoài trời, mặt sân chuẩn thi đấu phủi.' },
        { id: 'C1', name: 'Cầu lông C1', type: 'caulong', surface: 'Thảm Yonex', capacity: 4, amenities: ['Mái che', 'Cho thuê dụng cụ', 'Wifi miễn phí'], rating: 4.7, reviewCount: 24, occupancy: 72, revenue: 5.4, status: 'hoat_dong', description: 'Thảm Yonex Court Mats, trần cao 9m.' },
        { id: 'C2', name: 'Cầu lông C2', type: 'caulong', surface: 'Thảm Yonex', capacity: 4, amenities: ['Mái che', 'Cho thuê dụng cụ'], rating: 4.4, reviewCount: 21, occupancy: 69, revenue: 5.1, status: 'hoat_dong', description: 'Điều hòa trung tâm, phù hợp đánh đôi.' },
        { id: 'C3', name: 'Cầu lông C3', type: 'caulong', surface: 'Thảm PVC', capacity: 4, amenities: ['Mái che'], rating: 4.5, reviewCount: 15, occupancy: 63, revenue: 4.6, status: 'hoat_dong', description: 'Thảm PVC tiêu chuẩn, giá mềm.' },
        { id: 'C4', name: 'Cầu lông C4', type: 'caulong', surface: 'Thảm PVC', capacity: 4, amenities: ['Mái che'], rating: 4.2, reviewCount: 9, occupancy: 31, revenue: 2.55, status: 'tam_ngung', pauseNote: 'Đang thay thảm mới, mở lại cuối tuần', description: 'Đang nâng cấp thảm thi đấu.' },
        { id: 'D1', name: 'Pickleball D1', type: 'pickleball', surface: 'Acrylic 3 lớp', capacity: 4, amenities: ['Đèn LED', 'Cho thuê dụng cụ', 'Căng tin'], rating: 4.9, reviewCount: 31, occupancy: 84, revenue: 20.6, status: 'hoat_dong', description: 'Sân pickleball tiêu chuẩn quốc tế, ghế chờ có mái che.' },
        { id: 'D2', name: 'Pickleball D2', type: 'pickleball', surface: 'Acrylic 3 lớp', capacity: 4, amenities: ['Đèn LED', 'Cho thuê dụng cụ'], rating: 4.6, reviewCount: 18, occupancy: 71, revenue: 15.6, status: 'hoat_dong', description: 'Sân ngoài trời, thường dùng cho lớp học buổi sáng.' },
        { id: 'D3', name: 'Pickleball D3', type: 'pickleball', surface: 'Acrylic 3 lớp', capacity: 4, amenities: ['Đèn LED', 'Mái che'], rating: null, reviewCount: 0, occupancy: 0, revenue: 0, status: 'cho_duyet', submittedAt: now.getTime() - 2 * day, ticketId: 'YC-1042', description: 'Sân mới xây có mái che, chờ Admin duyệt hồ sơ.' },
    ];
};

// ---------- Bảng giá ----------
export const PRICE_BANDS = [
    { key: 'sang', label: 'Sáng', range: '06:00 – 10:30' },
    { key: 'trua', label: 'Trưa', range: '10:30 – 14:00' },
    { key: 'chieu', label: 'Chiều', range: '14:00 – 17:00' },
    { key: 'vang', label: 'Giờ vàng', range: '17:00 – 22:00', golden: true },
    { key: 'dem', label: 'Đêm', range: '22:00 – 24:00' },
];

export const DAY_TYPES = [
    { key: 'weekday', label: 'Ngày thường (T2 – T6)' },
    { key: 'weekend', label: 'Cuối tuần & ngày lễ' },
];

// Đơn vị: nghìn đồng / lượt 90 phút, theo thứ tự PRICE_BANDS
export const PRICE_SEEDS = {
    weekday: {
        san7: [350, 400, 450, 650, 400],
        san5: [250, 300, 300, 450, 280],
        caulong: [100, 120, 150, 180, 110],
        pickleball: [150, 180, 180, 250, 160],
    },
    weekend: {
        san7: [450, 500, 550, 750, 500],
        san5: [300, 350, 380, 520, 320],
        caulong: [130, 150, 180, 220, 140],
        pickleball: [180, 220, 220, 300, 200],
    },
};

export const OPENING_SEED = { open: '06:00', close: '24:00', slotMinutes: 90 };
