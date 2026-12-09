// ===== Tiện ích ngày giờ, định dạng số & tìm kiếm cho phân hệ Chủ sân =====

export const pad = (n) => String(n).padStart(2, '0');

export const toDateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const addDays = (date, n) => {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
};

export const addMinutes = (date, n) => new Date(date.getTime() + n * 60000);

export const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

export const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();

// Thứ Hai của tuần chứa ngày `date`
export const startOfWeek = (date) => {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return d;
};

export const WEEKDAY_LABELS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
export const WEEKDAY_SHORT = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

export const formatDate = (value) => {
    const d = new Date(value);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export const formatShortDate = (value) => {
    const d = new Date(value);
    return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

export const formatTime = (value) => {
    const d = new Date(value);
    return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const formatDateTime = (value) => `${formatTime(value)} · ${formatShortDate(value)}`;

export const formatTimeAgo = (timestamp, now) => {
    const minutes = Math.floor((Number(now) - timestamp) / 60000);
    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} giờ trước`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} ngày trước`;
    return formatDate(timestamp);
};

// Nhãn ngày tương đối: "Hôm nay", "Mai", "Hôm qua" hoặc dd/mm
export const relativeDayLabel = (date, now) => {
    if (isSameDay(date, now)) return 'Hôm nay';
    if (isSameDay(date, addDays(now, 1))) return 'Mai';
    if (isSameDay(date, addDays(now, -1))) return 'Hôm qua';
    return formatShortDate(date);
};

// ---------- Tiền ----------
export const formatVnd = (value) => `${Math.round(value).toLocaleString('vi-VN')}đ`;

// 142.8 -> "142.8tr" (đơn vị triệu đồng, giữ tối đa 2 chữ số thập phân như bản thiết kế)
export const formatMillions = (millions, unit = 'tr') => `${Number(millions.toFixed(2))}${unit}`;

export const millionsToVnd = (millions) => Math.round(millions * 1000) * 1000;

// ---------- Thông tin cá nhân ----------
export const maskPhone = (phone = '') => (phone.length < 7 ? phone : `${phone.slice(0, 4)} *** ${phone.slice(-3)}`);

export const formatPhone = (phone = '') => phone.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');

export const maskAccountNumber = (value = '') => (value.length <= 4 ? value : `**** **** ${value.slice(-4)}`);

export const getInitials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(-2)
        .map((word) => word[0])
        .join('')
        .toUpperCase();

// ---------- Tìm kiếm không dấu ----------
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
    if (!key) return true;
    return fields.filter(Boolean).some((value) => normalizeText(value).includes(key));
};

// ---------- Số giả ngẫu nhiên ổn định (cùng đầu vào -> cùng kết quả) ----------
export const hashUnit = (text) => {
    let h = 2166136261;
    for (const ch of text) {
        h ^= ch.charCodeAt(0);
        h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
};

// Chuỗi `length` chữ số giả ngẫu nhiên, ổn định theo chuỗi gốc (dùng cho số điện thoại mẫu)
export const hashDigits = (text, length) => {
    let out = '';
    for (let i = 0; out.length < length; i += 1) out += String(Math.floor(hashUnit(`${text}#${i}`) * 10000)).padStart(4, '0');
    return out.slice(0, length);
};

// Làm tròn một dãy số sao cho tổng sau làm tròn bằng tổng gốc đã làm tròn
export const roundPreservingSum = (values) => {
    const target = Math.round(values.reduce((sum, v) => sum + v, 0));
    const floors = values.map(Math.floor);
    let remainder = target - floors.reduce((sum, v) => sum + v, 0);
    const order = values.map((v, i) => ({ i, frac: v - Math.floor(v) })).sort((a, b) => b.frac - a.frac);
    const result = [...floors];
    for (const { i } of order) {
        if (remainder <= 0) break;
        result[i] += 1;
        remainder -= 1;
    }
    return result;
};
