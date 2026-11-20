import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CirclePlus, CircleCheck, CalendarRange, ScanLine, RotateCcw, Star, Ticket, UserRoundPlus } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import { BTN, CARD, INPUT, LABEL, chipClass, segmentClass } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import {
    BOOKING_STATUS,
    COURT_TYPES,
    PAYMENT_METHODS,
    PAYMENT_METHOD_LABEL,
    SLOT_STATUS,
    TIME_SLOTS,
    addDays,
    formatDateKey,
    formatPrice,
    formatShortDate,
    formatSlotLabel,
    formatSlotRange,
    maskPhone,
    resolveCell,
    toDateKey,
} from '../services/scheduleServiceStaff';

// Mã giảm giá đang áp dụng tại quầy (mẫu)
const VOUCHERS = {
    SPORTHUB10: { label: 'Giảm 10% tổng đơn', calc: (subtotal) => Math.round((subtotal * 0.1) / 1000) * 1000 },
    CHAOHE50K: { label: 'Giảm 50.000đ', calc: () => 50000 },
};

const PAY_MODES = [
    { key: 'full', label: 'Thu đủ' },
    { key: 'deposit', label: 'Cọc 50%' },
    { key: 'later', label: 'Thu sau' },
];

const SOURCES = [
    { key: 'tai_quay', label: 'Khách tại quầy' },
    { key: 'dien_thoai', label: 'Gọi điện thoại' },
];

const UNAVAILABLE_LABEL = {
    [SLOT_STATUS.DA_QUA]: 'Đã qua',
    [SLOT_STATUS.HOAN_THANH]: 'Đã qua',
    [SLOT_STATUS.DAT_TRUOC]: 'Đã có khách',
    [SLOT_STATUS.DANG_SU_DUNG]: 'Đang sử dụng',
    [SLOT_STATUS.GIU_TAM]: 'Đang giữ chỗ',
    [SLOT_STATUS.BAO_TRI]: 'Bảo trì',
    [SLOT_STATUS.KHOA]: 'Khóa',
};

const PHONE_REGEX = /^0\d{9}$/;

const Step = ({ number, title, description, error, children }) => (
    <section className={`${CARD} p-5`}>
        <div className="flex items-start gap-3 mb-4">
            <span className="w-7 h-7 rounded-full bg-[#146C43] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                {number}
            </span>
            <div className="min-w-0">
                <h2 className="text-[15px] font-semibold text-gray-900">{title}</h2>
                {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
            </div>
        </div>
        {children}
        {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}
    </section>
);

const SummaryRow = ({ label, value, strong = false, tone = 'text-gray-900' }) => (
    <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-gray-600">{label}</span>
        <span className={`tabular-nums text-right ${strong ? 'font-semibold' : ''} ${tone}`}>{value}</span>
    </div>
);

const CreateBookingPageStaff = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { courts, bookings, blocks, isSlotFree, createBooking, pushToast } = useStaffData();
    const now = useNow(30000);
    const prefill = location.state ?? {};

    const [dateKey, setDateKey] = useState(() => {
        const today = toDateKey(new Date());
        return prefill.dateKey && prefill.dateKey >= today ? prefill.dateKey : today;
    });
    const [courtType, setCourtType] = useState(() => courts.find((c) => c.id === prefill.courtId)?.type ?? 'all');
    const [courtId, setCourtId] = useState(prefill.courtId ?? '');
    const [slotIndexes, setSlotIndexes] = useState(() => (Number.isInteger(prefill.slotIndex) ? [prefill.slotIndex] : []));
    const [phone, setPhone] = useState(prefill.phone ?? '');
    const [customer, setCustomer] = useState(prefill.customer ?? '');
    const [source, setSource] = useState('tai_quay');
    const [note, setNote] = useState('');
    const [payMode, setPayMode] = useState('deposit');
    const [method, setMethod] = useState('tien_mat');
    const [voucherInput, setVoucherInput] = useState('');
    const [voucherCode, setVoucherCode] = useState('');
    const [errors, setErrors] = useState({});
    const [created, setCreated] = useState(null);

    const todayKey = toDateKey(now);
    const court = courts.find((c) => c.id === courtId) ?? null;
    const visibleCourts = courtType === 'all' ? courts : courts.filter((c) => c.type === courtType);
    const cellsOf = (c) => TIME_SLOTS.map((_, i) => resolveCell(c, i, dateKey, bookings, blocks, now));
    const cells = court ? cellsOf(court) : [];

    // Chỉ giữ các khung đã chọn mà vẫn còn trống (phòng khi vừa có người khác đặt)
    const chosenSlots = slotIndexes.filter((i) => cells[i]?.status === SLOT_STATUS.TRONG).sort((a, b) => a - b);
    const lostSlots = slotIndexes.length - chosenSlots.length;

    const subtotal = court ? chosenSlots.reduce((sum, i) => sum + court.prices[i], 0) : 0;
    const voucher = VOUCHERS[voucherCode];
    const discount = voucher ? Math.min(subtotal, voucher.calc(subtotal)) : 0;
    const total = subtotal - discount;
    const payNow = payMode === 'full' ? total : payMode === 'deposit' ? Math.round(total / 2 / 1000) * 1000 : 0;

    // Nhận diện khách quen qua số điện thoại
    const phoneDigits = phone.replace(/\D/g, '');
    const phoneValid = PHONE_REGEX.test(phoneDigits);
    const history = phoneValid ? bookings.filter((b) => b.phone === phoneDigits && b.status !== BOOKING_STATUS.DA_HUY) : [];
    const knownName = history.length > 0 ? history[history.length - 1].customer : '';

    const clearError = (field) => setErrors((e) => ({ ...e, [field]: undefined }));

    const changeDate = (key) => {
        if (!key) return;
        setDateKey(key < todayKey ? todayKey : key);
        setSlotIndexes([]);
    };

    const selectCourt = (id) => {
        if (id !== courtId) {
            setCourtId(id);
            setSlotIndexes([]);
        }
        clearError('court');
    };

    const toggleSlot = (i) => {
        if (cells[i]?.status !== SLOT_STATUS.TRONG) return;
        setSlotIndexes((list) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]));
        clearError('slots');
    };

    const applyVoucher = () => {
        const code = voucherInput.trim().toUpperCase();
        if (!code) return;
        if (VOUCHERS[code]) {
            setVoucherCode(code);
            clearError('voucher');
            pushToast(`Đã áp dụng mã ${code}`);
        } else {
            setVoucherCode('');
            setErrors((e) => ({ ...e, voucher: 'Mã giảm giá không hợp lệ hoặc đã hết hạn.' }));
        }
    };

    const resetForm = () => {
        setCourtId('');
        setSlotIndexes([]);
        setPhone('');
        setCustomer('');
        setNote('');
        setVoucherInput('');
        setVoucherCode('');
        setPayMode('deposit');
        setMethod('tien_mat');
        setErrors({});
        setCreated(null);
    };

    const handleSubmit = () => {
        const next = {};
        if (!court) next.court = 'Vui lòng chọn sân.';
        else if (chosenSlots.length === 0) next.slots = 'Chọn ít nhất 1 khung giờ còn trống.';
        if (!customer.trim()) next.customer = 'Nhập tên khách hàng.';
        if (!phoneValid) next.phone = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.';
        setErrors(next);
        if (Object.keys(next).length > 0) {
            pushToast('Vui lòng kiểm tra lại thông tin đơn', 'error');
            return;
        }
        if (!isSlotFree(court.id, dateKey, chosenSlots)) {
            pushToast('Khung giờ vừa có người đặt, vui lòng chọn lại', 'error');
            return;
        }
        const booking = createBooking({
            courtId: court.id,
            dateKey,
            slotIndexes: chosenSlots,
            customer: customer.trim(),
            phone: phoneDigits,
            source,
            method,
            payNow,
            discount,
            note: note.trim(),
        });
        if (booking) {
            setCreated(booking);
            pushToast(`Đã tạo đơn ${booking.code}`);
        }
    };

    const header = (
        <PageHeaderStaff
            icon={CirclePlus}
            title="Tạo đơn đặt"
            description="Đặt sân cho khách tại quầy hoặc qua điện thoại, đơn được ghi ngay vào Lịch sân."
        />
    );

    // ----- Màn hình tạo đơn thành công -----
    if (created) {
        const createdCourt = courts.find((c) => c.id === created.courtId);
        const details = [
            { label: 'Khách hàng', value: `${created.customer} · ${maskPhone(created.phone)}` },
            { label: 'Sân', value: createdCourt?.name },
            { label: 'Thời gian', value: `${formatSlotRange(created.slotIndexes)} · ${formatShortDate(created.dateKey)}` },
            { label: 'Đã thu / Tổng', value: `${formatPrice(created.paid)} / ${formatPrice(created.total)}` },
        ];
        return (
            <div className="space-y-4">
                {header}
                <section className={`${CARD} max-w-2xl mx-auto px-8 py-10 text-center`}>
                    <div className="w-16 h-16 mx-auto rounded-full bg-[#E8F3EC] text-[#146C43] flex items-center justify-center">
                        <CircleCheck className="w-9 h-9" />
                    </div>
                    <p className="mt-5 text-sm text-gray-500">Tạo đơn thành công</p>
                    <p className="text-3xl font-semibold text-gray-900 tracking-tight mt-1">{created.code}</p>
                    <dl className="mt-6 grid sm:grid-cols-2 gap-3 text-left">
                        {details.map((d) => (
                            <div key={d.label} className="rounded-xl bg-[#F6F8FB] px-4 py-3">
                                <dt className="text-[11px] text-gray-500">{d.label}</dt>
                                <dd className="text-sm font-semibold text-gray-900 mt-0.5">{d.value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-8 flex flex-wrap justify-center gap-2">
                        <button type="button" className={BTN.secondary} onClick={resetForm}>
                            <RotateCcw className="w-4 h-4" /> Tạo đơn khác
                        </button>
                        <button
                            type="button"
                            className={BTN.soft}
                            onClick={() => navigate(STAFF_PATHS.schedule, { state: { dateKey: created.dateKey, highlight: created.id } })}
                        >
                            <CalendarRange className="w-4 h-4" /> Xem trên lịch sân
                        </button>
                        {created.dateKey === todayKey && (
                            <button
                                type="button"
                                className={BTN.primary}
                                onClick={() => navigate(STAFF_PATHS.checkin, { state: { bookingId: created.id } })}
                            >
                                <ScanLine className="w-4 h-4" /> Check-in ngay
                            </button>
                        )}
                    </div>
                </section>
            </div>
        );
    }

    // ----- Biểu mẫu tạo đơn -----
    return (
        <div className="space-y-4">
            {header}

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
                <div className="space-y-4 min-w-0">
                    <Step
                        number={1}
                        title="Chọn sân & khung giờ"
                        description="Chỉ các khung còn trống mới chọn được. Có thể chọn nhiều khung liên tiếp."
                        error={errors.court || errors.slots}
                    >
                        <div className="flex flex-wrap items-end gap-3 mb-4">
                            <div>
                                <label htmlFor="booking-date" className={LABEL}>
                                    Ngày chơi
                                </label>
                                <input
                                    id="booking-date"
                                    type="date"
                                    min={todayKey}
                                    value={dateKey}
                                    onChange={(e) => changeDate(e.target.value)}
                                    className={`${INPUT} w-44`}
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {[0, 1, 2].map((offset) => {
                                    const key = toDateKey(addDays(now, offset));
                                    return (
                                        <button key={key} type="button" onClick={() => changeDate(key)} className={chipClass(dateKey === key)}>
                                            {offset === 0 ? 'Hôm nay' : offset === 1 ? 'Ngày mai' : formatShortDate(key)}
                                        </button>
                                    );
                                })}
                            </div>
                            <p className="ml-auto text-xs font-medium text-gray-600">{formatDateKey(dateKey)}</p>
                        </div>

                        <div className="flex flex-wrap gap-2 mb-3">
                            {COURT_TYPES.map((t) => (
                                <button key={t.key} type="button" onClick={() => setCourtType(t.key)} className={chipClass(courtType === t.key)}>
                                    {t.label}
                                </button>
                            ))}
                        </div>

                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-2">
                            {visibleCourts.map((c) => {
                                const free = cellsOf(c).filter((cell) => cell.status === SLOT_STATUS.TRONG).length;
                                const active = c.id === courtId;
                                return (
                                    <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => selectCourt(c.id)}
                                        className={`text-left rounded-xl border px-3 py-2.5 transition ${active ? 'border-[#146C43] bg-[#E8F3EC] ring-1 ring-[#146C43]/30' : 'border-gray-200 hover:border-[#146C43]/40'
                                            }`}
                                    >
                                        <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                                        <p className="text-[11px] text-gray-500 truncate">{c.description}</p>
                                        <p className={`text-[11px] font-semibold mt-1 ${free > 0 ? 'text-[#146C43]' : 'text-gray-400'}`}>
                                            {free > 0 ? `Còn ${free} khung trống` : 'Đã kín lịch'}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4">
                            {court ? (
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-2">
                                    {TIME_SLOTS.map((slot, i) => {
                                        const cell = cells[i];
                                        const free = cell.status === SLOT_STATUS.TRONG;
                                        const active = free && slotIndexes.includes(i);
                                        return (
                                            <button
                                                key={slot.id}
                                                type="button"
                                                disabled={!free}
                                                onClick={() => toggleSlot(i)}
                                                className={`rounded-xl border px-3 py-2.5 text-left transition ${active
                                                    ? 'border-[#146C43] bg-[#146C43] text-white shadow-sm'
                                                    : free
                                                        ? 'border-gray-200 bg-white hover:border-[#146C43]/50'
                                                        : 'border-transparent bg-gray-100 text-gray-400 cursor-not-allowed'
                                                    }`}
                                            >
                                                <span className="block text-[13px] font-semibold">{formatSlotLabel(slot)}</span>
                                                <span className={`block text-xs mt-0.5 ${active ? 'text-white/85' : free ? 'text-gray-600' : ''}`}>
                                                    {free ? formatPrice(court.prices[i]) : UNAVAILABLE_LABEL[cell.status]}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-500">
                                    Chọn một sân để xem các khung giờ còn trống.
                                </div>
                            )}
                            {lostSlots > 0 && (
                                <p className="mt-2 text-xs text-amber-600">
                                    {lostSlots} khung giờ bạn chọn vừa không còn trống nên đã được bỏ khỏi đơn.
                                </p>
                            )}
                        </div>
                    </Step>

                    <Step number={2} title="Thông tin khách hàng" description="Nhập số điện thoại trước để hệ thống nhận diện khách quen.">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="booking-phone" className={LABEL}>
                                    Số điện thoại
                                </label>
                                <input
                                    id="booking-phone"
                                    inputMode="tel"
                                    value={phone}
                                    onChange={(e) => {
                                        setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 12));
                                        clearError('phone');
                                    }}
                                    placeholder="0912 345 678"
                                    className={INPUT}
                                />
                                {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>}
                                {history.length > 0 && (
                                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">
                                        <Star className="w-4 h-4 shrink-0" />
                                        <span className="flex-1">
                                            Khách quen <b>{knownName}</b> · {history.length} lượt đặt
                                        </span>
                                        {customer.trim() !== knownName && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setCustomer(knownName);
                                                    clearError('customer');
                                                }}
                                                className="font-semibold underline"
                                            >
                                                Dùng tên này
                                            </button>
                                        )}
                                    </div>
                                )}
                                {phoneValid && history.length === 0 && (
                                    <p className="mt-2 flex items-center gap-1.5 text-xs text-sky-700">
                                        <UserRoundPlus className="w-3.5 h-3.5" /> Khách mới, chưa có lịch sử đặt sân.
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="booking-name" className={LABEL}>
                                    Tên khách hàng / đội
                                </label>
                                <input
                                    id="booking-name"
                                    value={customer}
                                    onChange={(e) => {
                                        setCustomer(e.target.value);
                                        clearError('customer');
                                    }}
                                    placeholder="Ví dụ: Anh Tuấn - FC Sunrise"
                                    className={INPUT}
                                />
                                {errors.customer && <p className="mt-1.5 text-xs text-red-600">{errors.customer}</p>}
                            </div>

                            <div>
                                <p className={LABEL}>Kênh đặt</p>
                                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                                    {SOURCES.map((s) => (
                                        <button key={s.key} type="button" onClick={() => setSource(s.key)} className={segmentClass(source === s.key)}>
                                            {s.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label htmlFor="booking-note" className={LABEL}>
                                    Ghi chú
                                </label>
                                <input
                                    id="booking-note"
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    placeholder="Ví dụ: Thuê thêm 2 quả bóng"
                                    className={INPUT}
                                />
                            </div>
                        </div>
                    </Step>

                    <Step number={3} title="Thanh toán & ưu đãi">
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <p className={LABEL}>Mức thu ngay</p>
                                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                                    {PAY_MODES.map((m) => (
                                        <button key={m.key} type="button" onClick={() => setPayMode(m.key)} className={segmentClass(payMode === m.key)}>
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div>
                                <p className={LABEL}>Hình thức thanh toán</p>
                                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                                    {PAYMENT_METHODS.map((m) => (
                                        <button
                                            key={m.key}
                                            type="button"
                                            disabled={payMode === 'later'}
                                            onClick={() => setMethod(m.key)}
                                            className={`${segmentClass(method === m.key && payMode !== 'later')} disabled:opacity-40`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="sm:col-span-2">
                                <label htmlFor="booking-voucher" className={LABEL}>
                                    Mã giảm giá
                                </label>
                                <div className="flex gap-2">
                                    <input
                                        id="booking-voucher"
                                        value={voucherInput}
                                        onChange={(e) => setVoucherInput(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                applyVoucher();
                                            }
                                        }}
                                        placeholder="Nhập mã, ví dụ SPORTHUB10"
                                        className={`${INPUT} uppercase`}
                                    />
                                    <button type="button" onClick={applyVoucher} className={`${BTN.soft} shrink-0 whitespace-nowrap`}>
                                        <Ticket className="w-4 h-4" /> Áp dụng
                                    </button>
                                </div>
                                {voucher && (
                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-700">
                                        <CircleCheck className="w-3.5 h-3.5" /> {voucherCode}: {voucher.label}
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setVoucherCode('');
                                                setVoucherInput('');
                                            }}
                                            className="ml-1 text-gray-500 underline"
                                        >
                                            Bỏ mã
                                        </button>
                                    </p>
                                )}
                                {errors.voucher && <p className="mt-1.5 text-xs text-red-600">{errors.voucher}</p>}
                                {!voucher && !errors.voucher && (
                                    <p className="mt-1.5 text-[11px] text-gray-500">Mã đang chạy: SPORTHUB10 (giảm 10%), CHAOHE50K (giảm 50.000đ).</p>
                                )}
                            </div>
                        </div>
                    </Step>
                </div>

                {/* Phiếu đặt sân */}
                <aside className="xl:sticky xl:top-20">
                    <section className={`${CARD} overflow-hidden`}>
                        <div className="px-5 py-4 bg-[#146C43] text-white">
                            <p className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">Phiếu đặt sân</p>
                            <p className="text-lg font-semibold mt-0.5">{court ? court.name : 'Chưa chọn sân'}</p>
                            <p className="text-xs text-white/80 mt-0.5">{formatDateKey(dateKey)}</p>
                        </div>

                        <div className="px-5 py-4 space-y-2 border-b border-dashed border-gray-200">
                            {chosenSlots.length === 0 ? (
                                <p className="text-sm text-gray-500">Chưa chọn khung giờ</p>
                            ) : (
                                chosenSlots.map((i) => (
                                    <SummaryRow key={i} label={formatSlotLabel(TIME_SLOTS[i])} value={formatPrice(court.prices[i])} />
                                ))
                            )}
                        </div>

                        <div className="px-5 py-4 space-y-2 border-b border-dashed border-gray-200">
                            <SummaryRow label="Khách hàng" value={customer.trim() || 'Chưa nhập'} />
                            <SummaryRow label="Số điện thoại" value={phoneValid ? maskPhone(phoneDigits) : 'Chưa nhập'} />
                        </div>

                        <div className="px-5 py-4 space-y-2">
                            <SummaryRow label="Tạm tính" value={formatPrice(subtotal)} />
                            {discount > 0 && <SummaryRow label={`Giảm giá (${voucherCode})`} value={`-${formatPrice(discount)}`} tone="text-emerald-700" />}
                            <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                                <span className="text-sm font-semibold text-gray-900">Tổng cộng</span>
                                <span className="text-xl font-semibold tabular-nums text-[#146C43]">{formatPrice(total)}</span>
                            </div>
                            <SummaryRow
                                label={payNow > 0 ? `Thu ngay (${PAYMENT_METHOD_LABEL[method]})` : 'Thu ngay'}
                                value={formatPrice(payNow)}
                                strong
                            />
                            <SummaryRow label="Còn lại khi nhận sân" value={formatPrice(total - payNow)} />

                            <button type="button" onClick={handleSubmit} className={`${BTN.primary} w-full py-3 mt-3`}>
                                <CircleCheck className="w-4 h-4" /> Xác nhận tạo đơn
                            </button>
                            <p className="text-[11px] text-center text-gray-500">Đơn sẽ xuất hiện ngay trên Lịch sân.</p>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
};

export default CreateBookingPageStaff;
