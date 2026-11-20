// ===== Lịch sân & đơn đặt của phân hệ Nhân viên =====
// Dữ liệu trong file là DỮ LIỆU MẪU để dựng giao diện. Khi có API Backend,
// thay createSeedData() bằng lời gọi axios và giữ nguyên các hàm tiện ích.

// ---------- Danh mục ----------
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
];

// Trạng thái hiển thị của 1 ô trên lưới lịch sân
export const SLOT_STATUS = {
    TRONG: 'trong',
    DA_QUA: 'da_qua',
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
    { key: SLOT_STATUS.GIU_TAM, label: 'Giữ tạm (10p)', dot: 'bg-[#C3CCDA]' },
    { key: SLOT_STATUS.BAO_TRI, label: 'Bảo trì / Khóa', dot: 'bg-[#C81E1E]' },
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

export const PAYMENT_METHODS = [
    { key: 'tien_mat', label: 'Tiền mặt' },
    { key: 'chuyen_khoan', label: 'Chuyển khoản' },
    { key: 'qr', label: 'Quét QR' },
];

export const PAYMENT_METHOD_LABEL = Object.fromEntries(PAYMENT_METHODS.map((m) => [m.key, m.label]));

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

// slotIndexes của đơn luôn được sắp xếp tăng dần
export const getBookingStart = (booking) => getSlotStart(booking.dateKey, booking.slotIndexes[0]);
export const getBookingEnd = (booking) =>
    getSlotEnd(booking.dateKey, booking.slotIndexes[booking.slotIndexes.length - 1]);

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
export const getRemaining = (booking) => Math.max(0, booking.total - booking.paid);

export const getPaymentLabel = (booking) => {
    if (booking.fixed && booking.status === BOOKING_STATUS.CHO_NHAN_SAN) return 'Cố định tháng';
    if (booking.paid >= booking.total) return 'Đã thanh toán';
    if (booking.paid > 0) return `Đã cọc ${Math.round((booking.paid / booking.total) * 100)}%`;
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

// ---------- Ô trên lưới lịch sân ----------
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
            b.dateKey === dateKey &&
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
    const block = findBlockAt(blocks, court.id, dateKey, slotIndex, now);
    if (block) return { status: block.type, block };

    const status = isSlotPast(dateKey, slotIndex, now) ? SLOT_STATUS.DA_QUA : SLOT_STATUS.TRONG;
    return { status, price: court.prices[slotIndex] };
};

// ---------- Dữ liệu mẫu ----------
const k = (...values) => values.map((v) => v * 1000);

const COURTS = [
    { id: 'A1', name: 'Sân Bóng 7 - A1', description: 'Có FIFA Star 2 • Đèn LED', type: 'san7', prices: k(350, 350, 400, 400, 450, 550, 600, 650, 600, 500, 350) },
    { id: 'A2', name: 'Sân Bóng 7 - A2', description: 'Cỏ nhân tạo • Có khán đài', type: 'san7', prices: k(350, 350, 400, 400, 450, 550, 600, 650, 600, 500, 350) },
    { id: 'A3', name: 'Sân Bóng 7 - A3', description: 'Sân ngoài trời • Đèn LED', type: 'san7', prices: k(350, 350, 400, 400, 450, 550, 550, 600, 600, 500, 350) },
    { id: 'A4', name: 'Sân Bóng 7 - A4', description: 'Sân ngoài trời • Mặt cỏ mới', type: 'san7', prices: k(350, 350, 400, 400, 450, 550, 550, 600, 600, 500, 350) },
    { id: 'B1', name: 'Sân Bóng 5 - B1', description: 'Sân trong nhà • Có lưới chắn nóc', type: 'san5', prices: k(250, 250, 300, 300, 300, 350, 400, 450, 400, 350, 250) },
    { id: 'B2', name: 'Sân Bóng 5 - B2', description: 'Sân ngoài trời • Mặt sân chuẩn', type: 'san5', prices: k(250, 250, 300, 300, 300, 350, 400, 450, 450, 350, 250) },
    { id: 'C1', name: 'Cầu Lông - C1', description: 'Thảm Yonex Court Mats', type: 'caulong', prices: k(100, 120, 120, 120, 150, 150, 160, 180, 160, 120, 100) },
    { id: 'C2', name: 'Cầu Lông - C2', description: 'Thảm Yonex Court Mats', type: 'caulong', prices: k(100, 100, 120, 120, 150, 150, 160, 180, 160, 120, 100) },
    { id: 'C3', name: 'Cầu Lông - C3', description: 'Thảm PVC tiêu chuẩn', type: 'caulong', prices: k(100, 100, 120, 120, 150, 150, 150, 160, 160, 120, 100) },
    { id: 'C4', name: 'Cầu Lông - C4', description: 'Thảm PVC tiêu chuẩn', type: 'caulong', prices: k(100, 100, 120, 120, 150, 150, 150, 160, 160, 120, 100) },
    { id: 'D1', name: 'Pickleball - D1', description: 'Sân ngoài trời cao cấp', type: 'pickleball', prices: k(150, 150, 180, 180, 180, 200, 220, 250, 220, 180, 150) },
    { id: 'D2', name: 'Pickleball - D2', description: 'Sân ngoài trời cao cấp', type: 'pickleball', prices: k(150, 150, 180, 180, 180, 200, 200, 250, 220, 180, 150) },
];

// slots: chỉ số khung giờ (0 = 06:00 ... 7 = 18:30). paid: tỉ lệ đã thanh toán. day: lệch ngày so với hôm nay.
const BOOKING_SEEDS = [
    { id: 'SHB-061', courtId: 'A1', slots: [7], customer: 'Nguyễn Văn Minh', phone: '0987654321', source: 'web', paid: 1, day: -1 },
    { id: 'SHB-064', courtId: 'C2', slots: [6], customer: 'Chị Lan Hương', phone: '0909666000', source: 'app', paid: 1, day: -1 },
    { id: 'SHB-066', courtId: 'B1', slots: [8], customer: 'FC IT Vui', phone: '0903555444', source: 'app', paid: 1, day: -1 },
    { id: 'SHB-072', courtId: 'C1', slots: [0], customer: 'Anh Tuấn Anh', phone: '0904111000', source: 'dien_thoai', paid: 1, fixed: true },
    { id: 'SHB-075', courtId: 'D1', slots: [1], customer: 'CLB PickleHN', phone: '0920888000', source: 'app', paid: 1 },
    { id: 'SHB-078', courtId: 'B2', slots: [4, 5], customer: 'Trường THCS Dịch Vọng', phone: '0243111222', source: 'dien_thoai', paid: 1, activity: 'Ngoại khóa thể thao' },
    { id: 'SHB-080', courtId: 'D1', slots: [6], customer: 'Bác Sơn', phone: '0921999000', source: 'tai_quay', paid: 0.5 },
    { id: 'SHB-081', courtId: 'A1', slots: [2], customer: 'Lê Quang Huy', phone: '0905123456', source: 'app', paid: 0 },
    { id: 'SHB-082', courtId: 'C2', slots: [6], customer: 'Chị Lan Hương', phone: '0909666000', source: 'app', paid: 1 },
    { id: 'SHB-083', courtId: 'B1', slots: [6], customer: 'Lớp đào tạo hè', phone: '0901999888', source: 'dien_thoai', paid: 1, activity: 'Năng khiếu U12', fixed: true },
    { id: 'SHB-084', courtId: 'A1', slots: [6], customer: 'FC Sunrise', phone: '0912888111', source: 'app', paid: 0.5 },
    { id: 'SHB-085', courtId: 'C1', slots: [5], customer: 'Chị Mai', phone: '0905222000', source: 'web', paid: 1 },
    { id: 'SHB-086', courtId: 'A2', slots: [6], customer: 'FC Mỹ Đình', phone: '0977222333', source: 'app', paid: 1 },
    { id: 'SHB-087', courtId: 'C1', slots: [6], customer: 'Nhóm Văn Phòng', phone: '0906333000', source: 'tai_quay', paid: 1 },
    { id: 'SHB-088', courtId: 'C1', slots: [7], customer: 'Giải Phong Trào', phone: '0907444000', source: 'dien_thoai', paid: 1, activity: 'Đang thi đấu' },
    { id: 'SHB-089', courtId: 'A1', slots: [7], customer: 'Nguyễn Văn Minh', phone: '0987654321', source: 'web', paid: 0.5, activity: 'Đá giao hữu' },
    { id: 'SHB-090', courtId: 'A2', slots: [7], customer: 'Công ty Viettech', phone: '0966333444', source: 'web', paid: 1, activity: 'Giao hữu nội bộ' },
    { id: 'SHB-091', courtId: 'B1', slots: [7], customer: 'CLB Kỹ Năng', phone: '0902777666', source: 'app', paid: 1, activity: 'Tập kỹ thuật' },
    { id: 'SHB-092', courtId: 'A1', slots: [8], customer: 'Đội bóng Hà Đông', phone: '0934111222', source: 'dien_thoai', paid: 0 },
    { id: 'SHB-093', courtId: 'C2', slots: [7], customer: 'Giải Phong Trào', phone: '0907444000', source: 'dien_thoai', paid: 1, activity: 'Đang thi đấu' },
    { id: 'SHB-094', courtId: 'B1', slots: [8], customer: 'FC IT Vui', phone: '0903555444', source: 'app', paid: 0 },
    { id: 'SHB-095', courtId: 'C1', slots: [8], customer: 'Anh Đức', phone: '0908555000', source: 'app', paid: 0 },
    { id: 'SHB-096', courtId: 'D1', slots: [7], customer: 'Dinker Club', phone: '0922000111', source: 'app', paid: 0.5, activity: 'Đang chơi' },
    { id: 'SHB-097', courtId: 'D2', slots: [8], customer: 'Anh Khoa', phone: '0924222333', source: 'web', paid: 1 },
    { id: 'SHB-098', courtId: 'D1', slots: [8], customer: 'Hoàng Nam', phone: '0923111222', source: 'app', paid: 0 },
    { id: 'SHB-099', courtId: 'A2', slots: [8], customer: 'FC Cầu Giấy', phone: '0911444555', source: 'app', paid: 0.5 },
    // Khách đặt nhưng chưa tới -> minh họa trạng thái "Trễ"
    { id: 'SHB-100', courtId: 'C3', slots: [7], customer: 'Anh Phong', phone: '0919777000', source: 'app', paid: 0.5, notArrived: true },
    { id: 'SHB-101', courtId: 'A1', slots: [7], customer: 'Nguyễn Văn Minh', phone: '0987654321', source: 'web', paid: 0.5, day: 1 },
    { id: 'SHB-102', courtId: 'B2', slots: [8, 9], customer: 'FC IT Vui', phone: '0903555444', source: 'app', paid: 0, day: 1 },
    { id: 'SHB-103', courtId: 'C2', slots: [6], customer: 'Chị Lan Hương', phone: '0909666000', source: 'app', paid: 1, day: 1 },
    { id: 'SHB-104', courtId: 'D1', slots: [7], customer: 'Dinker Club', phone: '0922000111', source: 'app', paid: 0.5, day: 1 },
    { id: 'SHB-105', courtId: 'A2', slots: [8], customer: 'FC Mỹ Đình', phone: '0977222333', source: 'app', paid: 1, day: 1 },
];

const BLOCK_SEEDS = [
    { courtId: 'A1', slots: [4], type: BLOCK_TYPE.BAO_TRI, note: 'Thay dàn bóng' },
    { courtId: 'A4', slots: [0, 1], type: BLOCK_TYPE.BAO_TRI, note: 'Phun nước tưới cỏ' },
    { courtId: 'D2', slots: [4, 5], type: BLOCK_TYPE.KHOA, note: 'Huấn luyện viên' },
];

// Đơn & giữ chỗ bám theo GIỜ HIỆN TẠI để màn hình luôn có sân đang chơi, khách sắp đến
// dù mở ứng dụng lúc nào. offset: 0 = khung hiện tại, 1 = khung kế tiếp...
// (Ô nào đã có đơn/khóa thì bỏ qua để không trùng lịch.)
const LIVE_BOOKING_SEEDS = [
    { id: 'SHB-106', courtId: 'A3', offset: 0, customer: 'FC Thanh Xuân', phone: '0945123789', source: 'app', paid: 1, activity: 'Đá giao hữu' },
    { id: 'SHB-107', courtId: 'C4', offset: 0, customer: 'Chị Thảo', phone: '0916789123', source: 'app', paid: 1, activity: 'Đánh đôi' },
    { id: 'SHB-108', courtId: 'A2', offset: 0, customer: 'Nhóm Kỹ sư Vin', phone: '0961234567', source: 'web', paid: 0.5, activity: 'Đá phủi' },
    { id: 'SHB-109', courtId: 'D2', offset: 0, customer: 'Anh Long', phone: '0932456789', source: 'tai_quay', paid: 0, notArrived: true },
    { id: 'SHB-110', courtId: 'A4', offset: 1, customer: 'FC Hoàng Mai', phone: '0978654321', source: 'dien_thoai', paid: 0 },
    { id: 'SHB-111', courtId: 'C3', offset: 1, customer: 'CLB Cầu lông Mỹ Đình', phone: '0904567890', source: 'app', paid: 0.5 },
    { id: 'SHB-112', courtId: 'B1', offset: 1, customer: 'Nguyễn Văn Minh', phone: '0987654321', source: 'web', paid: 0.5 },
    { id: 'SHB-113', courtId: 'D1', offset: 2, customer: 'Dinker Club', phone: '0922000111', source: 'app', paid: 1 },
];

const LIVE_HOLD_SEEDS = [
    { courtId: 'B2', offset: 0, customer: 'Khách Web App', phone: '0912345678', channel: 'Web App', holdMinutes: 8 },
    { courtId: 'A3', offset: 1, customer: 'Khách vãng lai', phone: '0938555666', channel: 'Website', holdMinutes: 6 },
];

// Khung giờ làm mốc: khung đang diễn ra, hoặc khung sắp tới nếu đang ngoài giờ
const getAnchorSlotIndex = (now) => {
    const current = getCurrentSlotIndex(now);
    if (current >= 0) return current;
    const minutes = now.getHours() * 60 + now.getMinutes();
    return TIME_SLOTS.findIndex((s) => toMinutes(s.start) > minutes);
};

// Tạo dữ liệu mẫu theo thời điểm hiện tại: đơn đã qua giờ -> hoàn thành,
// đơn đang trong khung giờ -> đang sử dụng, còn lại -> chờ nhận sân.
export const createSeedData = (now) => {
    const nowMs = now.getTime();
    const todayKey = toDateKey(now);
    const anchor = getAnchorSlotIndex(now);

    const buildBooking = (seed, dateKey, slots) => {
        const court = COURTS.find((c) => c.id === seed.courtId);
        const slotIndexes = [...slots].sort((a, b) => a - b);
        const total = slotIndexes.reduce((sum, i) => sum + court.prices[i], 0);
        const booking = {
            id: seed.id,
            code: `#${seed.id}`,
            courtId: seed.courtId,
            dateKey,
            slotIndexes,
            customer: seed.customer,
            phone: seed.phone,
            source: seed.source,
            activity: seed.activity ?? '',
            fixed: Boolean(seed.fixed),
            note: '',
            subtotal: total,
            discount: 0,
            total,
            paid: Math.round((total * (seed.paid ?? 0)) / 1000) * 1000,
            status: BOOKING_STATUS.CHO_NHAN_SAN,
            createdAt: nowMs - 2 * 86400000,
        };
        const start = getBookingStart(booking);
        const end = getBookingEnd(booking);
        if (end <= now) {
            return { ...booking, status: BOOKING_STATUS.HOAN_THANH, paid: total, checkedInAt: start.getTime(), finishedAt: end.getTime() };
        }
        if (start <= now && !seed.notArrived) {
            return { ...booking, status: BOOKING_STATUS.DANG_SU_DUNG, checkedInAt: start.getTime() + 5 * 60000 };
        }
        return booking;
    };

    const bookings = BOOKING_SEEDS.map((seed) => buildBooking(seed, toDateKey(addDays(now, seed.day ?? 0)), seed.slots));

    const blocks = BLOCK_SEEDS.map((seed, index) => ({
        id: `BL-${index + 1}`,
        courtId: seed.courtId,
        dateKey: todayKey,
        slotIndexes: seed.slots,
        type: seed.type,
        note: seed.note,
        customer: '',
        phone: '',
        channel: '',
        expiresAt: null,
        createdAt: nowMs,
    }));

    const isOccupied = (courtId, slotIndex) =>
        Boolean(findBookingAt(bookings, courtId, todayKey, slotIndex) || findBlockAt(blocks, courtId, todayKey, slotIndex, now));
    const liveSlot = (seed) => {
        const slotIndex = anchor + seed.offset;
        const valid = anchor >= 0 && slotIndex < TIME_SLOTS.length && !isOccupied(seed.courtId, slotIndex);
        return valid ? slotIndex : -1;
    };

    LIVE_BOOKING_SEEDS.forEach((seed) => {
        const slotIndex = liveSlot(seed);
        if (slotIndex >= 0) bookings.push(buildBooking(seed, todayKey, [slotIndex]));
    });

    LIVE_HOLD_SEEDS.forEach((seed) => {
        const slotIndex = liveSlot(seed);
        if (slotIndex < 0) return;
        blocks.push({
            id: `BL-${blocks.length + 1}`,
            courtId: seed.courtId,
            dateKey: todayKey,
            slotIndexes: [slotIndex],
            type: BLOCK_TYPE.GIU_TAM,
            note: 'Chờ khách thanh toán online',
            customer: seed.customer,
            phone: seed.phone,
            channel: seed.channel,
            expiresAt: nowMs + seed.holdMinutes * 60000,
            createdAt: nowMs,
        });
    });

    return { courts: COURTS, bookings, blocks };
};
