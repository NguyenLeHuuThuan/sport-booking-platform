import { useState, useEffect } from 'react';
import { TrendingUp, Calendar, Trophy, Wallet, BellRing, Check } from 'lucide-react';

/**
 * Khối thống kê hoạt động thể thao (lấy dữ liệu thật từ DB) và cài đặt thông báo
 */
const ProfileStatsCustomer = ({ stats, maKH }) => {
    // Tạo key lưu cài đặt thông báo riêng theo mã khách hàng đang đăng nhập
    const storageKey = maKH ? `sporthub_notif_settings_${maKH}` : 'sporthub_notif_settings_guest';

    // Lưu cấu hình thông báo vào localStorage để giữ lại khi tải lại trang
    const [notifications, setNotifications] = useState(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? JSON.parse(saved) : { smsBooking: true, matchInvite: true };
        } catch {
            return { smsBooking: true, matchInvite: true };
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(storageKey, JSON.stringify(notifications));
        } catch {
            // Bỏ qua nếu trình duyệt chặn localStorage
        }
    }, [notifications, storageKey]);

    // Bật/tắt từng tùy chọn thông báo
    const toggleNotification = (key) => {
        setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // Format tiền VNĐ từ BigDecimal backend trả về
    const formattedTotalSpent = new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(stats?.totalSpent || 0);

    return (
        <div className="space-y-6">
            {/* Khối 1: Thống Kê Hoạt Động Thể Thao */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-2.5 mb-1">
                    <TrendingUp className="w-5 h-5 text-[#146C43]" />
                    <h2 className="text-lg font-bold text-gray-900">
                        Thống Kê Hoạt Động
                    </h2>
                </div>
                <p className="text-xs text-gray-500 mb-5">
                    Dữ liệu đặt sân & thẻ hội viên trên hệ thống SportHub
                </p>

                {/* Các thẻ chỉ số từ CSDL */}
                <div className="grid grid-cols-1 gap-4">
                    {/* Card Đơn đặt sân & Trận đã tham gia */}
                    <div className="bg-[#EEF2F6] rounded-2xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Lịch đặt sân hợp lệ
                            </span>
                            <Calendar className="w-4 h-4 text-[#146C43]" />
                        </div>
                        <p className="text-3xl font-extrabold text-[#146C43]">
                            {String(stats?.totalBookings ?? 0).padStart(2, '0')}
                        </p>
                        <p className="text-[11px] text-gray-500 font-medium mt-1">
                            Đã hoàn thành / ghép trận: {stats?.completedMatches ?? 0} trận
                        </p>
                    </div>

                    {/* Card Thẻ thành viên & Điểm tích lũy */}
                    <div className="bg-[#EEF2F6] rounded-2xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Điểm tích lũy thẻ VIP
                            </span>
                            <Trophy className="w-4 h-4 text-[#146C43]" />
                        </div>
                        <p className="text-3xl font-extrabold text-[#146C43] mb-1">
                            {stats?.loyaltyPoints ?? 0}
                        </p>
                        <p className="text-[11px] text-gray-500 font-medium">
                            {stats?.discountPercent > 0
                                ? `Ưu đãi giảm ${stats.discountPercent}% (${stats.membershipTier})`
                                : 'Chưa kích hoạt gói thẻ hội viên'}
                        </p>
                    </div>

                    {/* Card Tổng chi tiêu tích lũy */}
                    <div className="bg-[#EEF2F6] rounded-2xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Tổng chi tiêu tích lũy
                            </span>
                            <Wallet className="w-4 h-4 text-[#146C43]" />
                        </div>
                        <p className="text-2xl font-extrabold text-[#146C43]">
                            {formattedTotalSpent}
                        </p>
                    </div>
                </div>
            </div>

            {/* Khối 2: Cài Đặt Thông Báo */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-2.5 mb-1">
                    <BellRing className="w-5 h-5 text-[#146C43]" />
                    <h2 className="text-lg font-bold text-gray-900">
                        Cài Đặt Thông Báo
                    </h2>
                </div>
                <p className="text-xs text-gray-500 mb-5">
                    Cấu hình các kênh thông báo tự động theo nhu cầu
                </p>

                <div className="space-y-4">
                    {/* Mục 1 */}
                    <div
                        onClick={() => toggleNotification('smsBooking')}
                        className="flex items-start justify-between gap-3 cursor-pointer group"
                    >
                        <div>
                            <p className="text-xs font-bold text-gray-900 group-hover:text-[#146C43] transition">
                                Nhận thông báo lịch đặt qua SMS
                            </p>
                            <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                                Nhận tin nhắn nhắc giờ ra sân trước 2 tiếng và mã QR vào cửa.
                            </p>
                        </div>
                        <button
                            type="button"
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition ${
                                notifications.smsBooking
                                    ? 'bg-[#146C43] text-white'
                                    : 'border border-gray-300 bg-white'
                            }`}
                        >
                            {notifications.smsBooking && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                    </div>

                    <div className="border-t border-gray-100"></div>

                    {/* Mục 2 */}
                    <div
                        onClick={() => toggleNotification('matchInvite')}
                        className="flex items-start justify-between gap-3 cursor-pointer group"
                    >
                        <div>
                            <p className="text-xs font-bold text-gray-900 group-hover:text-[#146C43] transition">
                                Thông báo đối thủ nhận kèo giao hữu
                            </p>
                            <p className="text-[11px] text-gray-500 leading-relaxed mt-0.5">
                                Cập nhật ngay khi có CLB khác đồng ý ghép cặp thi đấu.
                            </p>
                        </div>
                        <button
                            type="button"
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition ${
                                notifications.matchInvite
                                    ? 'bg-[#146C43] text-white'
                                    : 'border border-gray-300 bg-white'
                            }`}
                        >
                            {notifications.matchInvite && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileStatsCustomer;
