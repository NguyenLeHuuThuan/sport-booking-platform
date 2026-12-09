// ===== Vận hành: ca làm việc, sự cố sân =====
import { addDays, atTime, displayTime, isSameDay, toDateKey, toMinutes } from './scheduleServiceStaff';

// ---------- Ca làm việc ----------
export const SHIFTS = [
    { key: 'sang', name: 'Ca Sáng', start: '06:00', end: '14:00' },
    { key: 'chieu', name: 'Ca Chiều', start: '14:00', end: '22:00' },
    { key: 'dem', name: 'Ca Đêm', start: '22:00', end: '24:00' },
];

// Ca đang diễn ra theo giờ hiện tại (trước 06:00 tính là chờ vào Ca Sáng)
export const getCurrentShift = (now) => {
    const minutes = now.getHours() * 60 + now.getMinutes();
    return SHIFTS.find((s) => minutes >= toMinutes(s.start) && minutes < toMinutes(s.end)) ?? SHIFTS[0];
};

// Đọc ca trực lưu trong CSDL, ví dụ "Ca sáng (06:00 - 14:00)" -> { name: 'Ca sáng', start: '06:00', end: '14:00' }.
// Không đọc được giờ thì trả về null.
export const parseShiftText = (text = '') => {
    const match = /^(.*?)\s*\((\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})\)/.exec(text);
    if (!match) return null;
    const pad = (hhmm) => hhmm.padStart(5, '0');
    const end = pad(match[3]) === '00:00' ? '24:00' : pad(match[3]);
    return { key: 'csdl', name: match[1] || 'Ca trực', start: pad(match[2]), end };
};

// Ca của nhân viên: ưu tiên ca trực trong hồ sơ, nếu không có thì đoán theo giờ hiện tại
export const getStaffShift = (staff, now) => parseShiftText(staff?.shiftText) ?? getCurrentShift(now);

export const getShiftRange = (shift, now) => {
    const key = toDateKey(now);
    return { start: atTime(key, shift.start), end: atTime(key, shift.end) };
};

export const formatShiftLabel = (shift) => `${shift.name} (${shift.start} - ${displayTime(shift.end)})`;

// Lịch làm việc trong tuần (Thứ Hai -> Chủ Nhật).
// CSDL chỉ lưu 1 ca trực cố định cho mỗi nhân viên (chưa có bảng lịch ca theo tuần) nên ngày nào cũng là ca đó.
export const createWeekPlan = (now, shift) => {
    const monday = addDays(now, -((now.getDay() + 6) % 7));
    return Array.from({ length: 7 }, (_, i) => {
        const date = addDays(monday, i);
        return { date, dateKey: toDateKey(date), isToday: isSameDay(date, now), shift };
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

