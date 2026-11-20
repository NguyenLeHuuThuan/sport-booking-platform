// ===== Vận hành: ca làm, sự cố sân, thông báo, nhật ký thu tiền (DỮ LIỆU MẪU) =====
import { STAFF_PATHS } from '../routes/staffPaths';
import {
    PAYMENT_METHOD_LABEL,
    addDays,
    atTime,
    displayTime,
    formatPrice,
    isSameDay,
    toDateKey,
    toMinutes,
} from './scheduleServiceStaff';

// ---------- Ca làm việc ----------
export const SHIFTS = [
    { key: 'sang', name: 'Ca Sáng', start: '06:00', end: '14:00' },
    { key: 'chieu', name: 'Ca Chiều', start: '14:00', end: '22:00' },
    { key: 'dem', name: 'Ca Đêm', start: '22:00', end: '24:00' },
];

const SHIFT_BY_KEY = Object.fromEntries(SHIFTS.map((s) => [s.key, s]));

// Ca đang diễn ra theo giờ hiện tại (trước 06:00 tính là chờ vào Ca Sáng)
export const getCurrentShift = (now) => {
    const minutes = now.getHours() * 60 + now.getMinutes();
    return SHIFTS.find((s) => minutes >= toMinutes(s.start) && minutes < toMinutes(s.end)) ?? SHIFTS[0];
};

export const getShiftRange = (shift, now) => {
    const key = toDateKey(now);
    return { start: atTime(key, shift.start), end: atTime(key, shift.end) };
};

export const formatShiftLabel = (shift) => `${shift.name} (${shift.start} - ${displayTime(shift.end)})`;

// Lịch làm việc trong tuần (Thứ Hai -> Chủ Nhật), null = ngày nghỉ
const WEEK_PATTERN = ['chieu', 'chieu', 'sang', null, 'chieu', 'dem', 'sang'];

export const createWeekPlan = (now, currentShift) => {
    const monday = addDays(now, -((now.getDay() + 6) % 7));
    return WEEK_PATTERN.map((key, i) => {
        const date = addDays(monday, i);
        const isToday = isSameDay(date, now);
        return {
            date,
            dateKey: toDateKey(date),
            isToday,
            shift: isToday ? currentShift : key ? SHIFT_BY_KEY[key] : null,
        };
    });
};

// ---------- Sự cố sân ----------
export const INCIDENT_SEVERITY = {
    thap: { label: 'Thấp', badge: 'bg-slate-100 text-slate-600' },
    trung_binh: { label: 'Trung bình', badge: 'bg-amber-50 text-amber-700' },
    cao: { label: 'Khẩn cấp', badge: 'bg-red-50 text-red-600' },
};

export const INCIDENT_STATUS = {
    moi: { label: 'Mới báo', cls: 'text-red-600' },
    dang_xu_ly: { label: 'Đang xử lý', cls: 'text-amber-600' },
    da_xong: { label: 'Đã xử lý', cls: 'text-emerald-700' },
};

// ---------- Dữ liệu mẫu ----------
// Nhật ký ca & tiền thu được suy ra từ các đơn đã check-in trong ca hiện tại,
// nên số liệu luôn khớp với Lịch sân.
export const createOperationsSeedData = (now, { courts, bookings, blocks }) => {
    const nowMs = now.getTime();
    const todayKey = toDateKey(now);
    const shiftStart = getShiftRange(getCurrentShift(now), now).start.getTime();
    const ago = (minutes) => nowMs - minutes * 60000;

    const served = bookings
        .filter((b) => b.dateKey === todayKey && b.checkedInAt >= shiftStart && b.checkedInAt <= nowMs)
        .sort((a, b) => a.checkedInAt - b.checkedInAt);

    // Khách đặt tại quầy / qua điện thoại thì thanh toán tại quầy khi nhận sân
    const counterPaid = served.filter((b) => b.paid > 0 && (b.source === 'tai_quay' || b.source === 'dien_thoai'));
    const payments = counterPaid.map((b, i) => ({
        id: `PT-${i + 1}`,
        bookingId: b.id,
        code: b.code,
        amount: b.paid,
        method: b.source === 'dien_thoai' ? 'chuyen_khoan' : i % 2 === 0 ? 'tien_mat' : 'qr',
        at: Math.min(nowMs, b.checkedInAt + 60000),
    }));

    const activities = [
        ...served.map((b) => ({ type: 'checkin', text: `Check-in ${b.code} · ${b.customer}`, at: b.checkedInAt })),
        ...payments.map((p) => ({
            type: 'payment',
            text: `Thu ${formatPrice(p.amount)} (${PAYMENT_METHOD_LABEL[p.method]}) · ${p.code}`,
            at: p.at,
        })),
        { type: 'incident', text: 'Báo sự cố Sân Bóng 7 - A3: Đèn LED góc sân chập chờn', at: ago(40) },
    ]
        .sort((a, b) => b.at - a.at)
        .map((item, i) => ({ id: `HD-${i + 1}`, ...item }));

    const incidents = [
        { id: 'SC-014', courtId: 'A3', title: 'Đèn LED góc sân chập chờn', severity: 'trung_binh', status: 'moi', reportedBy: 'Trần Minh Tuấn', at: ago(40) },
        { id: 'SC-013', courtId: 'C2', title: 'Lưới cầu lông bị chùng, cần căng lại', severity: 'thap', status: 'dang_xu_ly', reportedBy: 'Lê Thu Hà', at: ago(130) },
        { id: 'SC-012', courtId: 'A1', title: 'Dàn bóng tập luyện hỏng, đã đặt hàng thay mới', severity: 'cao', status: 'dang_xu_ly', reportedBy: 'Phạm Quốc Bảo', at: ago(320) },
        { id: 'SC-011', courtId: 'D1', title: 'Mặt sân đọng nước sau mưa', severity: 'thap', status: 'da_xong', reportedBy: 'Lê Thu Hà', at: ago(1500) },
    ];

    // Thông báo được suy ra từ dữ liệu thật của ngày hôm nay để luôn khớp với các trang khác
    const courtName = (id) => courts.find((c) => c.id === id)?.name ?? id;
    const waitingToday = bookings.filter((b) => b.dateKey === todayKey && b.status === 'cho_nhan_san');
    const newAppBooking = waitingToday.find((b) => b.source === 'app');
    const unpaidBooking = waitingToday.find((b) => b.paid === 0);
    const hold = blocks.find((b) => b.type === 'giu_tam');

    const notifications = [
        hold && {
            type: 'hold',
            title: 'Có khách đang giữ chỗ',
            body: `${courtName(hold.courtId)} được giữ tạm 10 phút qua ${hold.channel}`,
            at: ago(2),
            link: STAFF_PATHS.schedule,
        },
        newAppBooking && {
            type: 'booking',
            title: 'Đơn mới từ App SportHub',
            body: `${newAppBooking.code} · ${newAppBooking.customer} đặt ${courtName(newAppBooking.courtId)}`,
            at: ago(4),
            link: STAFF_PATHS.checkin,
            linkState: { bookingId: newAppBooking.id },
        },
        {
            type: 'support',
            title: 'Yêu cầu đổi giờ',
            body: 'Chị Lan Hương muốn đổi đơn #SHB-082 sang khung giờ muộn hơn',
            at: ago(12),
            link: STAFF_PATHS.support,
        },
        {
            type: 'incident',
            title: 'Sự cố mới cần xử lý',
            body: 'Đèn LED góc sân A3 chập chờn',
            at: ago(40),
            link: STAFF_PATHS.courtStatus,
        },
        unpaidBooking && {
            type: 'payment',
            title: 'Đơn chưa thanh toán',
            body: `${unpaidBooking.code} · ${unpaidBooking.customer} chưa trả tiền sân`,
            at: ago(55),
            link: STAFF_PATHS.checkin,
            linkState: { bookingId: unpaidBooking.id },
        },
    ]
        .filter(Boolean)
        .map((item, i) => ({ id: `TB-${i + 2}`, read: false, ...item }));

    notifications.push({
        id: 'TB-1',
        type: 'system',
        title: 'Bắt đầu ca làm việc',
        body: 'Chúc bạn một ca làm việc hiệu quả!',
        at: Math.min(shiftStart, nowMs),
        link: STAFF_PATHS.profile,
        read: true,
    });

    return { payments, activities, incidents, notifications };
};
