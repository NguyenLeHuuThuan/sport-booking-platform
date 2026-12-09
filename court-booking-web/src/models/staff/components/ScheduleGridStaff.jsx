import { SlidersHorizontal } from 'lucide-react';
import SlotCellStaff from './SlotCellStaff';
import {
    SLOT_STATUS,
    TIME_SLOTS,
    bookingMatches,
    formatPrice,
    formatSlotLabel,
    matchesKeyword,
    resolveCell,
} from '../services/scheduleServiceStaff';

// Chấm màu cạnh tên sân = tình trạng sân ngay lúc này
const LIVE_DOT = {
    [SLOT_STATUS.DANG_SU_DUNG]: { cls: 'bg-[#146C43]', title: 'Đang có khách sử dụng' },
    [SLOT_STATUS.BAO_TRI]: { cls: 'bg-red-600', title: 'Đang bảo trì' },
    [SLOT_STATUS.KHOA]: { cls: 'bg-red-600', title: 'Đang khóa' },
};
const IDLE_DOT = { cls: 'bg-gray-400', title: 'Sân đang trống' };

const cellMatches = (cell, keyword) => {
    if (!keyword) return false;
    if (cell.booking) return bookingMatches(cell.booking, keyword);
    if (cell.block) return matchesKeyword([cell.block.customer, cell.block.phone], keyword);
    return false;
};

const ScheduleGridStaff = ({ courts, dateKey, bookings, blocks, now, currentSlotIndex, search, summary, loading = false, onSlotClick }) => {
    const keyword = search.trim();

    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
                <table className="border-separate border-spacing-1.5 min-w-max">
                    <thead>
                        <tr>
                            <th className="sticky left-0 z-10 bg-[#EEF2F7] w-56 px-3 py-2 text-left rounded-md">
                                <div className="flex items-center justify-between text-[12px] font-semibold text-gray-700 uppercase">
                                    Tên sân
                                    <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                                </div>
                            </th>
                            {TIME_SLOTS.map((slot, i) => {
                                const isCurrent = i === currentSlotIndex;
                                return (
                                    <th
                                        key={slot.id}
                                        className={`w-[88px] px-1 py-2 rounded-md text-[11.5px] font-semibold leading-tight whitespace-nowrap ${isCurrent ? 'bg-[#146C43] text-white' : 'bg-[#EEF2F7] text-gray-800'
                                            }`}
                                    >
                                        {formatSlotLabel(slot)}
                                        {isCurrent && <div className="font-semibold">(Hiện tại)</div>}
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>

                    <tbody>
                        {courts.map((court) => {
                            const cells = TIME_SLOTS.map((_, i) => resolveCell(court, i, dateKey, bookings, blocks, now));
                            const live = currentSlotIndex >= 0 ? (LIVE_DOT[cells[currentSlotIndex].status] ?? IDLE_DOT) : IDLE_DOT;
                            return (
                                <tr key={court.id}>
                                    <td className="sticky left-0 z-10 bg-white px-3 align-middle">
                                        <div className="flex items-center gap-1.5">
                                            <span title={live.title} className={`w-2 h-2 rounded-full shrink-0 ${live.cls}`} />
                                            <span className="text-[16px] font-medium text-gray-900 whitespace-nowrap">{court.name}</span>
                                        </div>
                                        <p className="text-xs text-gray-600 mt-0.5 whitespace-nowrap">{court.description}</p>
                                    </td>

                                    {cells.map((cell, i) => {
                                        const matched = cellMatches(cell, keyword);
                                        return (
                                            <td key={TIME_SLOTS[i].id} className="w-[88px] h-[68px] p-0 align-top">
                                                <SlotCellStaff
                                                    cell={cell}
                                                    now={now}
                                                    isCurrent={i === currentSlotIndex}
                                                    matched={matched}
                                                    dimmed={Boolean(keyword) && !matched}
                                                    onClick={() => onSlotClick(court, i)}
                                                />
                                            </td>
                                        );
                                    })}
                                </tr>
                            );
                        })}

                        {courts.length === 0 && (
                            <tr>
                                <td colSpan={TIME_SLOTS.length + 1} className="py-10 text-center text-sm text-gray-500">
                                    {loading ? 'Đang tải danh sách sân...' : 'Không có sân nào thuộc loại này.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="bg-[#F3F6FA] px-4 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-700">Tổng số sân:</span>
                    <span className="text-base font-semibold text-gray-900">{courts.length} Sân</span>
                </div>
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-xs text-gray-600">
                    <span className="flex items-center gap-2">
                        Lấp đầy
                        <span className="w-24 h-1.5 rounded-full bg-gray-200 overflow-hidden">
                            <span className="block h-full bg-[#146C43] rounded-full" style={{ width: `${summary.fillRate}%` }} />
                        </span>
                        <b className="text-gray-900">{summary.fillRate}%</b>
                    </span>
                    <span>
                        Đang sử dụng: <b className="text-gray-900">{summary.inUse} sân</b>
                    </span>
                    <span>
                        Doanh thu dự kiến: <b className="text-gray-900">{formatPrice(summary.revenue)}</b>
                    </span>
                </div>
            </div>
        </section>
    );
};

export default ScheduleGridStaff;
