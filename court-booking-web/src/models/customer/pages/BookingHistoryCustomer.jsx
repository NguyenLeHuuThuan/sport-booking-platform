import { useState } from 'react';
import BookingCardCustomer from '../components/BookingCardCustomer';
import BookingDetailCustomer from '../components/BookingDetailCustomer';

const MOCK_BOOKINGS = [
    {
        id: 1,
        code: '#SHB-20231025-089',
        status: 'confirmed',
        statusText: 'Đã thanh toán (MoMo)',
        sportIcon: '⚽',
        sportCategory: 'BÓNG ĐÁ 7 NGƯỜI',
        courtName: 'Sân số 2 - SVĐ A-Sport',
        facilityName: 'Sân Vận Động & Bóng Đá Mini A-Sport',
        subCourtInfo: 'Sân số 2 • Cỏ nhân tạo 7 người',
        standardBadge: 'Sân đạt chuẩn FIFA Pro',
        timeSlot: '18:30 - 20:00',
        dateText: 'Hôm nay, 25/10/2023',
        fullDate: 'Thứ Tư, 25/10/2023',
        durationNote: 'Tổng thời lượng: 90 phút (1 ca hoàn chỉnh)',
        address: '28 Lê Đức Thọ, Mỹ Đình, Nam Từ Liêm, HN',
        distanceNote: 'Cách vị trí hiện tại của bạn ~2.4 km (khoảng 8 phút đi xe)',
        basePrice: '750.000đ',
        discount: '-25.000đ',
        totalPrice: '775.000đ',
        paymentMethod: 'Thanh toán qua Ví MoMo • GD: #MOM-899120934',
        paidAt: '14:20 • 23/10/2023',
        image: 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 2,
        code: '#SHB-20231028-112',
        status: 'pending',
        statusText: 'Chờ thanh toán (Giữ 12:45)',
        sportIcon: '🏸',
        sportCategory: 'CẦU LÔNG TRONG NHÀ',
        courtName: 'Sân cầu lông số 4 - Dương Gia Club',
        facilityName: 'Cụm Sân Cầu Lông Dương Gia',
        subCourtInfo: 'Sân số 4 • Thảm PVC tiêu chuẩn BWF',
        standardBadge: 'Sân thi đấu trong nhà',
        timeSlot: '19:00 - 21:00',
        dateText: 'Thứ Bảy, 28/10/2023',
        fullDate: 'Thứ Bảy, 28/10/2023',
        durationNote: 'Tổng thời lượng: 120 phút (2 giờ)',
        address: 'Số 12 Chùa Bộc, Đống Đa, Hà Nội',
        distanceNote: 'Cách vị trí hiện tại của bạn ~1.5 km',
        basePrice: '240.000đ',
        discount: '0đ',
        totalPrice: '240.000đ',
        paymentMethod: 'Đang chờ thanh toán chuyển khoản / Ví điện tử',
        paidAt: 'Chưa thanh toán',
        image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 3,
        code: '#SHB-20231030-045',
        status: 'confirmed',
        statusText: 'Đã thanh toán (MB Bank)',
        sportIcon: '🎾',
        sportCategory: 'PICKLEBALL TIÊU CHUẨN',
        courtName: 'Sân Pickleball số 1 - Green Club',
        facilityName: 'Tổ Hợp Pickleball & Tennis Green Club',
        subCourtInfo: 'Sân số 1 • Mặt sân Acrylic ngoài trời',
        standardBadge: 'Sân chuẩn giải đấu',
        timeSlot: '07:00 - 09:00',
        dateText: 'Thứ Hai, 30/10/2023',
        fullDate: 'Thứ Hai, 30/10/2023',
        durationNote: 'Tổng thời lượng: 120 phút (2 giờ)',
        address: 'Khu Đô Thị Ciputra, Tây Hồ, Hà Nội',
        distanceNote: 'Cách vị trí hiện tại của bạn ~4.1 km',
        basePrice: '300.000đ',
        discount: '0đ',
        totalPrice: '300.000đ',
        paymentMethod: 'Chuyển khoản ngân hàng MB Bank • GD: #MB-7721902',
        paidAt: '09:15 • 24/10/2023',
        image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80',
    },
    {
        id: 4,
        code: '#SHB-20231015-019',
        status: 'completed',
        statusText: 'Đã hoàn thành',
        sportIcon: '⚽',
        sportCategory: 'BÓNG ĐÁ MINI SÂN 5',
        courtName: 'Sân bóng đá số 1 - Thống Nhất Arena',
        facilityName: 'Trung Tâm Thể Thao Thống Nhất Arena',
        subCourtInfo: 'Sân số 1 • Cỏ nhân tạo 5 người',
        standardBadge: 'Đã kiểm định chất lượng',
        timeSlot: '17:30 - 19:00',
        dateText: '15/10/2023 (10 ngày trước)',
        fullDate: 'Chủ Nhật, 15/10/2023',
        durationNote: 'Tổng thời lượng: 90 phút',
        address: '30 Nguyễn Du, Hai Bà Trưng, Hà Nội',
        distanceNote: 'Cách vị trí hiện tại của bạn ~3.0 km',
        basePrice: '450.000đ',
        discount: '-25.000đ',
        totalPrice: '425.000đ',
        paymentMethod: 'Thanh toán qua Ví MoMo • GD: #MOM-55120981',
        paidAt: '10:05 • 14/10/2023',
        image: 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=800&q=80',
    },
];

const FILTER_TABS = [
    { key: 'all', label: 'Tất cả', count: 5 },
    { key: 'pending', label: 'Chờ thanh toán', count: 1 },
    { key: 'confirmed', label: 'Đã xác nhận / Đã thanh toán', count: 3 },
    { key: 'completed', label: 'Đã hoàn thành', count: 8 },
    { key: 'cancelled', label: 'Đã hủy', count: 1 },
];

const BookingHistoryCustomer = () => {
    const [activeTab, setActiveTab] = useState('all');
    const [selectedBooking, setSelectedBooking] = useState(MOCK_BOOKINGS[0]);

    // Lọc danh sách theo Tab đang chọn
    const filteredBookings =
        activeTab === 'all'
            ? MOCK_BOOKINGS
            : MOCK_BOOKINGS.filter((item) => item.status === activeTab);

    return (
        <div className="max-w-7xl mx-auto">
            {/* Tiêu đề trang */}
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-5">
                Lịch Đặt Của Bạn
            </h1>

            {/* Thanh Tabs lọc trạng thái */}
            <div className="flex flex-wrap items-center gap-2.5 mb-7">
                {FILTER_TABS.map((tab) => {
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition-all ${isActive
                                    ? 'bg-[#146C43] text-white shadow-xs'
                                    : 'bg-[#EEF2F6] text-gray-600 hover:bg-gray-200/70'
                                }`}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${isActive
                                        ? 'bg-white/20 text-white'
                                        : tab.key === 'cancelled'
                                            ? 'bg-red-100 text-red-600'
                                            : tab.key === 'confirmed'
                                                ? 'bg-green-100 text-[#146C43]'
                                                : 'bg-indigo-100 text-indigo-600'
                                    }`}
                            >
                                {tab.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Bố cục chính 2 cột: Trái (Danh sách thẻ) - Phải (Chi tiết đơn + QR) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Cột trái: Chiếm 5/12 phần */}
                <div className="lg:col-span-5 space-y-4">
                    {filteredBookings.length > 0 ? (
                        filteredBookings.map((booking) => (
                            <BookingCardCustomer
                                key={booking.id}
                                booking={booking}
                                isSelected={selectedBooking?.id === booking.id}
                                onSelect={setSelectedBooking}
                            />
                        ))
                    ) : (
                        <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-sm text-gray-500">
                            Không có đơn đặt sân nào ở trạng thái này.
                        </div>
                    )}
                </div>

                {/* Cột phải: Chiếm 7/12 phần */}
                <div className="lg:col-span-7">
                    <BookingDetailCustomer booking={selectedBooking} />
                </div>
            </div>
        </div>
    );
};

export default BookingHistoryCustomer;