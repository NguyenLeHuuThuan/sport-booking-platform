import React, { useState, useEffect } from 'react';
import { Loader2, CalendarX2 } from 'lucide-react';
import BookingCardCustomer from '../components/BookingCardCustomer';
import BookingDetailCustomer from '../components/BookingDetailCustomer';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';

const FILTER_TABS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'pending', label: 'Chờ thanh toán' },
    { key: 'confirmed', label: 'Đã xác nhận / Đã thanh toán' },
    { key: 'completed', label: 'Đã hoàn thành' },
    { key: 'cancelled', label: 'Đã hủy' },
];

const BookingHistoryCustomer = () => {
    // Kiểm tra trạng thái đăng nhập của khách hàng
    const currentUser = authService.getCurrentUser();

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [activeTab, setActiveTab] = useState('all');
    // Mặc định là null: khi mới load chỉ hiển thị danh sách từ trên đổ xuống
    const [selectedBooking, setSelectedBooking] = useState(null);

    // Load dữ liệu từ Backend khi đổi tab hoặc vào trang
    useEffect(() => {
        if (!currentUser) return;

        let isMounted = true;

        const fetchBookings = async () => {
            setLoading(true);
            setError(null);
            try {
                // TODO: Thay thế đoạn này bằng lời gọi API thực tế tới Backend Java
                // const params = activeTab !== 'all' ? `?status=${activeTab}` : '';
                // const response = await fetch(`/api/customer/bookings${params}`);
                // if (!response.ok) throw new Error('Không thể tải danh sách lịch đặt');
                // const data = await response.json();
                // if (isMounted) setBookings(Array.isArray(data) ? data : data.items || []);

                if (isMounted) {
                    setBookings([]);
                }
            } catch (err) {
                if (isMounted) {
                    setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu');
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchBookings();

        return () => {
            isMounted = false;
        };
    }, [activeTab, currentUser]);

    // Nếu chưa đăng nhập thì hiển thị thông báo "Bạn chưa có tài khoản"
    if (!currentUser) {
        return <RequireLoginNoticeCustomer />;
    }

    // Tính số lượng từng tab dựa trên dữ liệu thực tế nhận từ Backend
    const getTabCount = (key) => {
        if (key === 'all') return bookings.length;
        return bookings.filter((item) => item.status === key).length;
    };

    // Lọc danh sách hiển thị theo tab
    const displayedBookings =
        activeTab === 'all'
            ? bookings
            : bookings.filter((item) => item.status === activeTab);

    // Click chọn item: nếu bấm lại item đang mở thì ẩn khung bên phải
    const handleSelectBooking = (booking) => {
        setSelectedBooking((prev) => (prev?.id === booking.id ? null : booking));
    };

    const handleTabChange = (tabKey) => {
        setActiveTab(tabKey);
        setSelectedBooking(null);
    };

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
                    const count = getTabCount(tab.key);
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => handleTabChange(tab.key)}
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
                                {count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Trạng thái tải dữ liệu / Lỗi / Rỗng / Danh sách */}
            {loading ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-12 flex flex-col items-center justify-center text-gray-500 gap-3">
                    <Loader2 className="w-7 h-7 animate-spin text-[#146C43]" />
                    <p className="text-sm font-medium">Đang tải danh sách lịch đặt...</p>
                </div>
            ) : error ? (
                <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center text-sm text-red-600 font-medium">
                    {error}
                </div>
            ) : displayedBookings.length === 0 ? (
                <div className="bg-white rounded-3xl border border-gray-100 p-12 flex flex-col items-center justify-center text-center">
                    <CalendarX2 className="w-11 h-11 text-gray-300 mb-3" />
                    <p className="text-sm font-bold text-gray-800">Chưa có lịch đặt nào</p>
                    <p className="text-xs text-gray-500 mt-1">
                        Dữ liệu lịch đặt của bạn sẽ hiển thị tại đây khi được tải từ hệ thống.
                    </p>
                </div>
            ) : selectedBooking ? (
                /* Khi đã chọn 1 đơn: chia 2 cột để hiển thị chi tiết bên phải */
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-5 space-y-4">
                        {displayedBookings.map((booking) => (
                            <BookingCardCustomer
                                key={booking.id}
                                booking={booking}
                                isSelected={selectedBooking.id === booking.id}
                                onSelect={handleSelectBooking}
                            />
                        ))}
                    </div>

                    <div className="lg:col-span-7">
                        <BookingDetailCustomer
                            booking={selectedBooking}
                            onClose={() => setSelectedBooking(null)}
                        />
                    </div>
                </div>
            ) : (
                /* Khi mới load / chưa chọn đơn: chỉ hiển thị danh sách dọc từ trên xuống */
                <div className="space-y-4">
                    {displayedBookings.map((booking) => (
                        <BookingCardCustomer
                            key={booking.id}
                            booking={booking}
                            isSelected={false}
                            onSelect={handleSelectBooking}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default BookingHistoryCustomer;