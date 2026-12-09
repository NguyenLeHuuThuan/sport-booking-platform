import { Wrench, Timer, Ban, CheckCheck } from 'lucide-react';
import { SLOT_STATUS, formatCountdown, formatPrice, getPaymentLabel } from '../services/scheduleServiceStaff';

const BASE = 'w-full h-full rounded-md px-2 py-2 text-left text-[11px] leading-[14px] flex flex-col transition';

// Dòng tiêu đề "#SHB-xxx • Tên khách"
const BookingTitle = ({ booking, className = '' }) => (
    <p className={`font-semibold line-clamp-2 ${className}`}>
        {booking.code} • {booking.customer}
    </p>
);

const SlotCellStaff = ({ cell, isCurrent, matched, dimmed, now, onClick }) => {
    const { status, booking, block } = cell;
    const ring = matched ? 'ring-2 ring-amber-400 ring-offset-1' : '';
    const fade = dimmed ? 'opacity-30' : '';
    const common = `${BASE} ${ring} ${fade}`;

    switch (status) {
        case SLOT_STATUS.TRONG:
            return (
                <button type="button" onClick={onClick} className={`${common} justify-between bg-[#EEF2F7] hover:bg-[#E2EAF3] text-gray-600`}>
                    <span className="font-medium">Trống</span>
                    <span className="text-[12px] text-gray-800">{formatPrice(cell.price)}</span>
                </button>
            );

        case SLOT_STATUS.DA_QUA:
            return (
                <div title="Khung giờ đã qua" className={`${common} justify-between bg-[#F6F8FA] text-gray-400`}>
                    <span>Đã qua</span>
                    <span className="text-[12px]">{formatPrice(cell.price)}</span>
                </div>
            );

        case SLOT_STATUS.NGOAI_GIO:
            return (
                <div title="Ngoài giờ mở cửa của cơ sở" className={`${common} justify-center bg-[#F6F8FA] text-gray-400`}>
                    <span>Ngoài giờ</span>
                </div>
            );

        case SLOT_STATUS.DAT_TRUOC:
            return (
                <button type="button" onClick={onClick} className={`${common} bg-[#E3EAF4] hover:bg-[#D6E0EE] text-gray-600`}>
                    <BookingTitle booking={booking} className="text-gray-700" />
                    <span className="line-clamp-2">{getPaymentLabel(booking)}</span>
                </button>
            );

        case SLOT_STATUS.DANG_SU_DUNG:
            return (
                <button
                    type="button"
                    onClick={onClick}
                    className={`${common} text-white ${isCurrent ? 'bg-[#146C43] hover:bg-[#0f5735]' : 'bg-[#2E9D69] hover:bg-[#278a5b]'}`}
                >
                    <BookingTitle booking={booking} />
                    <span className="line-clamp-2 text-white/90">{booking.activity || 'Đang sử dụng'}</span>
                </button>
            );

        case SLOT_STATUS.HOAN_THANH:
            return (
                <button type="button" onClick={onClick} className={`${common} bg-[#F1F4F8] hover:bg-[#E8EDF3] text-gray-400`}>
                    <BookingTitle booking={booking} className="text-gray-500" />
                    <span className="flex items-center gap-0.5 whitespace-nowrap">
                        <CheckCheck className="w-3 h-3 shrink-0" /> Hoàn thành
                    </span>
                </button>
            );

        case SLOT_STATUS.GIU_TAM:
            return (
                <button type="button" onClick={onClick} className={`${common} bg-[#EEF2F7] hover:bg-[#E2EAF3] text-gray-600`}>
                    <span className="flex items-start gap-1 font-semibold text-gray-800">
                        <Timer className="w-3 h-3 mt-px shrink-0" /> Giữ tạm {formatCountdown(block.expiresAt - now.getTime())}
                    </span>
                    <span className="line-clamp-2">
                        {block.channel} ({block.phone.slice(0, 4)}...)
                    </span>
                </button>
            );

        case SLOT_STATUS.BAO_TRI:
            return (
                <button type="button" onClick={onClick} className={`${common} bg-[#FDECEC] hover:bg-[#FBDCDC] text-red-600`}>
                    <span className="flex items-start gap-1 font-semibold text-red-700">
                        <Wrench className="w-3 h-3 mt-px shrink-0" /> Bảo dưỡng
                    </span>
                    <span className="line-clamp-2">{block.note}</span>
                </button>
            );

        case SLOT_STATUS.KHOA:
            return (
                <button type="button" onClick={onClick} className={`${common} bg-[#FDECEC] hover:bg-[#FBDCDC] text-red-600`}>
                    <span className="flex items-start gap-1 font-semibold text-red-700">
                        <Ban className="w-3 h-3 mt-px shrink-0" /> Khóa nội bộ
                    </span>
                    <span className="line-clamp-2">{block.note}</span>
                </button>
            );

        default:
            return null;
    }
};

export default SlotCellStaff;
