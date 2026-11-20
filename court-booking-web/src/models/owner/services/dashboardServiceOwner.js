// ===== Số liệu Tổng quan & Doanh thu của Chủ sân (DỮ LIỆU MẪU) =====
// Khi có API: thay getChartData / createTransactionSeeds bằng lời gọi Backend.
import {
    WEEKDAY_LABELS,
    WEEKDAY_SHORT,
    addDays,
    addMinutes,
    daysInMonth,
    hashDigits,
    hashUnit,
    isSameDay,
    pad,
    roundPreservingSum,
    startOfWeek,
    toDateKey,
} from './formatServiceOwner';

// Màu 2 nhóm doanh thu. Đã chạy công cụ kiểm tra bảng màu (dataviz/validate_palette):
// đạt độ sáng, độ bão hòa, phân biệt cho người mù màu và tương phản >= 3:1 trên nền trắng.
export const CHART_SERIES = [
    { key: 'rent', label: 'Thuê sân', color: '#146C43' },
    { key: 'service', label: 'Nước & Phụ kiện', color: '#5B8FD9' },
];

export const CHART_VIEWS = [
    { key: 'day', label: 'Ngày' },
    { key: 'week', label: 'Tuần' },
    { key: 'month', label: 'Tháng' },
    { key: 'year', label: 'Năm' },
];

// Tỉ trọng doanh thu theo môn (khớp bản thiết kế: 114.6M / 36.2M / 17.65M)
export const SPORTS = [
    { key: 'bong_da', label: 'Bóng đá mini', share: 114.6 / 168.45 },
    { key: 'pickleball', label: 'Pickleball', share: 36.2 / 168.45 },
    { key: 'cau_long', label: 'Cầu lông', share: 17.65 / 168.45 },
];

// Tổng doanh thu (triệu đồng) theo tháng, tính lùi: [tháng này, tháng trước, ...]
const PAST_MONTH_TOTALS = [168.45, 142.25, 151.3, 146.8, 139.6, 128.4, 133.9, 121.7, 118.2, 112.5, 109.8, 104.3];
const FUTURE_MONTH_TOTAL = 160;
const CURRENT_MONTH_SPLIT = { rent: 142.8, service: 25.65 };
const MONTH_BOOKINGS = 412;
const AVG_TICKET = CURRENT_MONTH_SPLIT.rent / MONTH_BOOKINGS; // tiền thuê trung bình / lượt (triệu đồng)
const WEEKDAY_WEIGHT = [1.35, 0.8, 0.78, 0.85, 0.9, 1.1, 1.45]; // CN, T2 ... T7

const SLOTS = [
    { start: '06:00', end: '07:30', weight: 0.5 },
    { start: '07:30', end: '09:00', weight: 0.55 },
    { start: '09:00', end: '10:30', weight: 0.6 },
    { start: '10:30', end: '12:00', weight: 0.5 },
    { start: '14:00', end: '15:30', weight: 0.6 },
    { start: '15:30', end: '17:00', weight: 0.8 },
    { start: '17:00', end: '18:30', weight: 1.3 },
    { start: '18:30', end: '20:00', weight: 1.6 },
    { start: '20:00', end: '21:30', weight: 1.5 },
    { start: '21:30', end: '23:00', weight: 1.1 },
    { start: '23:00', end: '24:00', weight: 0.45 },
];

const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
};

const monthIndex = (year, month) => year * 12 + month;

const monthSplit = (year, month, now) => {
    const back = monthIndex(now.getFullYear(), now.getMonth()) - monthIndex(year, month);
    if (back === 0) return CURRENT_MONTH_SPLIT;
    const total = back > 0 ? (PAST_MONTH_TOTALS[back] ?? 100) : FUTURE_MONTH_TOTAL;
    const service = total * (0.13 + 0.04 * hashUnit(`svc-${year}-${month}`));
    return { rent: total - service, service };
};

// Doanh thu từng ngày trong tháng: cuối tuần đông hơn, rồi co giãn để tổng khớp số liệu tháng
const buildMonthDays = (year, month, now) => {
    const split = monthSplit(year, month, now);
    const days = Array.from({ length: daysInMonth(year, month) }, (_, i) => {
        const date = new Date(year, month, i + 1);
        const key = toDateKey(date);
        const weight = WEEKDAY_WEIGHT[date.getDay()];
        return {
            date,
            rentW: weight * (0.85 + 0.3 * hashUnit(`r-${key}`)),
            serviceW: weight * (0.8 + 0.4 * hashUnit(`s-${key}`)),
        };
    });
    const sumRent = days.reduce((s, d) => s + d.rentW, 0);
    const sumService = days.reduce((s, d) => s + d.serviceW, 0);
    return days.map((d) => {
        const rent = (d.rentW / sumRent) * split.rent;
        return { date: d.date, rent, service: (d.serviceW / sumService) * split.service, bookings: rent / AVG_TICKET };
    });
};

const createDayLookup = (now) => {
    const cache = new Map();
    return (date) => {
        const key = `${date.getFullYear()}-${date.getMonth()}`;
        if (!cache.has(key)) cache.set(key, buildMonthDays(date.getFullYear(), date.getMonth(), now));
        return cache.get(key)[date.getDate() - 1];
    };
};

const sumBy = (items, field) => items.reduce((s, item) => s + item[field], 0);

// Hoàn thiện dữ liệu 1 góc nhìn: làm tròn lượt đặt, tính tổng, đỉnh doanh thu, tỉ trọng môn
const finalize = (buckets, periodLabel) => {
    const bookingInts = roundPreservingSum(buckets.map((b) => b.bookings));
    const rows = buckets.map((b, i) => ({ ...b, bookings: bookingInts[i], revenue: b.rent + b.service }));
    const rent = sumBy(rows, 'rent');
    const service = sumBy(rows, 'service');
    const revenue = rent + service;
    const actual = rows.filter((r) => !r.isFuture);
    const peak = (actual.length ? actual : rows).reduce((best, r) => (r.revenue > best.revenue ? r : best));
    const percents = SPORTS.map((s) => Math.round(s.share * 100));
    percents[percents.length - 1] = 100 - percents.slice(0, -1).reduce((a, b) => a + b, 0);

    return {
        periodLabel,
        buckets: rows,
        totals: { rent, service, revenue, bookings: bookingInts.reduce((a, b) => a + b, 0) },
        peak: { name: peak.peakName, revenue: peak.revenue },
        sports: SPORTS.map((s, i) => ({ ...s, value: revenue * s.share, percent: percents[i] })),
    };
};

const buildDayView = (now, lookup) => {
    const today = lookup(now);
    const key = toDateKey(now);
    const minutesNow = now.getHours() * 60 + now.getMinutes();
    const raw = SLOTS.map((slot, i) => slot.weight * (0.9 + 0.2 * hashUnit(`slot-${key}-${i}`)));
    const sumRaw = raw.reduce((a, b) => a + b, 0);
    const buckets = SLOTS.map((slot, i) => {
        const share = raw[i] / sumRaw;
        return {
            key: slot.start,
            label: slot.start,
            sub: '',
            rent: today.rent * share,
            service: today.service * share,
            bookings: today.bookings * share,
            isCurrent: minutesNow >= toMinutes(slot.start) && minutesNow < toMinutes(slot.end),
            isFuture: toMinutes(slot.start) > minutesNow,
            peakName: `Khung ${slot.start}`,
        };
    });
    return finalize(buckets, `Ngày ${pad(now.getDate())}/${pad(now.getMonth() + 1)}`);
};

const buildWeekView = (now, lookup) => {
    const monday = startOfWeek(now);
    const sunday = addDays(monday, 6);
    const buckets = Array.from({ length: 7 }, (_, i) => {
        const date = addDays(monday, i);
        const day = lookup(date);
        const isToday = isSameDay(date, now);
        return {
            key: toDateKey(date),
            label: WEEKDAY_SHORT[date.getDay()],
            sub: `${pad(date.getDate())}/${pad(date.getMonth() + 1)}`,
            rent: day.rent,
            service: day.service,
            bookings: day.bookings,
            isCurrent: isToday,
            isFuture: !isToday && date > now,
            peakName: WEEKDAY_LABELS[date.getDay()],
        };
    });
    const range = `${pad(monday.getDate())}/${pad(monday.getMonth() + 1)} - ${pad(sunday.getDate())}/${pad(sunday.getMonth() + 1)}`;
    return finalize(buckets, `Tuần ${range}`);
};

const buildMonthView = (now, lookup) => {
    const year = now.getFullYear();
    const month = now.getMonth();
    const total = daysInMonth(year, month);
    const today = now.getDate();
    const buckets = [];
    for (let start = 1, n = 1; start <= total; start += 7, n += 1) {
        const end = Math.min(start + 6, total);
        const days = [];
        for (let d = start; d <= end; d += 1) days.push(lookup(new Date(year, month, d)));
        buckets.push({
            key: `w${n}`,
            label: `Tuần ${n}`,
            sub: `(${pad(start)}-${pad(end)})`,
            rent: sumBy(days, 'rent'),
            service: sumBy(days, 'service'),
            bookings: sumBy(days, 'bookings'),
            isCurrent: today >= start && today <= end,
            isFuture: start > today,
            peakName: `Tuần ${n}`,
        });
    }
    return finalize(buckets, `Tháng ${pad(month + 1)}/${year}`);
};

const buildYearView = (now) => {
    const year = now.getFullYear();
    const buckets = Array.from({ length: 12 }, (_, m) => {
        const split = monthSplit(year, m, now);
        return {
            key: `m${m + 1}`,
            label: `T${m + 1}`,
            sub: '',
            rent: split.rent,
            service: split.service,
            bookings: split.rent / AVG_TICKET,
            isCurrent: m === now.getMonth(),
            isFuture: m > now.getMonth(),
            peakName: `Tháng ${m + 1}`,
        };
    });
    return finalize(buckets, `Năm ${year}`);
};

// Số liệu biểu đồ cho 1 góc nhìn: 'day' | 'week' | 'month' | 'year'
export const getChartData = (view, now) => {
    const lookup = createDayLookup(now);
    if (view === 'day') return buildDayView(now, lookup);
    if (view === 'week') return buildWeekView(now, lookup);
    if (view === 'year') return buildYearView(now);
    return buildMonthView(now, lookup);
};

// Doanh thu tháng trước (triệu đồng) để so sánh cùng kỳ
export const getPreviousMonthRevenue = () => PAST_MONTH_TOTALS[1];

// ---------- Giao dịch / đơn đặt ----------
export const PAYMENT_INFO = {
    momo: { label: 'Đã TT (MoMo)', tone: 'paid' },
    vietqr: { label: 'Đã TT (VietQR)', tone: 'paid' },
    the_thanh_vien: { label: 'Trừ thẻ thành viên', tone: 'paid' },
    coc_100: { label: 'Đã cọc 100%', tone: 'paid' },
    coc_50: { label: 'Đã cọc 50%', tone: 'partial' },
    tai_quay: { label: 'Trả tại quầy', tone: 'counter' },
    cho_tt: { label: 'Chờ thanh toán', tone: 'pending' },
    hoan_tien: { label: 'Đã hủy · Hoàn tiền', tone: 'refund' },
};

export const BOOKING_SOURCE_LABEL = { app: 'App SportSlot', web: 'Website', tai_quay: 'Tại quầy', dien_thoai: 'Điện thoại' };

// [mã, khách, sân, môn, lệch ngày, giờ bắt đầu, giờ kết thúc, số tiền, thanh toán, nguồn]
const TRANSACTION_SEEDS = [
    ['BK-9021', 'Nguyễn Minh Tuấn', 'Sân 7 - A1', 'bong_da', 0, '18:30', '20:00', 825000, 'momo', 'app'],
    ['BK-9020', 'Trần Quốc Bảo', 'Sân 5 - B2', 'bong_da', 0, '19:00', '20:30', 450000, 'cho_tt', 'app'],
    ['BK-9019', 'CLB Pickleball Star', 'Pickleball D1', 'pickleball', 0, '16:00', '18:00', 360000, 'vietqr', 'web'],
    ['BK-9018', 'Lê Hoàng Long', 'Cầu lông C2', 'cau_long', 0, '20:00', '21:30', 180000, 'tai_quay', 'tai_quay'],
    ['BK-9017', 'FC VNP Group', 'Sân 7 - A2', 'bong_da', 1, '07:00', '08:30', 550000, 'coc_100', 'app'],
    ['BK-9016', 'Phạm Thu Trang', 'Cầu lông C1', 'cau_long', 0, '17:00', '18:30', 160000, 'the_thanh_vien', 'app'],
    ['BK-9015', 'Đội bóng Hà Đông', 'Sân 7 - A3', 'bong_da', 0, '17:00', '18:30', 600000, 'coc_50', 'dien_thoai'],
    ['BK-9014', 'Ngô Đức Anh', 'Pickleball D2', 'pickleball', 0, '15:30', '17:00', 200000, 'momo', 'app'],
    ['BK-9013', 'Công ty Viettech', 'Sân 7 - A2', 'bong_da', -1, '18:30', '20:00', 650000, 'vietqr', 'web'],
    ['BK-9012', 'Vũ Hải Yến', 'Cầu lông C3', 'cau_long', -1, '20:00', '21:30', 160000, 'hoan_tien', 'app'],
    ['BK-9011', 'FC Cầu Giấy', 'Sân 5 - B1', 'bong_da', -1, '20:00', '21:30', 400000, 'tai_quay', 'dien_thoai'],
    ['BK-9010', 'Dinker Club', 'Pickleball D1', 'pickleball', -1, '18:30', '20:00', 250000, 'momo', 'app'],
    ['BK-9009', 'Hoàng Gia Bảo', 'Sân 5 - B2', 'bong_da', -1, '17:00', '18:30', 400000, 'vietqr', 'app'],
    ['BK-9008', 'Lê Quang Huy', 'Sân 7 - A1', 'bong_da', -2, '20:00', '21:30', 600000, 'coc_100', 'app'],
    ['BK-9007', 'CLB Kỹ Năng', 'Sân 5 - B1', 'bong_da', -2, '18:30', '20:00', 450000, 'the_thanh_vien', 'app'],
    ['BK-9006', 'Trần Thu Hà', 'Cầu lông C2', 'cau_long', -2, '06:00', '07:30', 100000, 'momo', 'app'],
    ['BK-9005', 'Nhóm Văn Phòng', 'Cầu lông C1', 'cau_long', -2, '17:00', '18:30', 160000, 'tai_quay', 'tai_quay'],
    ['BK-9004', 'Bác Sơn', 'Pickleball D2', 'pickleball', -3, '07:30', '09:00', 150000, 'tai_quay', 'tai_quay'],
    ['BK-9003', 'FC Mỹ Đình', 'Sân 7 - A2', 'bong_da', -3, '17:00', '18:30', 600000, 'vietqr', 'app'],
    ['BK-9002', 'Đỗ Quang Vinh', 'Sân 7 - A4', 'bong_da', -3, '20:00', '21:30', 600000, 'hoan_tien', 'web'],
    ['BK-9001', 'Chị Mai', 'Cầu lông C3', 'cau_long', -4, '15:30', '17:00', 150000, 'momo', 'app'],
    ['BK-9000', 'Anh Khoa', 'Pickleball D2', 'pickleball', -4, '20:00', '21:30', 220000, 'momo', 'app'],
];

const phoneFromId = (id) => `09${hashDigits(`phone-${id}`, 8)}`;

export const createTransactionSeeds = (now) =>
    TRANSACTION_SEEDS.map(([id, customer, court, sport, dayOffset, start, end, amount, payment, source], index) => {
        const date = addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate()), dayOffset);
        return {
            id,
            code: `#${id}`,
            customer,
            phone: phoneFromId(id),
            court,
            sport,
            date: date.getTime(),
            start,
            end,
            amount,
            payment,
            source,
            cancelled: payment === 'hoan_tien',
            // Đơn có mã lớn hơn được tạo gần đây hơn
            createdAt: now.getTime() - (index * 17 + 3) * 60000,
        };
    });

// ---------- Trạng thái sân trực tiếp (theo mã sân) ----------
const LIVE_SEEDS = {
    A1: { state: 'playing', minutes: 25 },
    A2: { state: 'playing', minutes: 55 },
    B1: { state: 'upcoming', minutes: 15 },
    B2: { state: 'playing', minutes: 40 },
    D1: { state: 'playing', minutes: 10 },
    C3: { state: 'free' },
    A3: { state: 'playing', minutes: 70 },
    A4: { state: 'playing', minutes: 85 },
    C1: { state: 'playing', minutes: 35 },
    C2: { state: 'playing', minutes: 50 },
    D2: { state: 'upcoming', minutes: 30 },
    C4: { state: 'free' },
};

export const LIVE_ORDER = ['A1', 'A2', 'B1', 'B2', 'D1', 'C3', 'A3', 'A4', 'C1', 'C2', 'D2', 'C4'];

const roundUpToFive = (date) => {
    const d = new Date(date);
    d.setSeconds(0, 0);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5);
    return d;
};

// Tình trạng một sân lúc này (giờ kết thúc / giờ nhận sân tính theo thời gian thực)
export const getLiveState = (courtId, now) => {
    const seed = LIVE_SEEDS[courtId] ?? { state: 'free' };
    return {
        state: seed.state,
        time: seed.minutes ? roundUpToFive(addMinutes(now, seed.minutes)).getTime() : null,
    };
};
