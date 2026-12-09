import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import ScheduleToolbarStaff from '../components/ScheduleToolbarStaff';
import CourtFilterStaff from '../components/CourtFilterStaff';
import ScheduleGridStaff from '../components/ScheduleGridStaff';
import SlotDetailModalStaff from '../components/SlotDetailModalStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import {
    BOOKING_STATUS,
    TIME_SLOTS,
    addDays,
    formatSlotLabel,
    fromDateKey,
    getCurrentSlotIndex,
    isSameDay,
    resolveCell,
    toDateKey,
} from '../services/scheduleServiceStaff';

const AUTO_REFRESH_SECONDS = 30;

const SchedulePageStaff = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { courts, bookings, blocks, connection, loadBookings, loadCourts, cancelBooking, finishBooking, setCourtMaintenance, pushToast } =
        useStaffData();
    const now = useNow(1000);
    // Có thể mở từ trang khác kèm ngày + mã đơn cần tô sáng (ví dụ sau khi tạo đơn)
    const [date, setDate] = useState(() => (location.state?.dateKey ? fromDateKey(location.state.dateKey) : new Date()));
    const [courtType, setCourtType] = useState('all');
    const [search, setSearch] = useState(() => location.state?.highlight ?? '');
    const [countdown, setCountdown] = useState(AUTO_REFRESH_SECONDS);
    const [refreshing, setRefreshing] = useState(false);
    const [selected, setSelected] = useState(null); // { courtId, slotIndex, dateKey }

    const dateKey = toDateKey(date);

    const remainingRef = useRef(AUTO_REFRESH_SECONDS); // Số giây còn lại trước lần tự tải lại

    const resetCountdown = () => {
        remainingRef.current = AUTO_REFRESH_SECONDS;
        setCountdown(AUTO_REFRESH_SECONDS);
    };

    // Tải lại đơn của ngày đang xem và trạng thái sân từ máy chủ
    const reload = useCallback(async () => {
        remainingRef.current = AUTO_REFRESH_SECONDS;
        setCountdown(AUTO_REFRESH_SECONDS);
        setRefreshing(true);
        try {
            await Promise.all([loadBookings(dateKey), loadCourts()]);
        } catch (error) {
            pushToast(error.message, 'error');
        } finally {
            setRefreshing(false);
        }
    }, [dateKey, loadBookings, loadCourts, pushToast]);

    // Bộ đếm luôn gọi bản reload mới nhất (theo ngày đang xem)
    const reloadRef = useRef(reload);
    useEffect(() => {
        reloadRef.current = reload;
    }, [reload]);

    // Mở trang hoặc đổi ngày: tải lịch của ngày đó
    useEffect(() => {
        loadBookings(dateKey).catch((error) => pushToast(error.message, 'error'));
    }, [dateKey, loadBookings, pushToast]);

    // Đếm ngược, hết giờ thì tự tải lại
    useEffect(() => {
        const timer = setInterval(() => {
            remainingRef.current -= 1;
            if (remainingRef.current <= 0) {
                reloadRef.current();
                return;
            }
            setCountdown(remainingRef.current);
        }, 1000);
        return () => clearInterval(timer);
    }, []);
    const currentSlotIndex = isSameDay(date, now) ? getCurrentSlotIndex(now) : -1;

    const counts = courts.reduce((acc, c) => ({ ...acc, [c.type]: (acc[c.type] ?? 0) + 1 }), { all: courts.length });
    const visibleCourts = courtType === 'all' ? courts : courts.filter((c) => c.type === courtType);

    // Thống kê cuối bảng (theo các sân đang hiển thị)
    const visibleIds = new Set(visibleCourts.map((c) => c.id));
    const dayBookings = bookings.filter(
        (b) => b.dateKey === dateKey && b.status !== BOOKING_STATUS.DA_HUY && visibleIds.has(b.courtId)
    );
    const bookedCells = dayBookings.reduce((sum, b) => sum + b.slotIndexes.length, 0);
    const summary = {
        fillRate: visibleCourts.length ? Math.round((bookedCells / (visibleCourts.length * TIME_SLOTS.length)) * 100) : 0,
        inUse: dayBookings.filter((b) => b.status === BOOKING_STATUS.DANG_SU_DUNG).length,
        revenue: dayBookings.reduce((sum, b) => sum + b.total, 0),
    };

    // Ô đang mở chi tiết luôn được tính lại từ dữ liệu mới nhất
    const selectedCourt = selected ? courts.find((c) => c.id === selected.courtId) : null;
    const selection = selectedCourt
        ? {
            court: selectedCourt,
            slotIndex: selected.slotIndex,
            dateKey: selected.dateKey,
            cell: resolveCell(selectedCourt, selected.slotIndex, selected.dateKey, bookings, blocks, now),
        }
        : null;

    const changeDate = (next) => {
        setDate(next);
        resetCountdown();
    };

    // Thao tác trong hộp chi tiết ô; các thao tác gọi API thì báo kết quả bằng toast
    const handleAction = async (action) => {
        if (!selection) return;
        const { court, slotIndex, cell } = selection;
        setSelected(null);

        try {
            switch (action) {
                case 'create':
                    navigate(STAFF_PATHS.createBooking, { state: { courtId: court.id, dateKey: selection.dateKey, slotIndex } });
                    break;
                case 'checkin':
                    navigate(STAFF_PATHS.checkin, { state: { bookingId: cell.booking.id } });
                    break;
                case 'cancel':
                    await cancelBooking(cell.booking, 'Hủy tại quầy');
                    pushToast(`Đã hủy đơn ${cell.booking.code}`, 'info');
                    break;
                case 'finish':
                    await finishBooking(cell.booking);
                    pushToast(`${court.name} đã trả sân`);
                    break;
                case 'release':
                    await setCourtMaintenance(court.id, false);
                    pushToast(`Đã mở lại ${court.name} (${formatSlotLabel(TIME_SLOTS[slotIndex])} và các khung khác)`);
                    break;
                default:
                    break;
            }
        } catch (error) {
            pushToast(error.message, 'error');
        }
    };

    return (
        <div className="space-y-4">
            <ScheduleToolbarStaff
                date={date}
                onPrevDay={() => changeDate(addDays(date, -1))}
                onNextDay={() => changeDate(addDays(date, 1))}
                onToday={() => changeDate(new Date())}
                search={search}
                onSearchChange={setSearch}
                countdown={countdown}
                refreshing={refreshing}
                onRefresh={reload}
                onQuickCreate={() => navigate(STAFF_PATHS.createBooking, { state: { dateKey } })}
            />

            <CourtFilterStaff activeType={courtType} onChange={setCourtType} counts={counts} />

            <ScheduleGridStaff
                courts={visibleCourts}
                dateKey={dateKey}
                bookings={bookings}
                blocks={blocks}
                now={now}
                currentSlotIndex={currentSlotIndex}
                search={search}
                summary={summary}
                loading={connection.status === 'loading' && courts.length === 0}
                onSlotClick={(court, slotIndex) => setSelected({ courtId: court.id, slotIndex, dateKey })}
            />

            <SlotDetailModalStaff
                key={selected ? `${selected.courtId}-${selected.slotIndex}` : 'none'}
                selection={selection}
                now={now}
                onClose={() => setSelected(null)}
                onAction={handleAction}
            />
        </div>
    );
};

export default SchedulePageStaff;
