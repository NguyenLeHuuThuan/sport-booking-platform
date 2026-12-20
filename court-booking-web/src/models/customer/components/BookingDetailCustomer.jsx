import { useState } from 'react';
import {
    Copy,
    Check,
    CheckCircle2,
    MapPin,
    Navigation,
    Calendar,
    UserCheck,
    Phone,
    Share2,
    MessageCircle,
    CalendarClock,
    Receipt,
    QrCode,
    X,
} from 'lucide-react';

const BookingDetailCustomer = ({ booking, onClose, onContactOwner, onCancelOrReschedule }) => {
    const [copied, setCopied] = useState(false);
    const [shared, setShared] = useState(false);

    if (!booking) return null;

    const handleCopyCode = () => {
        if (!booking.code) return;
        navigator.clipboard.writeText(booking.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleOpenMaps = () => {
        const query = [booking.facilityName, booking.address].filter(Boolean).join(', ');
        if (!query) return;
        window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`, '_blank', 'noopener,noreferrer');
    };

    const handleShareBooking = async () => {
        const shareText = `Lịch đặt sân SportHub (${booking.code})\nSân: ${booking.courtName} - ${booking.facilityName}\nThời gian: ${booking.timeSlot} (${booking.dateText})\nĐịa chỉ: ${booking.address}`;
        try {
            if (navigator.share) {
                await navigator.share({ title: `Lịch đặt sân ${booking.code}`, text: shareText });
            } else {
                await navigator.clipboard.writeText(shareText);
            }
            setShared(true);
            setTimeout(() => setShared(false), 2500);
        } catch {
            // Người dùng hủy chia sẻ hoặc trình duyệt chặn clipboard
        }
    };

    const canModify = booking.status === 'pending' || booking.status === 'confirmed';

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sticky top-24">
            {/* 1. Header Mã đơn đặt + Trạng thái + Nút đóng */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-gray-100">
                <div>
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                            Mã đơn đặt
                        </span>
                        <span className="bg-[#E8F5E9] text-[#146C43] text-[10px] font-bold px-2 py-0.5 rounded-md">
                            {booking.codeBadge || 'HỢP LỆ'}
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#146C43] tracking-tight break-all">
                            {booking.code}
                        </h2>
                        <button
                            type="button"
                            onClick={handleCopyCode}
                            title="Sao chép mã đơn"
                            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition shrink-0"
                        >
                            {copied ? (
                                <Check className="w-4 h-4 text-[#146C43]" />
                            ) : (
                                <Copy className="w-4 h-4" />
                            )}
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    {booking.readyBadge && (
                        <div className="bg-[#146C43] text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-2 shadow-xs">
                            <CheckCircle2 className="w-4 h-4 text-green-300" />
                            <span>{booking.readyBadge}</span>
                        </div>
                    )}

                    {onClose && (
                        <button
                            type="button"
                            onClick={onClose}
                            title="Đóng khung chi tiết"
                            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition"
                        >
                            <X className="w-5 h-5" />
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Khung QR Code & Ảnh sân */}
            <div className="bg-[#EEF3FA] rounded-2xl p-4 my-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="sm:col-span-5 bg-white rounded-xl p-4 flex flex-col items-center text-center shadow-2xs">
                    <div className="w-28 h-28 bg-slate-50 border-2 border-[#146C43]/20 rounded-xl flex items-center justify-center mb-2.5 text-[#146C43]">
                        <QrCode className="w-20 h-20 stroke-[1.75]" />
                    </div>
                    <p className="text-[10px] font-extrabold text-[#146C43] uppercase leading-tight mb-1">
                        Mã vào cửa quét tự động
                    </p>
                    <p className="text-[10px] text-gray-400 leading-tight">
                        Đưa mã này cho nhân viên lễ tân hoặc máy quét tại sân
                    </p>
                </div>

                <div className="sm:col-span-7 flex flex-col justify-between">
                    <div className="relative h-28 rounded-xl overflow-hidden mb-3 bg-slate-200">
                        {booking.image && (
                            <img
                                src={booking.image}
                                alt={booking.facilityName || booking.courtName}
                                className="w-full h-full object-cover"
                            />
                        )}
                        {booking.standardBadge && (
                            <span className="absolute bottom-2 left-2 bg-black/70 backdrop-blur-xs text-white text-[10px] font-medium px-2.5 py-1 rounded-md flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-green-400" />
                                {booking.standardBadge}
                            </span>
                        )}
                    </div>
                    <h3 className="text-base font-bold text-gray-900 leading-snug">
                        {booking.facilityName || booking.courtName}
                    </h3>
                    {booking.subCourtInfo && (
                        <p className="text-xs font-semibold text-[#146C43] mt-0.5">
                            {booking.subCourtInfo}
                        </p>
                    )}
                </div>
            </div>

            {/* 3. Địa chỉ sân */}
            <div className="bg-[#F8FAFC] rounded-2xl p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Địa chỉ sân
                        </p>
                        <p className="text-sm font-bold text-gray-900">{booking.address}</p>
                        {booking.distanceNote && (
                            <p className="text-xs text-gray-500 mt-0.5">{booking.distanceNote}</p>
                        )}
                    </div>
                </div>
                <button
                    type="button"
                    onClick={handleOpenMaps}
                    className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200 text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shrink-0 transition self-start sm:self-center cursor-pointer"
                >
                    <Navigation className="w-3.5 h-3.5 text-[#146C43]" />
                    <span>Mở Google Maps</span>
                </button>
            </div>

            {/* 4. Thời gian thi đấu & Người đặt sân */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                <div className="bg-[#F8FAFC] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Thời gian thi đấu
                        </span>
                        <Calendar className="w-4 h-4 text-[#146C43]" />
                    </div>
                    <p className="text-lg font-extrabold text-gray-900">{booking.timeSlot}</p>
                    {booking.fullDate && (
                        <p className="text-xs font-semibold text-[#146C43] mt-0.5">
                            {booking.fullDate}
                        </p>
                    )}
                    {booking.durationNote && (
                        <p className="text-[11px] text-gray-500 mt-1">{booking.durationNote}</p>
                    )}
                </div>

                <div className="bg-[#F8FAFC] rounded-2xl p-4">
                    <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                            Người đặt sân
                        </span>
                        <UserCheck className="w-4 h-4 text-[#146C43]" />
                    </div>
                    <p className="text-base font-bold text-gray-900">
                        {booking.customerName || '—'}
                    </p>
                    {booking.customerPhone && (
                        <p className="text-xs font-semibold text-[#146C43] flex items-center gap-1 mt-0.5">
                            <Phone className="w-3 h-3" />
                            <span>{booking.customerPhone}</span>
                        </p>
                    )}
                    {booking.customerMeta && (
                        <p className="text-[11px] text-gray-500 mt-1">
                            {booking.customerMeta}
                        </p>
                    )}
                </div>
            </div>

            {/* 5. Chi tiết thanh toán */}
            <div className="bg-[#F8FAFC] rounded-2xl p-4 mb-5">
                <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                        Chi tiết thanh toán
                    </span>
                    <span className="text-xs font-semibold text-[#146C43] flex items-center gap-1">
                        <Receipt className="w-3.5 h-3.5" />
                        <span>{booking.paymentStatusText || 'Thanh toán'}</span>
                    </span>
                </div>

                <div className="space-y-1.5 text-xs pb-3 border-b border-gray-200/70">
                    {booking.basePrice !== undefined && (
                        <div className="flex justify-between text-gray-600">
                            <span>Đơn giá sân:</span>
                            <span className="font-semibold text-gray-800">{booking.basePrice}</span>
                        </div>
                    )}
                    {booking.discount !== undefined && (
                        <div className="flex justify-between text-[#146C43]">
                            <span>Giảm giá / Voucher:</span>
                            <span className="font-semibold">{booking.discount}</span>
                        </div>
                    )}
                </div>

                <div className="pt-3 flex items-end justify-between">
                    <div>
                        <p className="text-sm font-bold text-gray-900">Tổng thanh toán:</p>
                        {booking.paymentMethod && (
                            <p className="text-[11px] text-gray-500 mt-0.5">
                                {booking.paymentMethod}
                            </p>
                        )}
                    </div>
                    <div className="text-right">
                        <p className="text-2xl font-extrabold text-[#146C43] leading-none">
                            {booking.totalPrice}
                        </p>
                        {booking.paidAt && (
                            <p className="text-[10px] text-gray-400 mt-1">{booking.paidAt}</p>
                        )}
                    </div>
                </div>
            </div>

            {/* 6. Các nút hành động */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                <button
                    type="button"
                    onClick={handleShareBooking}
                    className="sm:col-span-5 bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-xs cursor-pointer"
                >
                    {shared ? <Check className="w-4 h-4 shrink-0" /> : <Share2 className="w-4 h-4 shrink-0" />}
                    <span>{shared ? 'Đã sao chép lịch đấu!' : 'Chia sẻ lịch với đồng đội'}</span>
                </button>
                <button
                    type="button"
                    onClick={() => onContactOwner?.(booking)}
                    className="sm:col-span-4 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                    <MessageCircle className="w-4 h-4 shrink-0" />
                    <span>Liên hệ chủ sân</span>
                </button>
                <button
                    type="button"
                    disabled={!canModify}
                    onClick={() => onCancelOrReschedule?.(booking)}
                    className="sm:col-span-3 bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-xs font-semibold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <CalendarClock className="w-4 h-4 shrink-0" />
                    <span>Hủy / Đổi giờ</span>
                </button>
            </div>
        </div>
    );
};

export default BookingDetailCustomer;