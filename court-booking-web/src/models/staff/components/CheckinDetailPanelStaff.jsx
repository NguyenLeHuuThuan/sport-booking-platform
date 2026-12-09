import { useState } from 'react';
import { X, MapPin, CalendarDays, Clock, Radio, CircleCheck, Ban, LogOut, Info, TriangleAlert, QrCode, ReceiptText } from 'lucide-react';
import BookingStatusBadgeStaff from './BookingStatusBadgeStaff';
import PhoneRevealStaff from './PhoneRevealStaff';
import QrPreviewStaff from './QrPreviewStaff';
import { BTN, CARD, LABEL, segmentClass } from './uiStaff';
import {
    BOOKING_SOURCE_LABEL,
    BOOKING_STATUS,
    HINT_TONE,
    PAYMENT_METHODS,
    formatDuration,
    formatPrice,
    formatBookingTime,
    formatShortDate,
    formatTime,
    getBookingStart,
    getInitials,
    getPaymentLabel,
    getRemaining,
    getTimingHint,
    toDateKey,
} from '../services/scheduleServiceStaff';

const CANCEL_REASONS = ['Khách báo hủy', 'Khách không đến', 'Sân gặp sự cố', 'Đặt trùng lịch'];

const NOTE_STYLE = {
    info: { cls: 'bg-sky-50 text-sky-800', icon: Info },
    warn: { cls: 'bg-amber-50 text-amber-800', icon: TriangleAlert },
    ok: { cls: 'bg-emerald-50 text-emerald-800', icon: CircleCheck },
    danger: { cls: 'bg-red-50 text-red-700', icon: Ban },
};

const Note = ({ tone, children }) => {
    const style = NOTE_STYLE[tone];
    const Icon = style.icon;
    return (
        <div className={`flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed ${style.cls}`}>
            <Icon className="w-4 h-4 shrink-0 mt-px" />
            <span>{children}</span>
        </div>
    );
};

const InfoItem = ({ icon: Icon, label, value }) => (
    <div className="min-w-0">
        <dt className="flex items-center gap-1.5 text-[11px] text-gray-500">
            <Icon className="w-3.5 h-3.5" /> {label}
        </dt>
        <dd className="text-sm font-medium text-gray-900 mt-0.5 truncate">{value}</dd>
    </div>
);

const MoneyRow = ({ label, value, strong = false, tone = 'text-gray-900' }) => (
    <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">{label}</span>
        <span className={`tabular-nums ${strong ? 'font-semibold' : ''} ${tone}`}>{value}</span>
    </div>
);

// Chọn thu ngay / thu sau và hình thức thanh toán.
// Mỗi đơn có 1 hóa đơn nên luôn thu 1 lần toàn bộ số tiền còn lại (CSDL chưa hỗ trợ đặt cọc nhiều lần).
const PaymentInputs = ({ booking, remaining, method, onMethodChange, collect, onCollectChange, allowLater }) => (
    <div className="space-y-3">
        {allowLater && (
            <div>
                <p className={LABEL}>Thu tiền khi nhận sân</p>
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                    <button type="button" onClick={() => onCollectChange(true)} className={segmentClass(collect)}>
                        Thu đủ {formatPrice(remaining)}
                    </button>
                    <button type="button" onClick={() => onCollectChange(false)} className={segmentClass(!collect)}>
                        Thu sau
                    </button>
                </div>
            </div>
        )}

        {collect && (
            <>
                <div>
                    <p className={LABEL}>Hình thức thanh toán</p>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                        {PAYMENT_METHODS.map((m) => (
                            <button key={m.key} type="button" onClick={() => onMethodChange(m.key)} className={segmentClass(method === m.key)}>
                                {m.label}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#F6F8FB] px-3 py-2.5">
                    <span className="text-xs font-semibold text-gray-700">Số tiền thu</span>
                    <span className="text-base font-semibold tabular-nums text-gray-900">{formatPrice(remaining)}</span>
                </div>
                {method === 'qr' && <QrPreviewStaff code={booking.code} amount={remaining} />}
            </>
        )}
    </div>
);

const CheckinDetailPanelStaff = ({ booking, courtName, now, visitCount, busy = false, onCheckIn, onCollect, onFinish, onCancel, onClose }) => {
    const remaining = getRemaining(booking);
    const [method, setMethod] = useState('tien_mat');
    const [collect, setCollect] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [reason, setReason] = useState(CANCEL_REASONS[0]);

    const isToday = booking.dateKey === toDateKey(now);
    const minutesToStart = (getBookingStart(booking) - now) / 60000;
    const hint = getTimingHint(booking, now);
    const paidPercent = booking.total ? Math.round((booking.paid / booking.total) * 100) : 100;
    const isWaiting = booking.status === BOOKING_STATUS.CHO_NHAN_SAN;
    const isPlaying = booking.status === BOOKING_STATUS.DANG_SU_DUNG;
    const canCollect = remaining > 0 && ((isWaiting && isToday) || isPlaying);
    const discountSources = [booking.promoCode, booking.cardCode && 'thẻ thành viên'].filter(Boolean);

    return (
        <section className={`${CARD} overflow-hidden`}>
            {/* Mã đơn & trạng thái */}
            <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
                <div>
                    <p className="text-xs text-gray-500">Mã booking</p>
                    <p className="text-xl font-semibold text-gray-900 tracking-tight">{booking.code}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                        <BookingStatusBadgeStaff status={booking.status} />
                        <span className={`text-xs font-medium ${HINT_TONE[hint.tone]}`}>{hint.text}</span>
                    </div>
                </div>
                <button type="button" onClick={onClose} aria-label="Đóng" className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100">
                    <X className="w-5 h-5" />
                </button>
            </div>

            {/* Khách hàng */}
            <div className="px-5 py-4 flex items-center gap-3 border-b border-gray-100">
                <div className="w-11 h-11 rounded-full bg-[#146C43] text-white flex items-center justify-center text-sm font-semibold shrink-0">
                    {getInitials(booking.customer)}
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">{booking.customer}</p>
                    <PhoneRevealStaff phone={booking.phone} className="text-xs text-gray-600" />
                </div>
                <span
                    className={`text-[11px] font-semibold px-2 py-1 rounded-full whitespace-nowrap ${visitCount >= 2 ? 'bg-amber-50 text-amber-700' : 'bg-sky-50 text-sky-700'
                        }`}
                >
                    {visitCount >= 2 ? `Khách quen · ${visitCount} lượt` : 'Khách mới'}
                </span>
            </div>

            {/* Thông tin đơn */}
            <dl className="px-5 py-4 grid grid-cols-2 gap-x-4 gap-y-3 border-b border-gray-100">
                <InfoItem icon={MapPin} label="Sân" value={courtName} />
                <InfoItem icon={CalendarDays} label="Ngày" value={isToday ? `Hôm nay (${formatShortDate(booking.dateKey)})` : formatShortDate(booking.dateKey)} />
                <InfoItem icon={Clock} label="Khung giờ" value={formatBookingTime(booking)} />
                <InfoItem icon={Radio} label="Nguồn đặt" value={BOOKING_SOURCE_LABEL[booking.source]} />
                <InfoItem icon={QrCode} label="Mã QR nhận sân" value={booking.qrCode || '—'} />
                <InfoItem icon={ReceiptText} label="Hóa đơn" value={booking.invoiceCode ? `${booking.invoiceCode} · ${getPaymentLabel(booking)}` : '—'} />
            </dl>

            {/* Thanh toán */}
            <div className="px-5 py-4 border-b border-gray-100 space-y-2">
                <MoneyRow label="Tạm tính" value={formatPrice(booking.subtotal)} />
                {booking.discount > 0 && (
                    <MoneyRow
                        label={discountSources.length ? `Giảm giá (${discountSources.join(', ')})` : 'Giảm giá'}
                        value={`-${formatPrice(booking.discount)}`}
                        tone="text-emerald-700"
                    />
                )}
                <MoneyRow label="Tổng cộng" value={formatPrice(booking.total)} strong />
                <MoneyRow label="Đã thanh toán" value={formatPrice(booking.paid)} />
                <div className="h-1.5 rounded-full bg-gray-100 overflow-hidden">
                    <div className="h-full rounded-full bg-[#146C43] transition-all" style={{ width: `${paidPercent}%` }} />
                </div>
                <MoneyRow
                    label={booking.status === BOOKING_STATUS.DA_HUY ? 'Còn lại (đơn đã hủy, không thu)' : 'Còn lại'}
                    value={formatPrice(remaining)}
                    strong
                    tone={remaining > 0 ? 'text-red-600' : 'text-emerald-700'}
                />
            </div>

            {/* Thao tác theo trạng thái */}
            <div className="px-5 py-4 space-y-3">
                {isWaiting && !isToday && (
                    <Note tone="info">Đơn của ngày {formatShortDate(booking.dateKey)}, chỉ check-in được vào đúng ngày chơi.</Note>
                )}
                {isWaiting && isToday && minutesToStart > 30 && (
                    <Note tone="warn">Còn {formatDuration(minutesToStart)} nữa mới đến giờ chơi, kiểm tra kỹ trước khi giao sân.</Note>
                )}

                {canCollect && !cancelling && (
                    <PaymentInputs
                        booking={booking}
                        remaining={remaining}
                        method={method}
                        onMethodChange={setMethod}
                        collect={isWaiting ? collect : true}
                        onCollectChange={setCollect}
                        allowLater={isWaiting}
                    />
                )}

                {isWaiting && isToday && !cancelling && (
                    <button
                        type="button"
                        className={`${BTN.primary} w-full py-3`}
                        disabled={busy}
                        onClick={() => onCheckIn(collect && remaining > 0, method)}
                    >
                        <CircleCheck className="w-4 h-4" />
                        {collect && remaining > 0 ? `Check-in & thu ${formatPrice(remaining)}` : 'Check-in (thu tiền sau)'}
                    </button>
                )}

                {isPlaying && (
                    <>
                        {remaining > 0 && (
                            <button type="button" className={`${BTN.soft} w-full`} disabled={busy} onClick={() => onCollect(method)}>
                                Chỉ thu {formatPrice(remaining)}
                            </button>
                        )}
                        <button
                            type="button"
                            className={`${BTN.primary} w-full py-3`}
                            disabled={busy}
                            onClick={() => onFinish(remaining > 0 ? method : null)}
                        >
                            <LogOut className="w-4 h-4" />
                            {remaining > 0 ? `Thu ${formatPrice(remaining)} & trả sân` : 'Kết thúc & trả sân'}
                        </button>
                    </>
                )}

                {booking.status === BOOKING_STATUS.HOAN_THANH && (
                    <Note tone="ok">
                        Đã trả sân{booking.finishedAt ? ` lúc ${formatTime(booking.finishedAt)}` : ''}, đã thu đủ {formatPrice(booking.total)}.
                    </Note>
                )}

                {booking.status === BOOKING_STATUS.DA_HUY && (
                    <Note tone="danger">
                        Đơn đã hủy{booking.cancelReason ? ` · ${booking.cancelReason}` : ''}
                        {booking.refunded ? ' · Hóa đơn chuyển sang "Đã hoàn tiền"' : ''}
                    </Note>
                )}

                {isWaiting &&
                    (cancelling ? (
                        <div className="rounded-xl border border-red-100 bg-red-50/60 p-3 space-y-2.5">
                            <p className="text-xs font-semibold text-red-700">Chọn lý do hủy đơn {booking.code}</p>
                            <div className="flex flex-wrap gap-1.5">
                                {CANCEL_REASONS.map((r) => (
                                    <button
                                        key={r}
                                        type="button"
                                        onClick={() => setReason(r)}
                                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition ${reason === r ? 'bg-red-600 text-white' : 'bg-white text-gray-700 border border-gray-200 hover:border-red-300'
                                            }`}
                                    >
                                        {r}
                                    </button>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <button type="button" className={`${BTN.secondary} flex-1`} onClick={() => setCancelling(false)}>
                                    Quay lại
                                </button>
                                <button type="button" className={`${BTN.dangerSolid} flex-1`} disabled={busy} onClick={() => onCancel(reason)}>
                                    Xác nhận hủy
                                </button>
                            </div>
                        </div>
                    ) : (
                        <button type="button" className={`${BTN.ghost} w-full text-red-600 hover:bg-red-50`} onClick={() => setCancelling(true)}>
                            <Ban className="w-4 h-4" /> Hủy đơn
                        </button>
                    ))}
            </div>
        </section>
    );
};

export default CheckinDetailPanelStaff;
