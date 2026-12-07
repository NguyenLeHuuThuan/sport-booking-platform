import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { CirclePlus, CircleCheck, CalendarRange, ScanLine, RotateCcw, Ticket, UserRoundCheck, UserRoundX, LoaderCircle, CreditCard } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import { BTN, CARD, INPUT, LABEL, chipClass, segmentClass } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import { PHONE_ORDER_NOTE } from '../services/staffApiService';
import {
    COURT_TYPES,
    PAYMENT_METHODS,
    PAYMENT_METHOD_LABEL,
    SLOT_STATUS,
    TIME_SLOTS,
    addDays,
    areSlotsContiguous,
    displayTime,
    formatBookingTime,
    formatDateKey,
    formatPrice,
    formatShortDate,
    formatSlotLabel,
    maskPhone,
    resolveCell,
    toDateKey,
} from '../services/scheduleServiceStaff';

// Mỗi đơn có 1 hóa đơn và thu 1 lần (CSDL chưa hỗ trợ đặt cọc)
const PAY_MODES = [
    { key: 'full', label: 'Thu đủ ngay' },
    { key: 'later', label: 'Thu khi nhận sân' },
];

const SOURCES = [
    { key: 'tai_quay', label: 'Khách tại quầy' },
    { key: 'dien_thoai', label: 'Gọi điện thoại' },
];

const UNAVAILABLE_LABEL = {
    [SLOT_STATUS.DA_QUA]: 'Đã qua',
    [SLOT_STATUS.NGOAI_GIO]: 'Ngoài giờ',
    [SLOT_STATUS.HOAN_THANH]: 'Đã qua',
    [SLOT_STATUS.DAT_TRUOC]: 'Đã có khách',
    [SLOT_STATUS.DANG_SU_DUNG]: 'Đang sử dụng',
    [SLOT_STATUS.GIU_TAM]: 'Đang giữ chỗ',
    [SLOT_STATUS.BAO_TRI]: 'Bảo trì',
    [SLOT_STATUS.KHOA]: 'Khóa',
};

const PHONE_REGEX = /^0\d{9}$/;
const QUOTE_DELAY_MS = 350;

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
    const { courts, bookings, blocks, loadBookings, isSlotFree, quoteBooking, createBooking, pushToast } = useStaffData();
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
    const [source, setSource] = useState('tai_quay');
    const [note, setNote] = useState('');
    const [payMode, setPayMode] = useState('later');
    const [method, setMethod] = useState('tien_mat');
    const [voucherInput, setVoucherInput] = useState('');
    const [voucherCode, setVoucherCode] = useState('');
    const [voucherError, setVoucherError] = useState('');
    const [rejectedPhone, setRejectedPhone] = useState(''); // SĐT không tìm thấy tài khoản khách
    const [customerError, setCustomerError] = useState('');
    const [quote, setQuote] = useState({ status: 'idle', data: null, message: '', key: '' });
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [created, setCreated] = useState(null);

    const todayKey = toDateKey(now);
    const court = courts.find((c) => c.id === courtId) ?? null;
    const visibleCourts = courtType === 'all' ? courts : courts.filter((c) => c.type === courtType);
    const cellsOf = (c) => TIME_SLOTS.map((_, i) => resolveCell(c, i, dateKey, bookings, blocks, now));
    const cells = court ? cellsOf(court) : [];

    // Chỉ giữ các khung đã chọn mà vẫn còn trống (phòng khi vừa có người khác đặt)
    const chosenSlots = slotIndexes.filter((i) => cells[i]?.status === SLOT_STATUS.TRONG).sort((a, b) => a - b);
    const lostSlots = slotIndexes.length - chosenSlots.length;
    const contiguous = areSlotsContiguous(chosenSlots);
    const startTime = chosenSlots.length ? TIME_SLOTS[chosenSlots[0]].start : '';
    const endTime = chosenSlots.length ? TIME_SLOTS[chosenSlots[chosenSlots.length - 1]].end : '';
    const estimate = chosenSlots.reduce((sum, i) => sum + (cells[i]?.price ?? 0), 0);

    const phoneDigits = phone.replace(/\D/g, '');
    const phoneValid = PHONE_REGEX.test(phoneDigits);
    const lookupPhone = phoneValid && phoneDigits !== rejectedPhone ? phoneDigits : '';

    // Báo giá từ máy chủ (tính theo bảng giá, thẻ thành viên của khách và mã khuyến mãi)
    const quoteKey = court && chosenSlots.length && contiguous ? [court.id, dateKey, startTime, endTime, lookupPhone, voucherCode].join('|') : '';
    const quoteReady = quote.key === quoteKey && quote.status === 'ok';
    const quoteData = quoteReady ? quote.data : null;
    const quoteLoading = Boolean(quoteKey) && quote.key !== quoteKey;
    const customerName = quoteData && lookupPhone ? quoteData.customerName : '';

    // Tải lịch của ngày đang chọn để biết khung nào còn trống
    useEffect(() => {
        loadBookings(dateKey).catch((error) => pushToast(error.message, 'error'));
    }, [dateKey, loadBookings, pushToast]);

    useEffect(() => {
        if (!quoteKey) return undefined;
        const [qCourtId, qDate, qStart, qEnd, qPhone, qVoucher] = quoteKey.split('|');
        let cancelled = false;
        const timer = setTimeout(async () => {
            try {
                const data = await quoteBooking({
                    courtId: qCourtId,
                    dateKey: qDate,
                    startTime: qStart,
                    endTime: qEnd,
                    phone: qPhone,
                    promoCode: qVoucher,
                });
                if (cancelled) return;
                setQuote({ status: 'ok', data, message: '', key: quoteKey });
                if (qPhone) setCustomerError('');
            } catch (error) {
                if (cancelled) return;
                const message = error.message;
                if (qVoucher && /khuyến mãi/i.test(message)) {
                    // Mã không dùng được: báo lỗi ở ô mã, báo giá lại không kèm mã
                    setVoucherError(message);
                    setVoucherCode('');
                } else if (qPhone && /khách hàng/i.test(message)) {
                    // SĐT chưa có tài khoản: báo lỗi ở ô SĐT, vẫn báo giá sân cho nhân viên xem
                    setCustomerError(message);
                    setRejectedPhone(qPhone);
                } else {
                    setQuote({ status: 'error', data: null, message, key: quoteKey });
                }
            }
        }, QUOTE_DELAY_MS);
        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
    }, [quoteKey, quoteBooking]);

    const total = quoteData ? quoteData.total : estimate;
    const payNow = payMode === 'full' ? total : 0;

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

    const changePhone = (value) => {
        setPhone(value.replace(/[^\d\s]/g, '').slice(0, 12));
        setCustomerError('');
        setRejectedPhone('');
        clearError('phone');
    };

    const applyVoucher = () => {
        const code = voucherInput.trim().toUpperCase();
        if (!code) return;
        setVoucherError('');
        setVoucherCode(code);
    };

    const removeVoucher = () => {
        setVoucherCode('');
        setVoucherInput('');
        setVoucherError('');
    };

    const resetForm = () => {
        setCourtId('');
        setSlotIndexes([]);
        setPhone('');
        setNote('');
        removeVoucher();
        setRejectedPhone('');
        setCustomerError('');
        setPayMode('later');
        setMethod('tien_mat');
        setErrors({});
        setCreated(null);
    };

    const handleSubmit = async () => {
        const next = {};
        if (!court) next.court = 'Vui lòng chọn sân.';
        else if (chosenSlots.length === 0) next.slots = 'Chọn ít nhất 1 khung giờ còn trống.';
        else if (!contiguous) next.slots = 'Các khung giờ của 1 đơn phải liền nhau. Đặt nhiều khoảng rời nhau thì tạo nhiều đơn.';
        if (!phoneValid) next.phone = 'Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.';
        else if (phoneDigits === rejectedPhone) next.phone = customerError || 'Số điện thoại chưa có tài khoản khách hàng.';
        setErrors(next);
        if (Object.keys(next).length > 0) {
            pushToast('Vui lòng kiểm tra lại thông tin đơn', 'error');
            return;
        }
        if (!isSlotFree(court.id, dateKey, chosenSlots)) {
            pushToast('Khung giờ vừa có người đặt, vui lòng chọn lại', 'error');
            return;
        }

        const noteText = note.trim();
        setSubmitting(true);
        try {
            const booking = await createBooking({
                courtId: court.id,
                dateKey,
                startTime,
                endTime,
                phone: phoneDigits,
                promoCode: voucherCode,
                payNow: payMode === 'full',
                method,
                note: source === 'dien_thoai' ? [PHONE_ORDER_NOTE, noteText].filter(Boolean).join('. ') : noteText,
            });
            setCreated(booking);
            pushToast(`Đã tạo đơn ${booking.code}`);
        } catch (error) {
            setErrors({ submit: error.message });
            pushToast(error.message, 'error');
            loadBookings(dateKey).catch(() => {});
        } finally {
            setSubmitting(false);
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
            { label: 'Sân', value: createdCourt?.name ?? created.courtId },
            { label: 'Thời gian', value: `${formatBookingTime(created)} · ${formatShortDate(created.dateKey)}` },
            { label: 'Đã thu / Tổng', value: `${formatPrice(created.paid)} / ${formatPrice(created.total)}` },
            { label: 'Mã QR nhận sân', value: created.qrCode },
            { label: 'Hóa đơn', value: `${created.invoiceCode} · ${created.paymentStatus}` },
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
                        description="Chỉ các khung còn trống mới chọn được. Chọn nhiều khung thì các khung phải liền nhau."
                        error={errors.court || errors.slots || (chosenSlots.length > 1 && !contiguous ? 'Các khung giờ của 1 đơn phải liền nhau.' : '')}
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
                                            {c.status === 'Bảo trì' ? 'Đang bảo trì' : free > 0 ? `Còn ${free} khung trống` : 'Đã kín lịch'}
                                        </p>
                                    </button>
                                );
                            })}
                            {visibleCourts.length === 0 && <p className="text-sm text-gray-500">Không có sân nào thuộc loại này.</p>}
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
                                                    {free ? formatPrice(cell.price) : UNAVAILABLE_LABEL[cell.status]}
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

                    <Step
                        number={2}
                        title="Thông tin khách hàng"
                        description="Khách cần có tài khoản SportHub. Hệ thống tìm khách theo số điện thoại và tự áp dụng thẻ thành viên."
                    >
                        <div className="grid sm:grid-cols-2 gap-4">
                            <div>
                                <label htmlFor="booking-phone" className={LABEL}>
                                    Số điện thoại
                                </label>
                                <input
                                    id="booking-phone"
                                    inputMode="tel"
                                    value={phone}
                                    onChange={(e) => changePhone(e.target.value)}
                                    placeholder="0912 345 678"
                                    className={INPUT}
                                />
                                {errors.phone && <p className="mt-1.5 text-xs text-red-600">{errors.phone}</p>}
                                {!errors.phone && phoneValid && phoneDigits === rejectedPhone && (
                                    <p className="mt-2 flex items-start gap-1.5 text-xs text-red-600">
                                        <UserRoundX className="w-3.5 h-3.5 shrink-0 mt-px" /> {customerError}
                                    </p>
                                )}
                                {customerName && (
                                    <div className="mt-2 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                                        <UserRoundCheck className="w-4 h-4 shrink-0" />
                                        <span className="flex-1">
                                            Khách hàng <b>{customerName}</b>
                                            {quoteData.cardCode && ` · Thẻ thành viên giảm ${quoteData.cardPercent}%`}
                                        </span>
                                    </div>
                                )}
                                {lookupPhone && !court && (
                                    <p className="mt-2 text-[11px] text-gray-500">Chọn sân và khung giờ để hệ thống tìm khách.</p>
                                )}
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

                            <div className="sm:col-span-2">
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
                                <p className={LABEL}>Thu tiền</p>
                                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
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
                                    Mã khuyến mãi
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
                                        placeholder="Nhập mã khách đưa, ví dụ WEEKEND10"
                                        className={`${INPUT} uppercase`}
                                    />
                                    <button type="button" onClick={applyVoucher} className={`${BTN.soft} shrink-0 whitespace-nowrap`}>
                                        <Ticket className="w-4 h-4" /> Áp dụng
                                    </button>
                                </div>
                                {voucherCode && (
                                    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-emerald-700">
                                        <CircleCheck className="w-3.5 h-3.5" /> {voucherCode}
                                        {quoteData ? `: giảm ${formatPrice(quoteData.promoDiscount)}` : ' (kiểm tra khi báo giá)'}
                                        <button type="button" onClick={removeVoucher} className="ml-1 text-gray-500 underline">
                                            Bỏ mã
                                        </button>
                                    </p>
                                )}
                                {voucherError && <p className="mt-1.5 text-xs text-red-600">{voucherError}</p>}
                                {!voucherCode && !voucherError && (
                                    <p className="mt-1.5 text-[11px] text-gray-500">
                                        Mã được kiểm tra trên máy chủ: còn hạn, còn lượt, đúng cơ sở và đủ giá trị đơn tối thiểu.
                                    </p>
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
                            <p className="text-xs text-white/80 mt-0.5">
                                {formatDateKey(dateKey)}
                                {chosenSlots.length > 0 && contiguous && ` · ${startTime} - ${displayTime(endTime)}`}
                            </p>
                        </div>

                        <div className="px-5 py-4 space-y-2 border-b border-dashed border-gray-200">
                            {chosenSlots.length === 0 && <p className="text-sm text-gray-500">Chưa chọn khung giờ</p>}
                            {quoteData
                                ? quoteData.segments.map((seg) => (
                                    <SummaryRow
                                        key={seg.start}
                                        label={`${seg.start} - ${displayTime(seg.end)} · ${seg.kind}`}
                                        value={formatPrice(seg.amount)}
                                    />
                                ))
                                : chosenSlots.map((i) => (
                                    <SummaryRow key={i} label={formatSlotLabel(TIME_SLOTS[i])} value={formatPrice(cells[i].price)} />
                                ))}
                            {quoteLoading && (
                                <p className="flex items-center gap-1.5 text-xs text-gray-500">
                                    <LoaderCircle className="w-3.5 h-3.5 animate-spin" /> Đang tính giá trên máy chủ...
                                </p>
                            )}
                            {quote.status === 'error' && quote.key === quoteKey && (
                                <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{quote.message}</p>
                            )}
                        </div>

                        <div className="px-5 py-4 space-y-2 border-b border-dashed border-gray-200">
                            <SummaryRow label="Khách hàng" value={customerName || 'Chưa xác định'} />
                            <SummaryRow label="Số điện thoại" value={phoneValid ? maskPhone(phoneDigits) : 'Chưa nhập'} />
                        </div>

                        <div className="px-5 py-4 space-y-2">
                            <SummaryRow label="Tạm tính" value={formatPrice(quoteData ? quoteData.subtotal : estimate)} />
                            {quoteData?.cardDiscount > 0 && (
                                <SummaryRow
                                    label={`Thẻ thành viên (-${quoteData.cardPercent}%)`}
                                    value={`-${formatPrice(quoteData.cardDiscount)}`}
                                    tone="text-emerald-700"
                                />
                            )}
                            {quoteData?.promoDiscount > 0 && (
                                <SummaryRow
                                    label={`Khuyến mãi (${quoteData.promoCode})`}
                                    value={`-${formatPrice(quoteData.promoDiscount)}`}
                                    tone="text-emerald-700"
                                />
                            )}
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

                            {errors.submit && <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">{errors.submit}</p>}

                            <button type="button" onClick={handleSubmit} disabled={submitting} className={`${BTN.primary} w-full py-3 mt-3`}>
                                {submitting ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <CircleCheck className="w-4 h-4" />}
                                {submitting ? 'Đang tạo đơn...' : 'Xác nhận tạo đơn'}
                            </button>
                            <p className="flex items-center justify-center gap-1 text-[11px] text-gray-500">
                                <CreditCard className="w-3 h-3" /> Giá cuối cùng do máy chủ tính khi tạo đơn.
                            </p>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
};

export default CreateBookingPageStaff;
