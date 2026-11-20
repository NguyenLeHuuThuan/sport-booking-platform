import React from 'react';
import {
    X,
    Clock,
    Info,
    Phone,
    MapPin,
    Ban,
    CheckCircle2,
} from 'lucide-react';

const ApprovalDetailDrawerAdmin = ({
    facility,
    onClose,
    onApprove,
    onReject,
}) => {
    // Chỉ hiển thị khi người dùng đã click chọn 1 item trong bảng
    if (!facility) return null;

    return (
        <aside className="bg-white rounded-3xl border border-gray-200/80 shadow-lg p-6 sticky top-24 flex flex-col justify-between animate-fadeIn">
            <div>
                {/* 1. Header Mã hồ sơ + Badge trạng thái + Nút Đóng (X) */}
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-[#146C43] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                            {facility.code}
                        </span>
                        <span className="bg-[#EEF2F6] text-gray-600 text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                            {facility.reviewStageText}
                        </span>
                    </div>

                    <button
                        onClick={onClose}
                        title="Đóng chi tiết"
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition shrink-0"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tên cụm sân & Thời gian nộp */}
                <h2 className="text-xl font-extrabold text-gray-900 tracking-tight mb-1">
                    {facility.name}
                </h2>
                <p className="text-xs text-gray-500 flex items-center gap-1.5 pb-5 border-b border-gray-100">
                    <Clock className="w-3.5 h-3.5 text-gray-400" />
                    <span>Đã nộp vào {facility.submittedFullDate}</span>
                </p>

                {/* 2. Tiêu đề nhóm Thông tin chung cơ sở */}
                <div className="flex items-center gap-2 mt-5 mb-3">
                    <Info className="w-4 h-4 text-[#146C43]" />
                    <h3 className="text-sm font-bold text-gray-900">
                        Thông tin chung cơ sở
                    </h3>
                </div>

                {/* 3. Khối nền xám chứa chi tiết chủ sở hữu, địa chỉ, bộ môn, giá */}
                <div className="bg-[#F2F6FA] rounded-2xl p-4 space-y-4">
                    {/* Chủ cơ sở & SĐT */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                                Chủ cơ sở
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-gray-900">
                                {facility.ownerName}
                            </p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                                Số điện thoại liên hệ
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#146C43] flex items-center gap-1.5">
                                <span>{facility.ownerPhone}</span>
                                <Phone className="w-3.5 h-3.5" />
                            </p>
                        </div>
                    </div>

                    {/* Địa chỉ hoạt động */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            Địa chỉ hoạt động
                        </p>
                        <p className="text-xs font-medium text-gray-700 leading-relaxed flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                            <span>{facility.fullAddress}</span>
                        </p>
                    </div>

                    {/* Loại hình thể thao đăng ký */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                            Loại hình thể thao đăng ký
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {facility.registeredSports.map((sport, idx) => (
                                <span
                                    key={idx}
                                    className="bg-[#E3EBF3] text-gray-800 text-[11px] font-semibold px-3 py-1 rounded-lg flex items-center gap-1.5"
                                >
                                    <span>{sport.icon}</span>
                                    <span>{sport.label}</span>
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Thẻ trắng: Khung giá niêm yết & Giờ hoạt động */}
                    <div className="bg-white rounded-xl p-3.5 border border-gray-200/60 flex items-center justify-between gap-2">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                                Khung giá niêm yết
                            </p>
                            <p className="text-sm sm:text-base font-extrabold text-[#146C43]">
                                {facility.priceRange}{' '}
                                <span className="text-xs font-normal text-gray-400">/ giờ</span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                                Giờ hoạt động
                            </p>
                            <p className="text-xs font-bold text-gray-800">
                                {facility.openHours}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Hai nút hành động dưới cùng */}
            <div className="grid grid-cols-12 gap-3 pt-6 mt-6 border-t border-gray-100">
                <button
                    type="button"
                    onClick={() => onReject(facility)}
                    className="col-span-5 bg-[#FADBD8] hover:bg-[#f5c6c2] text-[#C0392B] text-xs font-bold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition text-center leading-tight"
                >
                    <Ban className="w-4 h-4 shrink-0" />
                    <span>Từ chối & Yêu cầu sửa</span>
                </button>

                <button
                    type="button"
                    onClick={() => onApprove(facility)}
                    className="col-span-7 bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-xs leading-tight"
                >
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Phê duyệt & Phát hành sân</span>
                </button>
            </div>
        </aside>
    );
};

export default ApprovalDetailDrawerAdmin;