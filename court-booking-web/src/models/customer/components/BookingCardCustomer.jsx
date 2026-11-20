import { Clock, MapPin, Calendar, CreditCard, Star, CheckCircle2 } from 'lucide-react';

const BookingCardCustomer = ({ booking, isSelected, onSelect }) => {
    // Hàm render badge trạng thái góc trên bên phải
    const renderStatusBadge = () => {
        switch (booking.status) {
            case 'confirmed':
                return (
                    <span className="bg-[#E8F5E9] text-[#146C43] text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
                        {booking.statusText}
                    </span>
                );
            case 'pending':
                return (
                    <span className="bg-indigo-50 text-indigo-600 text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                        {booking.statusText}
                    </span>
                );
            case 'completed':
                return (
                    <span className="bg-slate-100 text-slate-600 text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-slate-500" />
                        {booking.statusText}
                    </span>
                );
            default:
                return (
                    <span className="bg-red-50 text-red-600 text-[11px] font-semibold px-2.5 py-1 rounded-full">
                        {booking.statusText}
                    </span>
                );
        }
    };

    return (
        <div
            onClick={() => onSelect(booking)}
            className={`rounded-2xl p-5 cursor-pointer transition-all duration-200 border relative overflow-hidden ${isSelected
                    ? 'bg-gradient-to-r from-[#E8F5E9]/80 via-[#F2FBF5] to-white border-[#146C43]/40 shadow-sm'
                    : 'bg-white border-gray-100 hover:border-gray-200 hover:shadow-xs'
                }`}
        >
            {/* Thanh indicator màu xanh đậm bên cạnh trái khi card đang được chọn */}
            {isSelected && (
                <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#146C43]"></div>
            )}

            {/* Hàng 1: Icon môn thể thao + Tên sân + Badge trạng thái */}
            <div className="flex items-start justify-between gap-3 mb-3.5">
                <div className="flex items-start gap-3">
                    <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm ${isSelected
                                ? 'bg-[#146C43] text-white'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                    >
                        {booking.sportIcon}
                    </div>
                    <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#146C43]">
                            {booking.sportCategory}
                        </p>
                        <h3 className="text-base font-bold text-gray-900 leading-snug">
                            {booking.courtName}
                        </h3>
                    </div>
                </div>
                <div className="shrink-0">{renderStatusBadge()}</div>
            </div>

            {/* Hàng 2: Thời gian & Địa chỉ */}
            <div className="space-y-1.5 text-xs text-gray-600 mb-4">
                <div className="flex items-center gap-2">
                    {booking.status === 'completed' ? (
                        <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    ) : (
                        <Clock className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                    )}
                    <span className="font-semibold text-gray-800">{booking.timeSlot}</span>
                    <span className="text-gray-400">•</span>
                    <span>{booking.dateText}</span>
                </div>
                <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                    <span className="truncate">{booking.address}</span>
                </div>
            </div>

            {/* Hàng 3: Khối Giá tiền hoặc Đánh giá (tùy theo trạng thái) */}
            {booking.status === 'completed' ? (
                <div className="bg-slate-50 rounded-xl px-4 py-2.5 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-gray-600">
                        <span>Đánh giá trận đấu:</span>
                        <div className="flex items-center text-amber-400">
                            {[...Array(5)].map((_, idx) => (
                                <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                            ))}
                        </div>
                    </div>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            alert(`Đặt lại: ${booking.courtName}`);
                        }}
                        className="text-xs font-semibold text-gray-700 bg-white border border-gray-200 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition"
                    >
                        Đặt lại sân này
                    </button>
                </div>
            ) : (
                <div
                    className={`rounded-xl px-4 py-3 flex items-center justify-between ${isSelected ? 'bg-white/90 border border-[#146C43]/10' : 'bg-slate-50/80'
                        }`}
                >
                    <div>
                        <p className="text-[11px] text-gray-500">
                            {booking.status === 'pending' ? 'Tổng tiền cần trả' : 'Tổng chi phí'}
                        </p>
                        <p
                            className={`text-lg font-extrabold ${isSelected ? 'text-[#146C43]' : 'text-gray-900'
                                }`}
                        >
                            {booking.totalPrice}
                        </p>
                    </div>

                    {booking.status === 'pending' && (
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                alert(`Chuyển sang thanh toán đơn ${booking.code}`);
                            }}
                            className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-xs"
                        >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Thanh toán ngay</span>
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default BookingCardCustomer;