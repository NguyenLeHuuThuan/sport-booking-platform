import { useEffect, useState } from 'react';
import {
    MapPin,
    Mail,
    ScanLine,
    CirclePlus,
    Banknote,
    Landmark,
    QrCode,
    History,
    ClipboardCheck,
    KeyRound,
    Eye,
    EyeOff,
    CalendarDays,
    Wallet,
    CircleCheck,
    TriangleAlert,
    LogOut,
    Ban,
    Lock,
    LockOpen,
    Phone,
} from 'lucide-react';
import StatCardStaff from '../components/StatCardStaff';
import { BTN, CARD, INPUT, LABEL } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { authService } from '../../auth/services/authService';
import {
    PAYMENT_METHODS,
    WEEKDAYS_SHORT,
    formatDuration,
    formatPrice,
    formatTime,
    formatTimeAgo,
    getInitials,
    toDateKey,
} from '../services/scheduleServiceStaff';
import { createWeekPlan, formatShiftLabel, getShiftRange, getStaffShift } from '../services/operationsServiceStaff';

const ACTIVITY_STYLE = {
    checkin: { icon: ScanLine, cls: 'bg-[#E8F3EC] text-[#146C43]' },
    payment: { icon: Wallet, cls: 'bg-amber-50 text-amber-600' },
    create: { icon: CirclePlus, cls: 'bg-sky-50 text-sky-600' },
    finish: { icon: LogOut, cls: 'bg-slate-100 text-slate-600' },
    cancel: { icon: Ban, cls: 'bg-red-50 text-red-600' },
    block: { icon: Lock, cls: 'bg-red-50 text-red-600' },
    unblock: { icon: LockOpen, cls: 'bg-[#E8F3EC] text-[#146C43]' },
    incident: { icon: TriangleAlert, cls: 'bg-amber-50 text-amber-600' },
    handover: { icon: ClipboardCheck, cls: 'bg-violet-50 text-violet-600' },
};

const METHOD_ICON = { tien_mat: Banknote, chuyen_khoan: Landmark, qr: QrCode };

const STRENGTH_LEVELS = [
    { label: 'Rất yếu', cls: 'bg-red-500' },
    { label: 'Yếu', cls: 'bg-red-400' },
    { label: 'Trung bình', cls: 'bg-amber-400' },
    { label: 'Mạnh', cls: 'bg-emerald-500' },
    { label: 'Rất mạnh', cls: 'bg-[#146C43]' },
];

const getPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
};

// Che bớt email trên màn hình quầy: nhanvien@sporthub.vn -> nh***@sporthub.vn
const maskEmail = (email) => {
    const [name, domain] = email.split('@');
    if (!domain) return email;
    return `${name.slice(0, 2)}***@${domain}`;
};

const SectionTitle = ({ icon: Icon, title, extra }) => (
    <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
            <Icon className="w-4 h-4 text-[#146C43]" />
            <h2 className="text-[15px] font-semibold text-gray-900">{title}</h2>
        </div>
        {extra}
    </div>
);

const PASSWORD_FIELDS = [
    { key: 'current', label: 'Mật khẩu hiện tại', autoComplete: 'current-password' },
    { key: 'next', label: 'Mật khẩu mới', autoComplete: 'new-password' },
    { key: 'confirm', label: 'Nhập lại mật khẩu mới', autoComplete: 'new-password' },
];

const ChangePasswordCard = () => {
    const { pushToast } = useStaffData();
    const [form, setForm] = useState({ current: '', next: '', confirm: '' });
    const [show, setShow] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const strength = getPasswordStrength(form.next);

    const handleSubmit = async (e) => {
        e.preventDefault();
        let message = '';
        if (!form.current) message = 'Vui lòng nhập mật khẩu hiện tại.';
        else if (form.next.length < 8 || !/\d/.test(form.next) || !/[A-Za-z]/.test(form.next))
            message = 'Mật khẩu mới cần tối thiểu 8 ký tự, gồm cả chữ và số.';
        else if (form.next === form.current) message = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
        else if (form.next !== form.confirm) message = 'Xác nhận mật khẩu không khớp.';
        setError(message);
        if (message) return;

        setLoading(true);
        try {
            const res = await authService.changePassword({ currentPassword: form.current, newPassword: form.next });
            pushToast(res?.message || 'Đổi mật khẩu thành công');
            setForm({ current: '', next: '', confirm: '' });
        } catch (err) {
            setError(err.message || 'Không thể đổi mật khẩu.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className={`${CARD} p-5`}>
            <SectionTitle icon={KeyRound} title="Bảo mật tài khoản" />
            <p className="text-xs text-gray-500 mt-1">Không chia sẻ mật khẩu cho người khác, kể cả đồng nghiệp cùng ca.</p>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3" autoComplete="off">
                {PASSWORD_FIELDS.map((field) => (
                    <div key={field.key}>
                        <label htmlFor={`pw-${field.key}`} className={LABEL}>
                            {field.label}
                        </label>
                        <input
                            id={`pw-${field.key}`}
                            type={show ? 'text' : 'password'}
                            autoComplete={field.autoComplete}
                            value={form[field.key]}
                            onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                            className={INPUT}
                        />
                        {field.key === 'next' && form.next && (
                            <div className="mt-2 flex items-center gap-2">
                                <div className="flex-1 grid grid-cols-4 gap-1">
                                    {[1, 2, 3, 4].map((level) => (
                                        <span
                                            key={level}
                                            className={`h-1.5 rounded-full ${strength >= level ? STRENGTH_LEVELS[strength].cls : 'bg-gray-200'}`}
                                        />
                                    ))}
                                </div>
                                <span className="text-[11px] font-medium text-gray-600 w-16 text-right">{STRENGTH_LEVELS[strength].label}</span>
                            </div>
                        )}
                    </div>
                ))}

                {error && <p className="text-xs font-medium text-red-600">{error}</p>}

                <div className="flex items-center justify-between pt-1">
                    <button type="button" onClick={() => setShow((s) => !s)} className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900">
                        {show ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        {show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    </button>
                    <button type="submit" disabled={loading} className={BTN.primary}>
                        {loading ? 'Đang lưu...' : 'Đổi mật khẩu'}
                    </button>
                </div>
            </form>
        </section>
    );
};

const ProfilePageStaff = () => {
    const { staff, payments, activities, handover, loadBookings, confirmHandover, pushToast } = useStaffData();
    const now = useNow(30000);
    const [handoverNote, setHandoverNote] = useState('');
    const todayKey = toDateKey(now);

    // Số liệu trong ca được tính từ các đơn hôm nay (check-in, trả sân, thu tiền)
    useEffect(() => {
        loadBookings(todayKey).catch((error) => pushToast(error.message, 'error'));
    }, [todayKey, loadBookings, pushToast]);

    const shift = getStaffShift(staff, now);
    const { start, end } = getShiftRange(shift, now);
    const startMs = start.getTime();
    const endMs = end.getTime();
    const nowMs = now.getTime();
    const inShift = nowMs >= startMs && nowMs < endMs;
    const progress = Math.min(100, Math.max(0, ((nowMs - startMs) / (endMs - startMs)) * 100));

    const shiftPayments = payments.filter((p) => p.at >= startMs);
    const byMethod = PAYMENT_METHODS.map((m) => {
        const items = shiftPayments.filter((p) => p.method === m.key);
        return { ...m, count: items.length, total: items.reduce((sum, p) => sum + p.amount, 0) };
    });
    const totalCollected = byMethod.reduce((sum, m) => sum + m.total, 0);
    const cash = byMethod.find((m) => m.key === 'tien_mat')?.total ?? 0;

    const shiftActivities = activities.filter((a) => a.at >= startMs);
    const checkinCount = shiftActivities.filter((a) => a.type === 'checkin').length;
    const createdCount = shiftActivities.filter((a) => a.type === 'create').length;
    const weekPlan = createWeekPlan(now, shift);

    let shiftHint = 'Ca làm đã kết thúc';
    if (inShift) shiftHint = `Còn ${formatDuration((endMs - nowMs) / 60000)} đến hết ca`;
    else if (nowMs < startMs) shiftHint = `Vào ca sau ${formatDuration((startMs - nowMs) / 60000)}`;

    const handleHandover = () => {
        confirmHandover(handoverNote.trim());
        pushToast('Đã xác nhận bàn giao ca');
    };

    return (
        <div className="space-y-4">
            {/* Thẻ nhân viên & ca làm */}
            <section className="rounded-2xl overflow-hidden shadow-sm bg-linear-to-r from-[#146C43] to-[#1F8F5A] text-white">
                <div className="px-6 py-6 flex flex-wrap items-center gap-5">
                    <div className="w-16 h-16 rounded-2xl bg-white/15 ring-1 ring-white/30 flex items-center justify-center text-xl font-semibold shrink-0">
                        {getInitials(staff.name)}
                    </div>
                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h1 className="text-xl font-semibold">{staff.name}</h1>
                            {staff.code && <span className="text-[11px] font-semibold bg-white/15 px-2 py-0.5 rounded-md">{staff.code}</span>}
                        </div>
                        <p className="text-sm text-white/80 mt-0.5">{staff.role || 'Nhân viên Vận hành & Lễ tân'}</p>
                        <div className="flex flex-wrap gap-x-5 gap-y-1 mt-2 text-xs text-white/80">
                            {staff.facility && (
                                <span className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5" /> {staff.facility.name}
                                    {staff.facility.address && ` (${staff.facility.address})`}
                                </span>
                            )}
                            {staff.email && (
                                <span className="flex items-center gap-1.5">
                                    <Mail className="w-3.5 h-3.5" /> {maskEmail(staff.email)}
                                </span>
                            )}
                            {staff.facility?.hotline && (
                                <span className="flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5" /> Hotline cơ sở {staff.facility.hotline}
                                </span>
                            )}
                        </div>
                    </div>
                    <div className="w-full sm:w-80 rounded-xl bg-white/10 ring-1 ring-white/20 p-4">
                        <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold">{formatShiftLabel(shift)}</span>
                            <span className="flex items-center gap-1.5 shrink-0">
                                <span className={`w-2 h-2 rounded-full ${inShift ? 'bg-emerald-300' : 'bg-white/40'}`} />
                                {inShift ? 'Đang trong ca' : 'Ngoài ca'}
                            </span>
                        </div>
                        <div className="mt-3 h-2 rounded-full bg-white/20 overflow-hidden">
                            <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
                        </div>
                        <p className="mt-2 text-[11px] text-white/80">{shiftHint}</p>
                    </div>
                </div>
            </section>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCardStaff icon={ScanLine} label="Check-in trong ca" value={checkinCount} hint="Lượt khách đã nhận sân" tone="green" />
                <StatCardStaff icon={CirclePlus} label="Đơn tạo tại quầy" value={createdCount} hint="Trong ca hiện tại" tone="blue" />
                <StatCardStaff icon={Banknote} label="Tiền mặt đang giữ" value={formatPrice(cash)} hint="Cần bàn giao cuối ca" tone="amber" />
                <StatCardStaff icon={Wallet} label="Tổng đã thu trong ca" value={formatPrice(totalCollected)} hint={`${shiftPayments.length} giao dịch`} tone="slate" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_420px] gap-4 items-start">
                <div className="space-y-4 min-w-0">
                    {/* Nhật ký hoạt động */}
                    <section className={`${CARD} p-5`}>
                        <SectionTitle
                            icon={History}
                            title="Nhật ký hoạt động trong ca"
                            extra={<span className="text-xs text-gray-500">{shiftActivities.length} hoạt động</span>}
                        />
                        {shiftActivities.length === 0 ? (
                            <p className="mt-4 text-sm text-gray-500">Chưa có hoạt động nào trong ca này.</p>
                        ) : (
                            <ol className="mt-4 relative space-y-4 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-px before:bg-gray-100">
                                {shiftActivities.slice(0, 10).map((a) => {
                                    const style = ACTIVITY_STYLE[a.type] ?? ACTIVITY_STYLE.checkin;
                                    const Icon = style.icon;
                                    return (
                                        <li key={a.id} className="relative flex items-start gap-3">
                                            <span className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center shrink-0 ring-4 ring-white ${style.cls}`}>
                                                <Icon className="w-4 h-4" />
                                            </span>
                                            <div className="min-w-0 pt-1">
                                                <p className="text-sm text-gray-800">{a.text}</p>
                                                <p className="text-[11px] text-gray-500 mt-0.5">
                                                    {formatTime(a.at)} · {formatTimeAgo(a.at, now)}
                                                </p>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </section>

                    <ChangePasswordCard />
                </div>

                <div className="space-y-4">
                    {/* Lịch làm việc tuần */}
                    <section className={`${CARD} p-5`}>
                        <SectionTitle icon={CalendarDays} title="Lịch làm việc tuần này" />
                        <div className="mt-4 grid grid-cols-7 gap-1.5">
                            {weekPlan.map((day) => (
                                <div
                                    key={day.dateKey}
                                    className={`rounded-xl px-1 py-2 text-center ${day.isToday
                                        ? 'bg-[#146C43] text-white'
                                        : day.shift
                                            ? 'bg-[#F3F6FA] text-gray-900'
                                            : 'border border-dashed border-gray-200 text-gray-400'
                                        }`}
                                >
                                    <p className={`text-[11px] font-semibold ${day.isToday ? 'text-white/80' : 'text-gray-500'}`}>
                                        {WEEKDAYS_SHORT[day.date.getDay()]}
                                    </p>
                                    <p className="text-sm font-semibold">{day.date.getDate()}</p>
                                    <p className={`text-[10px] mt-1 leading-tight capitalize ${day.isToday ? 'text-white' : day.shift ? 'text-gray-600' : ''}`}>
                                        {day.shift ? day.shift.name.replace(/^Ca\s+/i, '') : 'Nghỉ'}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <p className="mt-3 text-[11px] text-gray-500">
                            Ca trực cố định theo hồ sơ: {staff.shiftText || formatShiftLabel(shift)}. CSDL chưa có lịch ca theo tuần.
                        </p>
                    </section>

                    {/* Bàn giao ca */}
                    <section className={`${CARD} p-5`}>
                        <SectionTitle icon={ClipboardCheck} title="Bàn giao ca" />
                        <p className="text-[11px] text-gray-500 mt-1">
                            Tiền thu lấy từ hóa đơn trong CSDL. Xác nhận bàn giao chỉ lưu tạm trên trình duyệt (CSDL chưa có bảng ca làm).
                        </p>
                        <ul className="mt-4 space-y-2">
                            {byMethod.map((m) => {
                                const Icon = METHOD_ICON[m.key];
                                return (
                                    <li key={m.key} className="flex items-center gap-3 rounded-xl bg-[#F6F8FB] px-3 py-2.5">
                                        <span className="w-8 h-8 rounded-lg bg-white flex items-center justify-center text-[#146C43]">
                                            <Icon className="w-4 h-4" />
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-800">{m.label}</p>
                                            <p className="text-[11px] text-gray-500">{m.count} giao dịch</p>
                                        </div>
                                        <span className="text-sm font-semibold tabular-nums text-gray-900">{formatPrice(m.total)}</span>
                                    </li>
                                );
                            })}
                        </ul>
                        <div className="mt-3 flex items-center justify-between rounded-xl border border-[#146C43]/20 bg-[#E8F3EC] px-3 py-2.5">
                            <span className="text-sm font-semibold text-[#146C43]">Tổng thu trong ca</span>
                            <span className="text-base font-semibold tabular-nums text-[#146C43]">{formatPrice(totalCollected)}</span>
                        </div>

                        {handover ? (
                            <div className="mt-4 flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
                                <CircleCheck className="w-4 h-4 shrink-0 mt-px" />
                                <span>
                                    Đã bàn giao lúc {formatTime(handover.at)}
                                    {handover.note && ` · Ghi chú: ${handover.note}`}
                                </span>
                            </div>
                        ) : (
                            <>
                                <label htmlFor="handover-note" className={`${LABEL} mt-4`}>
                                    Ghi chú cho ca sau
                                </label>
                                <textarea
                                    id="handover-note"
                                    rows={3}
                                    value={handoverNote}
                                    onChange={(e) => setHandoverNote(e.target.value)}
                                    placeholder="Ví dụ: Sân A3 đèn chập chờn đã báo kỹ thuật, quầy đang giữ 1 áo khoác khách để quên..."
                                    className={`${INPUT} resize-none`}
                                />
                                <button type="button" className={`${BTN.primary} w-full mt-3`} onClick={handleHandover}>
                                    <ClipboardCheck className="w-4 h-4" /> Xác nhận bàn giao {formatPrice(cash)} tiền mặt
                                </button>
                            </>
                        )}
                    </section>
                </div>
            </div>
        </div>
    );
};

export default ProfilePageStaff;
