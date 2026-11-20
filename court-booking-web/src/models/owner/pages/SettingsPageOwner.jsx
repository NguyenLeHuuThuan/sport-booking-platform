import { useState } from 'react';
import { Building2, ScrollText, Landmark, Users, BellRing, KeyRound, Save, UserPlus, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import ModalOwner from '../components/ModalOwner';
import ToggleSwitchOwner from '../components/ToggleSwitchOwner';
import PhoneRevealOwner from '../components/PhoneRevealOwner';
import { BTN, CARD, INPUT, LABEL } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { authService } from '../../auth/services/authService';
import { getInitials, maskAccountNumber } from '../services/formatServiceOwner';

const SECTIONS = [
    { key: 'info', label: 'Thông tin cơ sở', icon: Building2 },
    { key: 'policy', label: 'Chính sách đặt sân', icon: ScrollText },
    { key: 'payout', label: 'Thanh toán & đối soát', icon: Landmark },
    { key: 'staff', label: 'Nhân viên cơ sở', icon: Users },
    { key: 'notify', label: 'Thông báo', icon: BellRing },
    { key: 'security', label: 'Bảo mật tài khoản', icon: KeyRound },
];

const BANKS = ['Vietcombank', 'Techcombank', 'BIDV', 'VietinBank', 'MB Bank', 'ACB'];
const OPEN_TIMES = ['05:00', '05:30', '06:00', '06:30', '07:00'];
const CLOSE_TIMES = ['21:00', '22:00', '23:00', '24:00'];

const SectionCard = ({ title, description, children, footer }) => (
    <section className={`${CARD} p-6`}>
        <h2 className="text-[17px] font-bold text-gray-900">{title}</h2>
        {description && <p className="mt-1 text-xs text-gray-500">{description}</p>}
        <div className="mt-5">{children}</div>
        {footer && <div className="mt-6 flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">{footer}</div>}
    </section>
);

const FacilitySection = () => {
    const { facility, saveFacility, pushToast } = useOwnerData();
    const [form, setForm] = useState(facility);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    return (
        <SectionCard
            title="Thông tin cơ sở"
            description="Hiển thị trên trang chi tiết cơ sở của ứng dụng khách hàng."
            footer={
                <button
                    type="button"
                    className={BTN.primary}
                    onClick={() => {
                        saveFacility(form);
                        pushToast('Đã lưu thông tin cơ sở');
                    }}
                >
                    <Save className="h-4 w-4" /> Lưu thay đổi
                </button>
            }
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="f-name" className={LABEL}>Tên cơ sở</label>
                    <input id="f-name" value={form.name} onChange={(e) => update('name', e.target.value)} className={INPUT} />
                </div>
                <div>
                    <label htmlFor="f-hotline" className={LABEL}>Hotline</label>
                    <input id="f-hotline" value={form.hotline} onChange={(e) => update('hotline', e.target.value)} className={INPUT} />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="f-address" className={LABEL}>Địa chỉ</label>
                    <input id="f-address" value={form.address} onChange={(e) => update('address', e.target.value)} className={INPUT} />
                </div>
                <div>
                    <label htmlFor="f-email" className={LABEL}>Email liên hệ</label>
                    <input id="f-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className={INPUT} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="f-open" className={LABEL}>Mở cửa</label>
                        <select id="f-open" value={form.open} onChange={(e) => update('open', e.target.value)} className={INPUT}>
                            {OPEN_TIMES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="f-close" className={LABEL}>Đóng cửa</label>
                        <select id="f-close" value={form.close} onChange={(e) => update('close', e.target.value)} className={INPUT}>
                            {CLOSE_TIMES.map((t) => <option key={t}>{t}</option>)}
                        </select>
                    </div>
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="f-desc" className={LABEL}>Giới thiệu</label>
                    <textarea id="f-desc" rows={3} value={form.description} onChange={(e) => update('description', e.target.value)} className={`${INPUT} resize-none`} />
                </div>
            </div>
        </SectionCard>
    );
};

const RangeField = ({ id, label, value, suffix, onChange }) => (
    <div>
        <div className="flex items-center justify-between">
            <label htmlFor={id} className={LABEL}>{label}</label>
            <span className="text-sm font-semibold text-[#146C43]">{value}{suffix}</span>
        </div>
        <input id={id} type="range" min={0} max={100} step={10} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#146C43]" />
    </div>
);

const PolicySection = () => {
    const { policy, savePolicy, pushToast } = useOwnerData();
    const [form, setForm] = useState(policy);
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    return (
        <SectionCard
            title="Chính sách đặt sân"
            description="Áp dụng cho mọi đơn đặt mới qua App, Website và tại quầy."
            footer={
                <button
                    type="button"
                    className={BTN.primary}
                    onClick={() => {
                        savePolicy(form);
                        pushToast('Đã cập nhật chính sách đặt sân');
                    }}
                >
                    <Save className="h-4 w-4" /> Lưu chính sách
                </button>
            }
        >
            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label htmlFor="p-hold" className={LABEL}>Thời gian giữ chỗ chờ thanh toán</label>
                    <select id="p-hold" value={form.holdMinutes} onChange={(e) => update('holdMinutes', Number(e.target.value))} className={INPUT}>
                        {[5, 10, 15, 20].map((m) => <option key={m} value={m}>{m} phút</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="p-cancel" className={LABEL}>Hủy miễn phí trước giờ chơi</label>
                    <select id="p-cancel" value={form.freeCancelHours} onChange={(e) => update('freeCancelHours', Number(e.target.value))} className={INPUT}>
                        {[6, 12, 24, 48].map((h) => <option key={h} value={h}>{h} giờ</option>)}
                    </select>
                </div>
                <RangeField id="p-deposit" label="Đặt cọc tối thiểu" value={form.depositPercent} suffix="%" onChange={(v) => update('depositPercent', v)} />
                <RangeField id="p-refund" label="Hoàn tiền khi hủy đúng hạn" value={form.refundPercent} suffix="%" onChange={(v) => update('refundPercent', v)} />
                <div>
                    <label htmlFor="p-late" className={LABEL}>Giữ sân khi khách đến trễ</label>
                    <select id="p-late" value={form.lateCheckinMinutes} onChange={(e) => update('lateCheckinMinutes', Number(e.target.value))} className={INPUT}>
                        {[10, 15, 20, 30].map((m) => <option key={m} value={m}>{m} phút</option>)}
                    </select>
                </div>
            </div>
            <div className="mt-5 rounded-xl bg-[#F3FAF6] p-4 text-sm leading-relaxed text-gray-800">
                <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-[#146C43]">Khách hàng sẽ thấy</p>
                Sân được giữ <b>{form.holdMinutes} phút</b> để thanh toán, đặt cọc tối thiểu <b>{form.depositPercent}%</b>. Hủy trước{' '}
                <b>{form.freeCancelHours} giờ</b> được hoàn <b>{form.refundPercent}%</b> tiền đã trả. Sân được giữ thêm{' '}
                <b>{form.lateCheckinMinutes} phút</b> nếu bạn đến trễ.
            </div>
        </SectionCard>
    );
};

const PayoutSection = () => {
    const { bank, saveBank, pushToast } = useOwnerData();
    const [editing, setEditing] = useState(false);
    const [showNumber, setShowNumber] = useState(false);
    const [form, setForm] = useState(bank);
    const [error, setError] = useState('');
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    const save = () => {
        if (!/^\d{8,16}$/.test(form.accountNumber)) {
            setError('Số tài khoản gồm 8 - 16 chữ số.');
            return;
        }
        if (!form.accountName.trim()) {
            setError('Nhập tên chủ tài khoản.');
            return;
        }
        setError('');
        saveBank({ ...form, accountName: form.accountName.trim().toUpperCase() });
        setEditing(false);
        pushToast('Đã cập nhật tài khoản nhận tiền, Admin sẽ xác minh trong 24 giờ');
    };

    return (
        <SectionCard title="Thanh toán & đối soát" description="Doanh thu từ đơn thanh toán online được chuyển về tài khoản này theo chu kỳ đối soát.">
            <div className="flex flex-wrap items-center gap-4 rounded-xl bg-linear-to-br from-[#146C43] to-[#0B3D26] p-5 text-white">
                <Landmark className="h-8 w-8 text-white/80" />
                <div className="min-w-0 flex-1">
                    <p className="text-xs text-white/70">{bank.bankName}</p>
                    <p className="flex items-center gap-2 font-mono text-lg font-semibold tracking-wider">
                        {showNumber ? bank.accountNumber : maskAccountNumber(bank.accountNumber)}
                        <button type="button" onClick={() => setShowNumber((v) => !v)} className="text-white/70 hover:text-white" title={showNumber ? 'Ẩn số tài khoản' : 'Hiện số tài khoản'}>
                            {showNumber ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                    </p>
                    <p className="text-xs text-white/80">{bank.accountName} · Đối soát {bank.cycle.toLowerCase()}</p>
                </div>
                {!editing && (
                    <button type="button" className="rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/25" onClick={() => setEditing(true)}>
                        Thay đổi tài khoản
                    </button>
                )}
            </div>

            {editing && (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="b-bank" className={LABEL}>Ngân hàng</label>
                        <select id="b-bank" value={form.bankName} onChange={(e) => update('bankName', e.target.value)} className={INPUT}>
                            {BANKS.map((b) => <option key={b}>{b}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="b-number" className={LABEL}>Số tài khoản</label>
                        <input id="b-number" inputMode="numeric" value={form.accountNumber} onChange={(e) => update('accountNumber', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                    <div>
                        <label htmlFor="b-name" className={LABEL}>Tên chủ tài khoản</label>
                        <input id="b-name" value={form.accountName} onChange={(e) => update('accountName', e.target.value)} className={`${INPUT} uppercase`} />
                    </div>
                    <div>
                        <label htmlFor="b-cycle" className={LABEL}>Chu kỳ đối soát</label>
                        <select id="b-cycle" value={form.cycle} onChange={(e) => update('cycle', e.target.value)} className={INPUT}>
                            <option>Hằng tuần (Thứ Hai)</option>
                            <option>Hằng tháng (ngày 1)</option>
                        </select>
                    </div>
                    {error && <p className="text-xs font-medium text-red-600 sm:col-span-2">{error}</p>}
                    <div className="flex justify-end gap-2 sm:col-span-2">
                        <button type="button" className={BTN.secondary} onClick={() => { setEditing(false); setForm(bank); setError(''); }}>
                            Hủy
                        </button>
                        <button type="button" className={BTN.primary} onClick={save}>
                            <Save className="h-4 w-4" /> Lưu tài khoản
                        </button>
                    </div>
                </div>
            )}

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {[
                    ['Kỳ đối soát gần nhất', '142.250.000đ', 'Đã chuyển khoản'],
                    ['Phí nền tảng', '5%', 'Chỉ tính đơn thanh toán online'],
                    ['Kỳ tiếp theo', 'Thứ Hai tới', 'Tự động đối soát lúc 09:00'],
                ].map(([label, value, hint]) => (
                    <div key={label} className="rounded-xl bg-[#F7F9FB] p-3">
                        <p className="text-[11px] text-gray-500">{label}</p>
                        <p className="text-base font-semibold text-gray-900">{value}</p>
                        <p className="text-[11px] text-gray-500">{hint}</p>
                    </div>
                ))}
            </div>
        </SectionCard>
    );
};

const AddStaffModal = ({ onClose, onSubmit }) => {
    const [form, setForm] = useState({ name: '', phone: '', role: 'Lễ tân', shift: 'Ca Chiều' });
    const [error, setError] = useState('');
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    const submit = () => {
        let message = '';
        if (form.name.trim().split(/\s+/).length < 2) message = 'Nhập đầy đủ họ và tên.';
        else if (!/^0\d{9}$/.test(form.phone)) message = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.';
        setError(message);
        if (message) return;
        onSubmit({ ...form, name: form.name.trim() });
    };

    return (
        <ModalOwner
            title="Thêm nhân viên"
            subtitle="Tài khoản đăng nhập phân hệ Nhân viên sẽ được gửi qua SMS"
            onClose={onClose}
            width="max-w-md"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>Hủy</button>
                    <button type="button" className={BTN.primary} onClick={submit}>Tạo tài khoản</button>
                </>
            }
        >
            <div className="space-y-3">
                <div>
                    <label htmlFor="s-name" className={LABEL}>Họ và tên</label>
                    <input id="s-name" value={form.name} onChange={(e) => update('name', e.target.value)} className={INPUT} />
                </div>
                <div>
                    <label htmlFor="s-phone" className={LABEL}>Số điện thoại</label>
                    <input id="s-phone" inputMode="tel" value={form.phone} onChange={(e) => update('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} className={INPUT} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="s-role" className={LABEL}>Vai trò</label>
                        <select id="s-role" value={form.role} onChange={(e) => update('role', e.target.value)} className={INPUT}>
                            {['Lễ tân', 'Kỹ thuật sân', 'Quản lý ca'].map((r) => <option key={r}>{r}</option>)}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="s-shift" className={LABEL}>Ca làm</label>
                        <select id="s-shift" value={form.shift} onChange={(e) => update('shift', e.target.value)} className={INPUT}>
                            {['Ca Sáng', 'Ca Chiều', 'Ca Đêm'].map((s) => <option key={s}>{s}</option>)}
                        </select>
                    </div>
                </div>
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
            </div>
        </ModalOwner>
    );
};

const StaffSection = () => {
    const { staffAccounts, addStaff, toggleStaffActive, pushToast } = useOwnerData();
    const [adding, setAdding] = useState(false);

    return (
        <SectionCard title="Nhân viên cơ sở" description="Tài khoản dùng cho phân hệ Nhân viên (lịch sân, check-in, tạo đơn tại quầy).">
            <div className="flex justify-end">
                <button type="button" className={BTN.primary} onClick={() => setAdding(true)}>
                    <UserPlus className="h-4 w-4" /> Thêm nhân viên
                </button>
            </div>
            <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-xs text-gray-500">
                            <th className="py-2 pr-3 font-semibold">Nhân viên</th>
                            <th className="py-2 px-3 font-semibold">Vai trò</th>
                            <th className="py-2 px-3 font-semibold">Ca làm</th>
                            <th className="py-2 px-3 font-semibold">Điện thoại</th>
                            <th className="py-2 pl-3 font-semibold text-right">Hoạt động</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {staffAccounts.map((s) => (
                            <tr key={s.code} className={s.active ? '' : 'opacity-60'}>
                                <td className="py-2.5 pr-3">
                                    <div className="flex items-center gap-2.5">
                                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8F3EC] text-[11px] font-semibold text-[#146C43]">{getInitials(s.name)}</span>
                                        <div>
                                            <p className="font-medium text-gray-900">{s.name}</p>
                                            <p className="text-[11px] text-gray-500">{s.code}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-2.5 px-3 text-gray-700">{s.role}</td>
                                <td className="py-2.5 px-3 text-gray-700">{s.shift}</td>
                                <td className="py-2.5 px-3 text-gray-700"><PhoneRevealOwner phone={s.phone} /></td>
                                <td className="py-2.5 pl-3">
                                    <div className="flex justify-end">
                                        <ToggleSwitchOwner
                                            checked={s.active}
                                            label={`Tài khoản ${s.name}`}
                                            onChange={() => {
                                                toggleStaffActive(s.code);
                                                pushToast(s.active ? `Đã khóa tài khoản ${s.name}` : `Đã mở lại tài khoản ${s.name}`, 'info');
                                            }}
                                        />
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {adding && (
                <AddStaffModal
                    onClose={() => setAdding(false)}
                    onSubmit={(data) => {
                        const code = addStaff(data);
                        pushToast(`Đã tạo tài khoản ${code} cho ${data.name}`);
                        setAdding(false);
                    }}
                />
            )}
        </SectionCard>
    );
};

const NotifySection = () => {
    const { notifySettings, toggleNotifySetting } = useOwnerData();
    return (
        <SectionCard title="Thông báo" description="Chọn những sự kiện bạn muốn được báo qua ứng dụng và email.">
            <ul className="divide-y divide-gray-100">
                {notifySettings.map((s) => (
                    <li key={s.key} className="flex items-center justify-between gap-4 py-3">
                        <div>
                            <p className="text-sm font-medium text-gray-900">{s.label}</p>
                            <p className="text-xs text-gray-500">{s.desc}</p>
                        </div>
                        <ToggleSwitchOwner checked={s.enabled} onChange={() => toggleNotifySetting(s.key)} label={s.label} />
                    </li>
                ))}
            </ul>
        </SectionCard>
    );
};

const SecuritySection = () => {
    const { pushToast } = useOwnerData();
    const [form, setForm] = useState({ current: '', next: '', confirm: '' });
    const [show, setShow] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const submit = async (e) => {
        e.preventDefault();
        let message = '';
        if (!form.current) message = 'Vui lòng nhập mật khẩu hiện tại.';
        else if (form.next.length < 8 || !/\d/.test(form.next) || !/[A-Za-z]/.test(form.next)) message = 'Mật khẩu mới tối thiểu 8 ký tự, gồm cả chữ và số.';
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

    const fields = [
        ['current', 'Mật khẩu hiện tại', 'current-password'],
        ['next', 'Mật khẩu mới', 'new-password'],
        ['confirm', 'Nhập lại mật khẩu mới', 'new-password'],
    ];

    return (
        <SectionCard title="Bảo mật tài khoản" description="Tài khoản chủ sân xem được toàn bộ doanh thu, hãy dùng mật khẩu mạnh và không chia sẻ.">
            <form onSubmit={submit} className="max-w-md space-y-3" autoComplete="off">
                {fields.map(([key, label, autoComplete]) => (
                    <div key={key}>
                        <label htmlFor={`pw-${key}`} className={LABEL}>{label}</label>
                        <input
                            id={`pw-${key}`}
                            type={show ? 'text' : 'password'}
                            autoComplete={autoComplete}
                            value={form[key]}
                            onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                            className={INPUT}
                        />
                    </div>
                ))}
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
                <div className="flex items-center justify-between pt-1">
                    <button type="button" onClick={() => setShow((v) => !v)} className="flex items-center gap-1.5 text-xs font-medium text-gray-600 hover:text-gray-900">
                        {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        {show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    </button>
                    <button type="submit" disabled={loading} className={BTN.primary}>
                        {loading ? 'Đang lưu...' : 'Đổi mật khẩu'}
                    </button>
                </div>
            </form>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#F7F9FB] p-4">
                <p className="flex items-center gap-2 text-sm text-gray-700">
                    <ShieldCheck className="h-4 w-4 text-[#146C43]" /> Đăng xuất tài khoản khỏi tất cả thiết bị khác
                </p>
                <button type="button" className={BTN.secondary} onClick={() => pushToast('Đã đăng xuất khỏi các thiết bị khác', 'info')}>
                    Đăng xuất thiết bị khác
                </button>
            </div>
        </SectionCard>
    );
};

const SECTION_COMPONENT = {
    info: FacilitySection,
    policy: PolicySection,
    payout: PayoutSection,
    staff: StaffSection,
    notify: NotifySection,
    security: SecuritySection,
};

const SettingsPageOwner = () => {
    const [section, setSection] = useState('info');
    const Section = SECTION_COMPONENT[section];

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Cài đặt cơ sở" description="Thông tin hiển thị, chính sách, tài khoản nhận tiền và nhân viên của A-Sport Complex." />
            <div className="grid items-start gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
                <nav className={`${CARD} p-2 lg:sticky lg:top-20`}>
                    {SECTIONS.map((s) => {
                        const Icon = s.icon;
                        const active = s.key === section;
                        return (
                            <button
                                key={s.key}
                                type="button"
                                onClick={() => setSection(s.key)}
                                className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium transition ${active ? 'bg-[#E8F3EC] font-semibold text-[#146C43]' : 'text-gray-700 hover:bg-gray-50'}`}
                            >
                                <Icon className="h-4 w-4" />
                                {s.label}
                            </button>
                        );
                    })}
                </nav>
                <Section />
            </div>
        </div>
    );
};

export default SettingsPageOwner;
