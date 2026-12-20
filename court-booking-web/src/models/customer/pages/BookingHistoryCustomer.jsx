import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, CalendarX2, X, CheckCircle2, AlertCircle, CreditCard } from 'lucide-react';
import BookingCardCustomer from '../components/BookingCardCustomer';
import BookingDetailCustomer from '../components/BookingDetailCustomer';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';
import {
    getCustomerBookings,
    payCustomerBooking,
    cancelCustomerBooking,
} from '../services/bookingService';

const PAYMENT_OPTIONS = [
    'Thanh toán qua ngân hàng',
    'Ví điện tử ZaloPay',
    'Ví điện tử MoMo',
    'Ví điện tử VNPay',
];

const FILTER_TABS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'pending', label: 'Chờ thanh toán' },
    { key: 'confirmed', label: 'Đã xác nhận / Đã thanh toán' },
    { key: 'completed', label: 'Đã hoàn thành' },
    { key: 'cancelled', label: 'Đã hủy' },
];

const BookingHistoryCustomer = () => {
    const navigate = useNavigate();
    // Kiểm tra trạng thái đăng nhập của khách hàng
    const currentUser = authService.getCurrentUser();
    const maKH = currentUser?.maKhachHang || '';

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);

    const [activeTab, setActiveTab] = useState('all');
    // Mặc định là null: khi mới load chỉ hiển thị danh sách từ trên đổ xuống
    const [selectedBooking, setSelectedBooking] = useState(null);

    const [payModalBooking, setPayModalBooking] = useState(null);
    const [payMethod, setPayMethod] = useState(PAYMENT_OPTIONS[0]);
    const [cancelModalBooking, setCancelModalBooking] = useState(null);
    const [actionSubmitting, setActionSubmitting] = useState(false);

    // Load dữ liệu thật từ Backend theo maKH
    useEffect(() => {
        if (!maKH) return;

        let isMounted = true;

        const fetchBookings = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await getCustomerBookings(maKH);
                if (isMounted) {
                    setBookings(Array.isArray(data) ? data : []);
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
    }, [maKH]);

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

    const handleRebook = (booking) => {
        if (booking?.maSan) {
            navigate(`/customer/booking/${encodeURIComponent(booking.maSan)}`);
        } else {
            navigate('/customer/booking');
        }
    };

    const handleContactOwner = (booking) => {
        if (booking?.maTaiKhoanChuSan) {
            const nameParam = booking.facilityName
                ? `&partnerName=${encodeURIComponent(booking.facilityName)}`
                : '';
            navigate(`/customer/messages?partnerId=${encodeURIComponent(booking.maTaiKhoanChuSan)}${nameParam}`);
        } else {
            navigate('/customer/messages');
        }
    };

    const updateBookingInState = (updated) => {
        setBookings((prev) => prev.map((b) => (b.id === updated.id ? updated : b)));
        setSelectedBooking((prev) => (prev?.id === updated.id ? updated : prev));
    };

    const handleConfirmPay = async () => {
        if (!payModalBooking || !maKH) return;
        try {
            setActionSubmitting(true);
            const updated = await payCustomerBooking(payModalBooking.id, maKH, payMethod);
            updateBookingInState(updated);
            setNotice({ type: 'success', text: `Thanh toán thành công đơn ${updated.code}!` });
            setPayModalBooking(null);
        } catch (err) {
            setNotice({ type: 'error', text: err.message || 'Thanh toán thất bại.' });
            setPayModalBooking(null);
        } finally {
            setActionSubmitting(false);
        }
    };

    const handleConfirmCancel = async () => {
        if (!cancelModalBooking || !maKH) return;
        try {
            setActionSubmitting(true);
            const updated = await cancelCustomerBooking(cancelModalBooking.id, maKH);
            updateBookingInState(updated);
            setNotice({ type: 'success', text: `Đã hủy đơn đặt sân ${updated.code}.` });
            setCancelModalBooking(null);
        } catch (err) {
            setNotice({ type: 'error', text: err.message || 'Hủy đơn thất bại.' });
            setCancelModalBooking(null);
        } finally {
            setActionSubmitting(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Tiêu đề trang */}
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight mb-5">
                Lịch Đặt Của Bạn
            </h1>

            {notice && (
                <div
                    className={`mb-5 rounded-2xl p-4 border flex items-center justify-between gap-3 text-sm font-medium ${
                        notice.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                >
                    <div className="flex items-center gap-2">
                        {notice.type === 'success' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                        ) : (
                            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <span>{notice.text}</span>
                    </div>
                    <button type="button" onClick={() => setNotice(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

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
                                onPay={(b) => setPayModalBooking(b)}
                                onRebook={handleRebook}
                            />
                        ))}
                    </div>

                    <div className="lg:col-span-7">
                        <BookingDetailCustomer
                            booking={selectedBooking}
                            onClose={() => setSelectedBooking(null)}
                            onContactOwner={handleContactOwner}
                            onCancelOrReschedule={(b) => setCancelModalBooking(b)}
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
                            onPay={(b) => setPayModalBooking(b)}
                            onRebook={handleRebook}
                        />
                    ))}
                </div>
            )}

            {/* Modal Thanh toán đơn chờ thanh toán */}
            {payModalBooking && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-[#146C43]">
                                    Thanh toán đơn đặt sân
                                </p>
                                <h3 className="text-lg font-extrabold text-gray-900 mt-0.5">
                                    {payModalBooking.code}
                                </h3>
                            </div>
                            <button type="button" disabled={actionSubmitting} onClick={() => setPayModalBooking(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="bg-[#F8FAFC] rounded-2xl p-4 text-sm space-y-1.5">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Sân</span>
                                <span className="font-semibold text-gray-900">{payModalBooking.courtName}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Thời gian</span>
                                <span className="font-semibold text-gray-900">{payModalBooking.timeSlot} ({payModalBooking.dateText})</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-200">
                                <span className="font-semibold text-gray-700">Tổng thanh toán</span>
                                <span className="text-lg font-extrabold text-[#146C43]">{payModalBooking.totalPrice}</span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-600 uppercase mb-2">
                                Chọn phương thức thanh toán
                            </label>
                            <div className="space-y-2">
                                {PAYMENT_OPTIONS.map((opt) => (
                                    <label
                                        key={opt}
                                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-sm cursor-pointer transition ${
                                            payMethod === opt ? 'border-[#146C43] bg-[#E8F5E9]/40 font-semibold' : 'border-gray-200 hover:bg-gray-50'
                                        }`}
                                    >
                                        <input
                                            type="radio"
                                            name="payMethod"
                                            checked={payMethod === opt}
                                            onChange={() => setPayMethod(opt)}
                                            className="accent-[#146C43]"
                                        />
                                        <span>{opt}</span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-end gap-2.5 pt-2">
                            <button type="button" disabled={actionSubmitting} onClick={() => setPayModalBooking(null)} className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold cursor-pointer">
                                Đóng
                            </button>
                            <button type="button" disabled={actionSubmitting} onClick={handleConfirmPay} className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold cursor-pointer disabled:opacity-60">
                                <CreditCard className="w-4 h-4" />
                                <span>{actionSubmitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Hủy hoặc Đổi giờ đặt sân */}
            {cancelModalBooking && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[11px] font-bold uppercase tracking-wider text-rose-600">
                                    Hủy hoặc đổi giờ đặt sân
                                </p>
                                <h3 className="text-lg font-extrabold text-gray-900 mt-0.5">
                                    {cancelModalBooking.code}
                                </h3>
                            </div>
                            <button type="button" disabled={actionSubmitting} onClick={() => setCancelModalBooking(null)} className="text-gray-400 hover:text-gray-600 cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <p className="text-sm text-gray-600 leading-relaxed">
                            Bạn muốn đặt lại khung giờ khác cho <strong>{cancelModalBooking.courtName}</strong> hay hủy đơn đặt sân này?
                        </p>

                        <div className="flex flex-col sm:flex-row justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                disabled={actionSubmitting}
                                onClick={() => {
                                    const b = cancelModalBooking;
                                    setCancelModalBooking(null);
                                    handleRebook(b);
                                }}
                                className="px-4 py-2.5 rounded-xl bg-[#EEF2F6] hover:bg-gray-200 text-gray-800 text-sm font-semibold cursor-pointer"
                            >
                                Đổi giờ (Đặt lại sân)
                            </button>
                            <button
                                type="button"
                                disabled={actionSubmitting}
                                onClick={handleConfirmCancel}
                                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
                            >
                                {actionSubmitting ? 'Đang hủy...' : 'Xác nhận hủy đơn'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingHistoryCustomer;