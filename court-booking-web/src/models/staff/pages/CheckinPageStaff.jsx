import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ScanLine, CalendarClock, Activity, Hourglass, Wallet, SearchX } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import StatCardStaff from '../components/StatCardStaff';
import BookingStatusBadgeStaff from '../components/BookingStatusBadgeStaff';
import CheckinDetailPanelStaff from '../components/CheckinDetailPanelStaff';
import { BTN, CARD, chipClass } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import {
    BOOKING_STATUS,
    HINT_TONE,
    bookingMatches,
    displayTime,
    formatPrice,
    formatScheduleDate,
    formatShortDate,
    getBookingEnd,
    getBookingStart,
    getPaymentLabel,
    getRemaining,
    getTimingHint,
    maskPhone,
    toDateKey,
} from '../services/scheduleServiceStaff';

const RELOAD_INTERVAL_MS = 30000;
const SEARCH_DELAY_MS = 400;

const FILTERS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'upcoming', label: 'Sắp đến giờ' },
    { key: 'waiting', label: 'Chờ nhận sân' },
    { key: 'playing', label: 'Đang sử dụng' },
    { key: 'debt', label: 'Còn thiếu tiền' },
    { key: 'done', label: 'Đã xong / Hủy' },
];

const matchFilter = (booking, key, now) => {
    switch (key) {
        case 'upcoming':
            return (
                booking.status === BOOKING_STATUS.CHO_NHAN_SAN &&
                getBookingEnd(booking) > now &&
                (getBookingStart(booking) - now) / 60000 <= 60
            );
        case 'waiting':
            return booking.status === BOOKING_STATUS.CHO_NHAN_SAN;
        case 'playing':
            return booking.status === BOOKING_STATUS.DANG_SU_DUNG;
        case 'debt':
            return booking.status !== BOOKING_STATUS.DA_HUY && getRemaining(booking) > 0;
        case 'done':
            return booking.status === BOOKING_STATUS.HOAN_THANH || booking.status === BOOKING_STATUS.DA_HUY;
        default:
            return true;
    }
};

const BookingRow = ({ booking, courtName, active, now, showDate, onSelect }) => {
    const hint = getTimingHint(booking, now);

    return (
        <button
            type="button"
            onClick={onSelect}
            className={`w-full text-left grid grid-cols-[64px_minmax(0,1fr)_minmax(0,160px)_minmax(0,150px)] items-center gap-4 px-3 py-3 rounded-xl transition ${active ? 'bg-[#E8F3EC] ring-1 ring-[#146C43]/30' : 'hover:bg-[#F6F8FB]'
                }`}
        >
            <div className="text-center rounded-lg bg-[#F3F6FA] py-1.5">
                <p className="text-sm font-semibold text-gray-900 tabular-nums">{booking.startTime}</p>
                <p className="text-[11px] text-gray-500 tabular-nums">{displayTime(booking.endTime)}</p>
            </div>
            <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900 truncate">{booking.customer}</p>
                <p className="text-xs text-gray-500 truncate">
                    {booking.code} · {maskPhone(booking.phone)}
                    {showDate && ` · Ngày ${formatShortDate(booking.dateKey)}`}
                </p>
            </div>
            <div className="min-w-0">
                <p className="text-sm text-gray-800 truncate">{courtName}</p>
                <p className="text-xs text-gray-500 truncate">{getPaymentLabel(booking)}</p>
            </div>
            <div className="text-right min-w-0">
                <BookingStatusBadgeStaff status={booking.status} />
                <p className={`text-[11px] font-medium mt-1 truncate ${HINT_TONE[hint.tone]}`}>{hint.text}</p>
            </div>
        </button>
    );
};

const CheckinPageStaff = () => {
    const location = useLocation();
    const { courts, bookings, loadBookings, searchBookings, checkIn, collectPayment, finishBooking, cancelBooking, pushToast } =
        useStaffData();
    const now = useNow(15000);
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('all');
    const [selectedId, setSelectedId] = useState(() => location.state?.bookingId ?? null);
    const [busy, setBusy] = useState(false);

    const todayKey = toDateKey(now);
    const keyword = query.trim();

    // Tải đơn hôm nay và tự cập nhật định kỳ
    useEffect(() => {
        const load = () => loadBookings(todayKey).catch((error) => pushToast(error.message, 'error'));
        load();
        const timer = setInterval(load, RELOAD_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [todayKey, loadBookings, pushToast]);

    // Mở từ trang khác với 1 mã đơn chưa có trong dữ liệu đã tải (ví dụ đơn ngày khác) -> tìm trên máy chủ
    const openedId = location.state?.bookingId;
    useEffect(() => {
        if (openedId) searchBookings(openedId).catch(() => {});
    }, [openedId, searchBookings]);

    // Gõ từ khóa: tìm trên máy chủ (mọi ngày), kết quả được gộp vào danh sách đơn
    useEffect(() => {
        if (keyword.length < 2) return undefined;
        const timer = setTimeout(() => searchBookings(keyword).catch(() => {}), SEARCH_DELAY_MS);
        return () => clearTimeout(timer);
    }, [keyword, searchBookings]);
    const courtName = (id) => courts.find((c) => c.id === id)?.name ?? id;

    // Có từ khóa: tìm trong mọi ngày; không có: chỉ hiện đơn hôm nay
    const pool = keyword ? bookings.filter((b) => bookingMatches(b, keyword)) : bookings.filter((b) => b.dateKey === todayKey);
    const sorted = [...pool].sort((a, b) => getBookingStart(a) - getBookingStart(b) || a.courtId.localeCompare(b.courtId));
    const filterCounts = Object.fromEntries(FILTERS.map((f) => [f.key, sorted.filter((b) => matchFilter(b, f.key, now)).length]));
    const list = sorted.filter((b) => matchFilter(b, filter, now));
    const selected = bookings.find((b) => b.id === selectedId) ?? null;

    // Thống kê nhanh trong ngày
    const today = bookings.filter((b) => b.dateKey === todayKey && b.status !== BOOKING_STATUS.DA_HUY);
    const waiting = today.filter((b) => b.status === BOOKING_STATUS.CHO_NHAN_SAN && getBookingEnd(b) > now);
    const upcoming = waiting.filter((b) => (getBookingStart(b) - now) / 60000 <= 60);
    const playing = today.filter((b) => b.status === BOOKING_STATUS.DANG_SU_DUNG);
    const debt = today.reduce((sum, b) => sum + getRemaining(b), 0);

    const visitCount = selected
        ? bookings.filter((b) => b.phone === selected.phone && b.status !== BOOKING_STATUS.DA_HUY).length
        : 0;

    // Nhấn Enter (hoặc máy quét mã gửi Enter) -> tìm trên máy chủ rồi mở đơn đầu tiên tìm được
    const handleSearch = async (e) => {
        e.preventDefault();
        if (!keyword) return;
        try {
            const found = await searchBookings(keyword);
            const first = list[0] ?? found[0];
            if (first) setSelectedId(first.id);
            else pushToast('Không tìm thấy đơn phù hợp', 'error');
        } catch (error) {
            pushToast(error.message, 'error');
        }
    };

    // Chạy 1 thao tác trên đơn: khóa nút trong lúc chờ máy chủ, báo kết quả bằng toast
    const runAction = async (action, successMessage, tone = 'success') => {
        setBusy(true);
        try {
            await action();
            pushToast(successMessage, tone);
        } catch (error) {
            pushToast(error.message, 'error');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-4">
            <PageHeaderStaff
                icon={ScanLine}
                title="Tra cứu & Check-in"
                description={`Đón khách, thu tiền và trả sân · ${formatScheduleDate(now)}`}
            />

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCardStaff icon={CalendarClock} label="Chờ nhận sân" value={waiting.length} hint="Đơn hôm nay chưa check-in" tone="amber" />
                <StatCardStaff icon={Hourglass} label="Sắp đến giờ (60 phút)" value={upcoming.length} hint="Chuẩn bị đón khách" tone="blue" />
                <StatCardStaff icon={Activity} label="Đang sử dụng" value={playing.length} hint="Sân đang có khách" tone="green" />
                <StatCardStaff icon={Wallet} label="Còn phải thu hôm nay" value={formatPrice(debt)} hint="Tiền khách chưa thanh toán" tone="red" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-4 items-start">
                <section className={`${CARD} p-4 space-y-4 min-w-0`}>
                    <form onSubmit={handleSearch} className="flex gap-2">
                        <div className="relative flex-1">
                            <ScanLine className="w-5 h-5 text-[#146C43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                autoFocus
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Quét hoặc nhập mã booking, số điện thoại, tên khách..."
                                className="w-full rounded-xl bg-[#EEF2F7] pl-11 pr-3 py-3 text-[15px] text-gray-900 placeholder:text-gray-500 border border-transparent focus:outline-none focus:bg-white focus:border-[#146C43]/40 focus:ring-2 focus:ring-[#146C43]/15 transition"
                            />
                        </div>
                        <button type="submit" className={`${BTN.primary} px-5`}>
                            Tìm đơn
                        </button>
                    </form>

                    {keyword && (
                        <p className="text-xs text-gray-500">
                            Tìm trong tất cả các ngày · <b className="text-gray-800">{sorted.length}</b> kết quả cho “{keyword}”
                        </p>
                    )}

                    <div className="flex flex-wrap gap-2">
                        {FILTERS.map((f) => (
                            <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                                {f.label}
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${filter === f.key ? 'bg-white text-[#146C43]' : 'text-gray-500'}`}>
                                    {filterCounts[f.key]}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="space-y-1 overflow-x-auto">
                        {list.map((b) => (
                            <BookingRow
                                key={b.id}
                                booking={b}
                                courtName={courtName(b.courtId)}
                                active={b.id === selectedId}
                                now={now}
                                showDate={b.dateKey !== todayKey}
                                onSelect={() => setSelectedId(b.id)}
                            />
                        ))}
                        {list.length === 0 && (
                            <div className="py-12 text-center">
                                <SearchX className="w-10 h-10 mx-auto text-gray-300" />
                                <p className="mt-3 text-sm font-medium text-gray-700">Không có đơn nào phù hợp</p>
                                <p className="text-xs text-gray-500 mt-1">Thử đổi bộ lọc hoặc tìm theo số điện thoại của khách.</p>
                            </div>
                        )}
                    </div>
                </section>

                <aside className="xl:sticky xl:top-20">
                    {selected ? (
                        <CheckinDetailPanelStaff
                            key={`${selected.id}-${selected.status}-${selected.paid}`}
                            booking={selected}
                            courtName={courtName(selected.courtId)}
                            now={now}
                            visitCount={visitCount}
                            busy={busy}
                            onClose={() => setSelectedId(null)}
                            onCheckIn={(collect, method) =>
                                runAction(
                                    () => checkIn(selected, { collect, method }),
                                    `Đã check-in ${selected.code} · ${courtName(selected.courtId)}`
                                )
                            }
                            onCollect={(method) =>
                                runAction(() => collectPayment(selected, method), `Đã thu ${formatPrice(getRemaining(selected))} cho ${selected.code}`)
                            }
                            onFinish={(method) =>
                                runAction(() => finishBooking(selected, method), `${courtName(selected.courtId)} đã trả sân`)
                            }
                            onCancel={(reason) => runAction(() => cancelBooking(selected, reason), `Đã hủy đơn ${selected.code}`, 'info')}
                        />
                    ) : (
                        <div className={`${CARD} px-6 py-12 text-center`}>
                            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#E8F3EC] text-[#146C43] flex items-center justify-center">
                                <ScanLine className="w-7 h-7" />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-gray-900">Chọn một đơn để xử lý</p>
                            <p className="mt-1 text-xs text-gray-500 leading-relaxed">
                                Quét mã booking trên app của khách, hoặc tìm theo số điện thoại rồi nhấn Enter.
                            </p>
                        </div>
                    )}
                </aside>
            </div>
        </div>
    );
};

export default CheckinPageStaff;
