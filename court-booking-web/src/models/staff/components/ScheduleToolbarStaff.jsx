import { ChevronLeft, ChevronRight, CalendarDays, Search, RefreshCcwDot, RotateCw, CirclePlus } from 'lucide-react';
import { formatScheduleDate } from '../services/scheduleServiceStaff';

const ScheduleToolbarStaff = ({
    date,
    onPrevDay,
    onNextDay,
    onToday,
    search,
    onSearchChange,
    countdown,
    refreshing,
    onRefresh,
    onQuickCreate,
}) => {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-4 space-y-4">
            <div className="flex flex-wrap items-center gap-4">
                {/* Chọn ngày */}
                <div className="flex items-center bg-[#EEF2F7] rounded-lg">
                    <button onClick={onPrevDay} className="p-3 text-gray-700 hover:text-[#146C43]" title="Ngày trước">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-1.5 px-2 min-w-[176px] justify-center">
                        <CalendarDays className="w-4 h-4 text-[#146C43]" />
                        <span className="text-[17px] font-medium text-gray-900">{formatScheduleDate(date)}</span>
                    </div>
                    <button onClick={onNextDay} className="p-3 text-gray-700 hover:text-[#146C43]" title="Ngày sau">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>

                <button
                    onClick={onToday}
                    className="px-4 py-2.5 rounded-lg bg-[#DDE7F3] text-sm font-semibold text-gray-800 hover:bg-[#cfdcec] transition"
                >
                    Hôm nay
                </button>

                {/* Tìm kiếm */}
                <div className="relative w-72 max-w-full">
                    <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Tìm theo Mã Booking, SĐT, Tên..."
                        className="w-full bg-[#EEF2F7] rounded-lg pl-10 pr-3 py-2.5 text-sm text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition"
                    />
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
                <span className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg bg-[#EEF2F7] text-xs font-semibold text-gray-700">
                    <RefreshCcwDot className="w-3.5 h-3.5 text-[#146C43]" />
                    Tự động cập nhật: {countdown}s
                </span>
                <button
                    onClick={onRefresh}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#DDE7F3] text-xs font-semibold text-gray-800 hover:bg-[#cfdcec] transition"
                >
                    <RotateCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                    Làm mới
                </button>
                <button
                    onClick={onQuickCreate}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#146C43] text-xs font-semibold text-white hover:bg-[#0f5735] shadow-sm transition"
                >
                    <CirclePlus className="w-4 h-4" />
                    Tạo đơn nhanh (+)
                </button>
            </div>
        </section>
    );
};

export default ScheduleToolbarStaff;
