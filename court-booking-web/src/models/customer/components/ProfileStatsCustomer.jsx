import { useState } from 'react';
import { TrendingUp, Calendar, Trophy, BellRing, Check } from 'lucide-react';

const ProfileStatsCustomer = () => {
    const [notifications, setNotifications] = useState({
        smsBooking: true,
        matchInvite: true,
    });

    const toggleNotification = (key) => {
        setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <div className="space-y-6">
            {/* Khối 1: Thống Kê Hoạt Động Thể Thao */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-2.5 mb-1">
                    <TrendingUp className="w-5 h-5 text-[#146C43]" />
                    <h2 className="text-lg font-bold text-gray-900">
                        Thống Kê Hoạt Động Thể Thao
                    </h2>
                </div>
                <p className="text-xs text-gray-500 mb-5">
                    Dữ liệu thi đấu tích lũy qua hệ thống SportHub
                </p>

                {/* 2 Thẻ chỉ số */}
                <div className="grid grid-cols-2 lg:grid-cols-1 gap-4">
                    {/* Card Trận đã đấu */}
                    <div className="bg-[#EEF2F6] rounded-2xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Trận đã đấu
                            </span>
                            <Calendar className="w-4 h-4 text-[#146C43]" />
                        </div>
                        <p className="text-3xl font-extrabold text-[#146C43]">24</p>
                    </div>

                    {/* Card Giải phong trào */}
                    <div className="bg-[#EEF2F6] rounded-2xl p-4 relative">
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                Giải phong trào
                            </span>
                            <Trophy className="w-4 h-4 text-[#146C43]" />
                        </div>
                        <p className="text-3xl font-extrabold text-[#146C43] mb-1">03</p>
                        <p className="text-[11px] text-gray-500 font-medium">
                            1 Cúp Bạc, 1 Hạng Ba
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
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition ${notifications.smsBooking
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
                            className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 transition ${notifications.matchInvite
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