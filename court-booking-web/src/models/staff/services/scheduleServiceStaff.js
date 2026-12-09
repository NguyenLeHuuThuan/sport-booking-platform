// ===== Lịch sân & đơn đặt của phân hệ Nhân viên =====
// Danh mục, hàm tiện ích hiển thị và cách tính giá tạm trên lưới lịch sân.
// Dữ liệu thật lấy từ Backend qua staffApiService.js.

// ---------- Danh mục ----------
// Lưới lịch sân chia theo các khung 1 tiếng 30 phút. Đơn đặt tại quầy là 1 hoặc nhiều khung liền nhau.
export const TIME_SLOTS = [
    { id: 's0600', start: '06:00', end: '07:30' },
    { id: 's0730', start: '07:30', end: '09:00' },
    { id: 's0900', start: '09:00', end: '10:30' },
    { id: 's1030', start: '10:30', end: '12:00' },
    { id: 's1400', start: '14:00', end: '15:30' },
    { id: 's1530', start: '15:30', end: '17:00' },
    { id: 's1700', start: '17:00', end: '18:30' },
    { id: 's1830', start: '18:30', end: '20:00' },
    { id: 's2000', start: '20:00', end: '21:30' },
    { id: 's2130', start: '21:30', end: '23:00' },
    { id: 's2300', start: '23:00', end: '24:00' },
];

export const COURT_TYPES = [
    { key: 'all', label: 'Tất cả sân' },
    { key: 'san7', label: 'Sân 7 người' },
    { key: 'san5', label: 'Sân 5 người' },
    { key: 'caulong', label: 'Cầu lông' },
    { key: 'pickleball', label: 'Pickleball' },
    { key: 'tennis', label: 'Tennis' },
];

// Trạng thái hiển thị của 1 ô trên lưới lịch sân
export const SLOT_STATUS = {
    TRONG: 'trong',
    DA_QUA: 'da_qua',
    NGOAI_GIO: 'ngoai_gio', // Khung giờ nằm ngoài giờ mở cửa của cơ sở
    DAT_TRUOC: 'dat_truoc',
    DANG_SU_DUNG: 'dang_su_dung',
    HOAN_THANH: 'hoan_thanh',
    GIU_TAM: 'giu_tam',
    BAO_TRI: 'bao_tri',
    KHOA: 'khoa',
};

export const STATUS_LEGEND = [
    { key: SLOT_STATUS.TRONG, label: 'Trống (Sẵn sàng)', dot: 'bg-[#6FCF97]' },
    { key: SLOT_STATUS.DAT_TRUOC, label: 'Đã đặt trước', dot: 'bg-[#4B5563]' },
    { key: SLOT_STATUS.DANG_SU_DUNG, label: 'Đang sử dụng', dot: 'bg-[#34C38F]' },
    { key: SLOT_STATUS.BAO_TRI, label: 'Bảo trì', dot: 'bg-[#C81E1E]' },
];

// Trạng thái của 1 đơn đặt sân
export const BOOKING_STATUS = {
    CHO_NHAN_SAN: 'cho_nhan_san',
    DANG_SU_DUNG: 'dang_su_dung',
    HOAN_THANH: 'hoan_thanh',
    DA_HUY: 'da_huy',
};

export const BOOKING_STATUS_META = {
    [BOOKING_STATUS.CHO_NHAN_SAN]: { label: 'Chờ nhận sân', badge: 'bg-amber-50 text-amber-700 ring-amber-200', dot: 'bg-amber-500' },
    [BOOKING_STATUS.DANG_SU_DUNG]: { label: 'Đang sử dụng', badge: 'bg-emerald-50 text-emerald-700 ring-emerald-200', dot: 'bg-emerald-500' },
    [BOOKING_STATUS.HOAN_THANH]: { label: 'Đã hoàn thành', badge: 'bg-slate-100 text-slate-600 ring-slate-200', dot: 'bg-slate-400' },
    [BOOKING_STATUS.DA_HUY]: { label: 'Đã hủy', badge: 'bg-red-50 text-red-600 ring-red-200', dot: 'bg-red-500' },
};

// Các loại "chặn" khung giờ không phải đơn đặt
export const BLOCK_TYPE = {
    GIU_TAM: 'giu_tam',
    BAO_TRI: 'bao_tri',
    KHOA: 'khoa',
};

export const BLOCK_TYPE_LABEL = {
    [BLOCK_TYPE.GIU_TAM]: 'Giữ tạm',
    [BLOCK_TYPE.BAO_TRI]: 'Bảo trì',
    [BLOCK_TYPE.KHOA]: 'Khóa nội bộ',
};

// Hình thức thu tiền tại quầy. `value` là giá trị lưu vào cột HoaDon.PhuongThucTT.
export const PAYMENT_METHODS = [
    { key: 'tien_mat', label: 'Tiền mặt', value: 'Tiền mặt tại quầy' },
    { key: 'chuyen_khoan', label: 'Chuyển khoản', value: 'Chuyển khoản ngân hàng' },
    { key: 'qr', label: 'Quét QR', value: 'Chuyển khoản VietQR' },
];

export const PAYMENT_METHOD_LABEL = {
    ...Object.fromEntries(PAYMENT_METHODS.map((m) => [m.key, m.label])),
    online: 'Thanh toán online',
};

// Giá trị gửi lên Backend cho 1 hình thức thanh toán
export const toPaymentValue = (key) => PAYMENT_METHODS.find((m) => m.key === key)?.value ?? PAYMENT_METHODS[0].value;

// Đổi giá trị PhuongThucTT trong CSDL về hình thức hiển thị (ví MoMo, VNPay... là thanh toán online)
export const toPaymentKey = (value = '') => {
    const text = value.toLowerCase();
    if (!text) return null;
    if (text.includes('tiền mặt')) return 'tien_mat';
    if (text.includes('qr')) return 'qr';
    if (text.includes('chuyển khoản')) return 'chuyen_khoan';
    return 'online';
};

export const BOOKING_SOURCE_LABEL = {
    app: 'App SportHub',
    web: 'Website',
    tai_quay: 'Tại quầy',
    dien_thoai: 'Điện thoại',
};

// ---------- Ngày & giờ ----------
const pad = (n) => String(n).padStart(2, '0');

export const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(':').map(Number);
    return h * 60 + m;
};

// '24:00' được hiển thị là '00:00'
export const displayTime = (hhmm) => (hhmm === '24:00' ? '00:00' : hhmm);

export const toDateKey = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const fromDateKey = (key) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
};

export const addDays = (date, n) => {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
};

export const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

// Mốc thời gian "HH:MM" của ngày dateKey ('24:00' = 0 giờ ngày hôm sau)
export const atTime = (dateKey, hhmm) => {
    const d = fromDateKey(dateKey);
    d.setMinutes(toMinutes(hhmm));
    return d;
};

export const getSlotStart = (dateKey, slotIndex) => atTime(dateKey, TIME_SLOTS[slotIndex].start);
export const getSlotEnd = (dateKey, slotIndex) => atTime(dateKey, TIME_SLOTS[slotIndex].end);

// Giờ bắt đầu / kết thúc thật của đơn (đơn đặt online có thể lệch so với các khung trên lưới)
export const getBookingStart = (booking) => atTime(booking.dateKey, booking.startTime);
export const getBookingEnd = (booking) => atTime(booking.dateKey, booking.endTime);

// Nhãn giờ của đơn, ví dụ "18:30 - 20:00"
export const formatBookingTime = (booking) => `${booking.startTime} - ${displayTime(booking.endTime)}`;

// Các khung trên lưới có giao với khoảng [startTime, endTime)
export const getOverlappingSlots = (startTime, endTime) => {
    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    return TIME_SLOTS.map((slot, i) => (toMinutes(slot.start) < end && toMinutes(slot.end) > start ? i : -1)).filter(
        (i) => i >= 0
    );
};

// Các khung đã chọn có liền nhau không (đơn tại quầy chỉ gồm 1 khoảng giờ liên tục)
export const areSlotsContiguous = (slotIndexes) => {
    const sorted = [...slotIndexes].sort((a, b) => a - b);
    return sorted.every((value, i) => i === 0 || TIME_SLOTS[value].start === TIME_SLOTS[sorted[i - 1]].end);
};

// Chỉ số khung giờ đang diễn ra (-1 nếu ngoài giờ hoạt động)
export const getCurrentSlotIndex = (now) => {
    const minutes = now.getHours() * 60 + now.getMinutes();
    return TIME_SLOTS.findIndex((s) => minutes >= toMinutes(s.start) && minutes < toMinutes(s.end));
};

export const isSlotPast = (dateKey, slotIndex, now) => getSlotEnd(dateKey, slotIndex) <= now;

// ---------- Định dạng hiển thị ----------
const WEEKDAYS = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
export const WEEKDAYS_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const formatScheduleDate = (date) =>
    `${WEEKDAYS[date.getDay()]}, ${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;

export const formatDateKey = (key) => formatScheduleDate(fromDateKey(key));

export const formatShortDate = (key) => {
    const d = fromDateKey(key);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

export const formatTime = (timestamp) => {
    const d = new Date(timestamp);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatPrice = (value) => `${Math.round(value).toLocaleString('vi-VN')}đ`;

export const formatSlotLabel = (slot) => `${slot.start} - ${displayTime(slot.end)}`;

// Nhãn cho nhiều khung giờ: liền nhau thì gộp "17:00 - 20:00", không liền thì liệt kê
export const formatSlotRange = (slotIndexes) => {
    const sorted = [...slotIndexes].sort((a, b) => a - b);
    const contiguous = sorted.every(
        (value, i) => i === 0 || TIME_SLOTS[value].start === TIME_SLOTS[sorted[i - 1]].end
    );
    if (contiguous) {
        return formatSlotLabel({ start: TIME_SLOTS[sorted[0]].start, end: TIME_SLOTS[sorted[sorted.length - 1]].end });
    }
    return sorted.map((i) => formatSlotLabel(TIME_SLOTS[i])).join(', ');
};

export const formatDuration = (minutes) => {
    const m = Math.max(0, Math.round(minutes));
    if (m < 60) return `${m} phút`;
    const h = Math.floor(m / 60);
    const rest = m % 60;
    return rest ? `${h} giờ ${rest} phút` : `${h} giờ`;
};

export const formatCountdown = (ms) => {
    const totalSeconds = Math.max(0, Math.floor(ms / 1000));
    return `${pad(Math.floor(totalSeconds / 60))}:${pad(totalSeconds % 60)}`;
};

export const formatTimeAgo = (timestamp, now) => {
    const minutes = Math.floor((Number(now) - timestamp) / 60000);
    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    return `${Math.floor(hours / 24)} ngày trước`;
};

// Ẩn bớt số điện thoại trên màn hình để không lộ thông tin khách hàng
export const maskPhone = (phone = '') =>
    phone.length < 7 ? phone : `${phone.slice(0, 4)} *** ${phone.slice(-3)}`;

export const formatPhone = (phone = '') => phone.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');

export const getInitials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();

// ---------- Tìm kiếm (không phân biệt dấu, hoa thường) ----------
export const normalizeText = (text = '') =>
    String(text)
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/#/g, '')
        .trim();

export const matchesKeyword = (fields, keyword) => {
    const key = normalizeText(keyword);
    if (!key) return false;
    const values = fields.filter(Boolean);
    if (values.some((v) => normalizeText(v).includes(key))) return true;
    // Cho phép gõ số điện thoại có dấu cách: "0987 654"
    const digits = keyword.replace(/\D/g, '');
    return digits.length >= 3 && values.some((v) => String(v).replace(/\D/g, '').includes(digits));
};

export const bookingMatches = (booking, keyword) =>
    matchesKeyword([booking.id, booking.customer, booking.phone], keyword);

// ---------- Thanh toán ----------
// Đơn đã hủy thì không còn phải thu tiền
export const getRemaining = (booking) =>
    booking.status === BOOKING_STATUS.DA_HUY ? 0 : Math.max(0, booking.total - booking.paid);

export const getPaymentLabel = (booking) => {
    if (booking.refunded) return 'Đã hoàn tiền';
    if (booking.paid >= booking.total) return 'Đã thanh toán';
    if (booking.status === BOOKING_STATUS.DA_HUY) return 'Không thu (đơn đã hủy)';
    if (booking.paid > 0) return `Đã thu ${formatPrice(booking.paid)}`;
    return 'Chưa thanh toán';
};

// Gợi ý thời gian cho 1 đơn: "Bắt đầu sau 20 phút", "Trễ 10 phút", "Còn 35 phút"...
export const HINT_TONE = {
    ok: 'text-emerald-700',
    warn: 'text-amber-600',
    danger: 'text-red-600',
    muted: 'text-gray-500',
};

export const getTimingHint = (booking, now) => {
    if (booking.status === BOOKING_STATUS.DA_HUY) return { text: 'Đã hủy', tone: 'muted' };
    if (booking.status === BOOKING_STATUS.HOAN_THANH) return { text: 'Đã trả sân', tone: 'muted' };

    const toStart = (getBookingStart(booking) - now) / 60000;
    const toEnd = (getBookingEnd(booking) - now) / 60000;

    if (booking.status === BOOKING_STATUS.DANG_SU_DUNG) {
        if (toEnd > 0) return { text: `Còn ${formatDuration(toEnd)}`, tone: toEnd <= 15 ? 'warn' : 'ok' };
        return { text: `Quá giờ ${formatDuration(-toEnd)}`, tone: 'danger' };
    }
    if (toStart > 24 * 60) return { text: `Ngày ${formatShortDate(booking.dateKey)}`, tone: 'muted' };
    if (toStart > 0) return { text: `Bắt đầu sau ${formatDuration(toStart)}`, tone: toStart <= 30 ? 'warn' : 'muted' };
    if (toEnd > 0) return { text: `Trễ ${formatDuration(-toStart)}`, tone: 'danger' };
    return { text: 'Khách không đến', tone: 'danger' };
};

// ---------- Giá sân (cùng quy tắc với Backend, dùng để hiện giá tạm trên lưới) ----------
// Mỗi phút tính theo khung giá chứa nó. "Ngày thường" áp dụng thứ 2 - thứ 6, "Cuối tuần" áp dụng thứ 7 - Chủ Nhật,
// "Giờ vàng" áp dụng mọi ngày, "Ngày lễ" chưa áp dụng. Khung chồng nhau thì ưu tiên Cuối tuần > Giờ vàng > Ngày thường.
// Phút không thuộc khung nào tính theo giá thuê tham khảo. Số tiền chính xác của đơn luôn lấy từ API báo giá.
const PRICE_PRIORITY = { 'Cuối tuần': 1, 'Giờ vàng': 2, 'Ngày thường': 3 };

const appliesOnDay = (kind, weekend) => {
    if (kind === 'Cuối tuần') return weekend;
    if (kind === 'Ngày thường') return !weekend;
    if (kind === 'Ngày lễ') return false;
    return true;
};

// Tiền thuê sân `court` ngày `dateKey` từ startTime đến endTime ("HH:MM")
export const calcCourtPrice = (court, dateKey, startTime, endTime) => {
    const day = fromDateKey(dateKey).getDay();
    const weekend = day === 0 || day === 6;
    const frames = (court.priceTable ?? [])
        .filter((f) => appliesOnDay(f.kind, weekend))
        .sort((a, b) => (PRICE_PRIORITY[a.kind] ?? 4) - (PRICE_PRIORITY[b.kind] ?? 4));

    const start = toMinutes(startTime);
    const end = toMinutes(endTime);
    let pricePerHourMinutes = 0; // Tổng (đơn giá 1 giờ × số phút)
    for (let minute = start; minute < end; minute += 1) {
        const frame = frames.find((f) => minute >= toMinutes(f.start) && minute < toMinutes(f.end));
        pricePerHourMinutes += frame ? frame.price : court.basePrice;
    }
    return Math.round(pricePerHourMinutes / 60);
};

export const getSlotPrice = (court, dateKey, slotIndex) =>
    calcCourtPrice(court, dateKey, TIME_SLOTS[slotIndex].start, TIME_SLOTS[slotIndex].end);

// Khung giờ có nằm trọn trong giờ mở cửa của cơ sở không
export const isWithinOpeningHours = (court, slotIndex) => {
    if (!court.openTime || !court.closeTime) return true;
    const slot = TIME_SLOTS[slotIndex];
    return toMinutes(slot.start) >= toMinutes(court.openTime) && toMinutes(slot.end) <= toMinutes(court.closeTime);
};

// ---------- Ô trên lưới lịch sân ----------
// Sân đang bảo trì được thể hiện bằng 1 "khối" có dateKey = '*' (áp dụng từ hôm nay trở đi)
export const ANY_DATE = '*';

const isActiveBlock = (block, now) => block.type !== BLOCK_TYPE.GIU_TAM || block.expiresAt > now.getTime();

export const findBookingAt = (bookings, courtId, dateKey, slotIndex) =>
    bookings.find(
        (b) =>
            b.courtId === courtId &&
            b.dateKey === dateKey &&
            b.status !== BOOKING_STATUS.DA_HUY &&
            b.slotIndexes.includes(slotIndex)
    );

export const findBlockAt = (blocks, courtId, dateKey, slotIndex, now) =>
    blocks.find(
        (b) =>
            b.courtId === courtId &&
            (b.dateKey === dateKey || (b.dateKey === ANY_DATE && dateKey >= toDateKey(now))) &&
            b.slotIndexes.includes(slotIndex) &&
            isActiveBlock(b, now)
    );

// Trả về { status, booking?, block?, price? } cho ô (sân, khung giờ, ngày)
export const resolveCell = (court, slotIndex, dateKey, bookings, blocks, now) => {
    const booking = findBookingAt(bookings, court.id, dateKey, slotIndex);
    if (booking) {
        if (booking.status === BOOKING_STATUS.DANG_SU_DUNG) return { status: SLOT_STATUS.DANG_SU_DUNG, booking };
        if (booking.status === BOOKING_STATUS.HOAN_THANH) return { status: SLOT_STATUS.HOAN_THANH, booking };
        return { status: SLOT_STATUS.DAT_TRUOC, booking };
    }
    if (!isWithinOpeningHours(court, slotIndex)) return { status: SLOT_STATUS.NGOAI_GIO };

    const block = findBlockAt(blocks, court.id, dateKey, slotIndex, now);
    if (block) return { status: block.type, block };

    const price = getSlotPrice(court, dateKey, slotIndex);
    const status = isSlotPast(dateKey, slotIndex, now) ? SLOT_STATUS.DA_QUA : SLOT_STATUS.TRONG;
    return { status, price };
};
