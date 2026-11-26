import React, { useState } from 'react';
import { Percent, Clock, ShieldAlert, Save } from 'lucide-react';

const SettingsPlatformRulesAdmin = () => {
    const [rules, setRules] = useState({
        commissionRate: 8,
        holdPaymentMinutes: 15,
        freeCancelHours: 6,
        maxUnpaidBookings: 2,
        autoApproveVerifiedOwner: false,
        maintenanceMode: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setRules((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : Number(value),
        }));
    };

    const handleSaveRules = (e) => {
        e.preventDefault();
        alert('Đã cập nhật cấu hình vận hành toàn sàn thành công!');
    };

    return (
        <form
            onSubmit={handleSaveRules}
            className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 max-w-4xl"
        >
            <div className="mb-6 pb-5 border-b border-gray-100">
                <h3 className="text-lg font-extrabold text-gray-900">
                    Quy định Đặt sân & Biểu phí Toàn sàn
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                    Các thông số này áp dụng tự động cho toàn bộ giao dịch đặt lịch và đối soát ví Chủ sân
                </p>
            </div>

            {/* Grid các thông số số học */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-7">
                {/* Tỷ lệ hoa hồng */}
                <div className="bg-[#F4F7FB] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-gray-800">
                            Phí hoa hồng mặc định trên mỗi đơn (%)
                        </label>
                        <Percent className="w-4 h-4 text-[#146C43]" />
                    </div>
                    <input
                        type="number"
                        name="commissionRate"
                        min={0}
                        max={50}
                        value={rules.commissionRate}
                        onChange={handleChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-[#146C43] focus:outline-none focus:border-[#146C43]"
                    />
                    <p className="text-[11px] text-gray-500 mt-1.5">
                        Khấu trừ tự động khi đơn đặt sân chuyển sang trạng thái hoàn thành.
                    </p>
                </div>

                {/* Thời gian giữ chỗ thanh toán */}
                <div className="bg-[#F4F7FB] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-gray-800">
                            Thời gian giữ chỗ chờ thanh toán (Phút)
                        </label>
                        <Clock className="w-4 h-4 text-[#146C43]" />
                    </div>
                    <input
                        type="number"
                        name="holdPaymentMinutes"
                        min={5}
                        max={60}
                        value={rules.holdPaymentMinutes}
                        onChange={handleChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-gray-900 focus:outline-none focus:border-[#146C43]"
                    />
                    <p className="text-[11px] text-gray-500 mt-1.5">
                        Tự động nhả slot sân trống nếu khách chưa thanh toán sau thời gian này.
                    </p>
                </div>

                {/* Thời hạn hủy/đổi giờ miễn phí */}
                <div className="bg-[#F4F7FB] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-gray-800">
                            Hủy / Đổi lịch miễn phí trước giờ chơi (Giờ)
                        </label>
                        <Clock className="w-4 h-4 text-[#146C43]" />
                    </div>
                    <input
                        type="number"
                        name="freeCancelHours"
                        min={1}
                        max={48}
                        value={rules.freeCancelHours}
                        onChange={handleChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-gray-900 focus:outline-none focus:border-[#146C43]"
                    />
                    <p className="text-[11px] text-gray-500 mt-1.5">
                        Hoàn 100% tiền cọc vào ví SportsSlot nếu khách hủy trước mốc giờ quy định.
                    </p>
                </div>

                {/* Giới hạn boom sân */}
                <div className="bg-[#F4F7FB] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-bold text-gray-800">
                            Ngưỡng cảnh báo khóa tài khoản khi hủy sát giờ
                        </label>
                        <ShieldAlert className="w-4 h-4 text-red-500" />
                    </div>
                    <input
                        type="number"
                        name="maxUnpaidBookings"
                        min={1}
                        max={10}
                        value={rules.maxUnpaidBookings}
                        onChange={handleChange}
                        className="w-full bg-white border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-extrabold text-red-600 focus:outline-none focus:border-[#146C43]"
                    />
                    <p className="text-[11px] text-gray-500 mt-1.5">
                        Tạm khóa quyền đặt sân 5 ngày nếu vi phạm quá số lần cho phép trong tháng.
                    </p>
                </div>
            </div>

            {/* Các công tắc điều khiển hệ thống */}
            <div className="space-y-4 pt-4 border-t border-gray-100 mb-6">
                <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-gray-900">
                            Tự động duyệt sân mở rộng của Chủ sân đã xác minh
                        </p>
                        <p className="text-xs text-gray-500">
                            Chủ sân đã có tích xanh uy tín không cần đợi Admin duyệt thủ công khi thêm sân con mới.
                        </p>
                    </div>
                    <input
                        type="checkbox"
                        name="autoApproveVerifiedOwner"
                        checked={rules.autoApproveVerifiedOwner}
                        onChange={handleChange}
                        className="w-5 h-5 accent-[#146C43] rounded cursor-pointer"
                    />
                </label>

                <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                        <p className="text-xs sm:text-sm font-bold text-red-600">
                            Chế độ bảo trì hệ thống (Maintenance Mode)
                        </p>
                        <p className="text-xs text-gray-500">
                            Tạm ngưng tiếp nhận đơn đặt sân mới từ phía khách hàng để nâng cấp máy chủ.
                        </p>
                    </div>
                    <input
                        type="checkbox"
                        name="maintenanceMode"
                        checked={rules.maintenanceMode}
                        onChange={handleChange}
                        className="w-5 h-5 accent-red-600 rounded cursor-pointer"
                    />
                </label>
            </div>

            <div className="flex justify-end">
                <button
                    type="submit"
                    className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-6 py-3 rounded-xl flex items-center gap-2 transition shadow-xs"
                >
                    <Save className="w-4 h-4" />
                    <span>Lưu cấu hình hệ thống</span>
                </button>
            </div>
        </form>
    );
};

export default SettingsPlatformRulesAdmin;