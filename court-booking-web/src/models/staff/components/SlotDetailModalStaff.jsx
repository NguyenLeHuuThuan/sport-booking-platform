import { useState } from 'react';
import { Clock, MapPin, User, Phone, Hash, StickyNote, Wallet, Radio, Timer } from 'lucide-react';
import ModalStaff from './ModalStaff';
import PhoneRevealStaff from './PhoneRevealStaff';
import { BTN } from './uiStaff';
import {
    ANY_DATE,
    BLOCK_TYPE,
    BOOKING_SOURCE_LABEL,
    SLOT_STATUS,
    TIME_SLOTS,
    formatCountdown,
    formatDateKey,
    formatPrice,
    formatBookingTime,
    formatSlotLabel,
    formatSlotRange,
    getPaymentLabel,
    getRemaining,
} from '../services/scheduleServiceStaff';

const STATUS_INFO = {
    [SLOT_STATUS.TRONG]: { label: 'Trống (Sẵn sàng)', dot: 'bg-[#6FCF97]' },
    [SLOT_STATUS.DA_QUA]: { label: 'Khung giờ đã qua', dot: 'bg-gray-300' },
    [SLOT_STATUS.NGOAI_GIO]: { label: 'Ngoài giờ mở cửa', dot: 'bg-gray-300' },
    [SLOT_STATUS.DAT_TRUOC]: { label: 'Đã đặt trước', dot: 'bg-[#4B5563]' },
    [SLOT_STATUS.DANG_SU_DUNG]: { label: 'Đang sử dụng', dot: 'bg-[#34C38F]' },
    [SLOT_STATUS.HOAN_THANH]: { label: 'Đã hoàn thành', dot: 'bg-gray-400' },
    [SLOT_STATUS.GIU_TAM]: { label: 'Giữ tạm (10p)', dot: 'bg-[#C3CCDA]' },
    [SLOT_STATUS.BAO_TRI]: { label: 'Sân đang bảo trì', dot: 'bg-[#C81E1E]' },
    [SLOT_STATUS.KHOA]: { label: 'Khóa nội bộ', dot: 'bg-[#C81E1E]' },
};

// Các thao tác theo từng trạng thái ô ('askCancel' = hỏi xác nhận trước khi hủy)
const ACTIONS_BY_STATUS = {
    [SLOT_STATUS.TRONG]: [{ key: 'create', label: 'Tạo đơn tại khung giờ này', variant: 'primary' }],
    [SLOT_STATUS.DAT_TRUOC]: [
        { key: 'askCancel', label: 'Hủy đơn', variant: 'danger' },
        { key: 'checkin', label: 'Check-in nhận sân', variant: 'primary' },
    ],
    [SLOT_STATUS.HOAN_THANH]: [{ key: 'checkin', label: 'Xem chi tiết đơn', variant: 'secondary' }],
    [SLOT_STATUS.GIU_TAM]: [
        { key: 'release', label: 'Hủy giữ chỗ', variant: 'danger' },
        { key: 'confirmHold', label: 'Xác nhận đặt sân', variant: 'primary' },
    ],
    [SLOT_STATUS.BAO_TRI]: [{ key: 'release', label: 'Mở lại sân', variant: 'primary' }],
    [SLOT_STATUS.KHOA]: [{ key: 'release', label: 'Mở lại khung giờ', variant: 'primary' }],
    [SLOT_STATUS.DA_QUA]: [],
    [SLOT_STATUS.NGOAI_GIO]: [],
};

const InfoRow = ({ icon: Icon, label, children }) => (
    <div className="flex items-start gap-3 py-2">
        <Icon className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
        <span className="w-28 text-xs text-gray-500 shrink-0 pt-px">{label}</span>
        <span className="text-sm font-medium text-gray-900 min-w-0">{children}</span>
    </div>
);

const SlotDetailModalStaff = ({ selection, now, onClose, onAction }) => {
    const [confirmCancel, setConfirmCancel] = useState(false);

    if (!selection) return null;

    const { court, slotIndex, dateKey, cell } = selection;
    const { status, booking, block } = cell;
    const info = STATUS_INFO[status];
    let timeLabel = formatSlotLabel(TIME_SLOTS[slotIndex]);
    if (booking) timeLabel = formatBookingTime(booking);
    else if (block) timeLabel = block.dateKey === ANY_DATE ? 'Cả ngày, đến khi mở lại sân' : formatSlotRange(block.slotIndexes);

    let actions = ACTIONS_BY_STATUS[status] ?? [];
    if (status === SLOT_STATUS.DANG_SU_DUNG) {
        const remaining = getRemaining(booking);
        actions =
            remaining > 0
                ? [{ key: 'checkin', label: `Thu ${formatPrice(remaining)} & trả sân`, variant: 'primary' }]
                : [{ key: 'finish', label: 'Kết thúc & trả sân', variant: 'primary' }];
    }

    const footer = confirmCancel ? (
        <>
            <span className="mr-auto text-sm font-medium text-red-600">Hủy đơn {booking.code}?</span>
            <button type="button" className={BTN.secondary} onClick={() => setConfirmCancel(false)}>
                Không
            </button>
            <button type="button" className={BTN.dangerSolid} onClick={() => onAction('cancel')}>
                Xác nhận hủy
            </button>
        </>
    ) : actions.length > 0 ? (
        actions.map((a) => (
            <button
                key={a.key}
                type="button"
                className={BTN[a.variant]}
                onClick={() => (a.key === 'askCancel' ? setConfirmCancel(true) : onAction(a.key))}
            >
                {a.label}
            </button>
        ))
    ) : (
        <button type="button" className={BTN.secondary} onClick={onClose}>
            Đóng
        </button>
    );

    return (
        <ModalStaff
            title="Chi tiết khung giờ"
            subtitle={
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                    <span className={`w-2.5 h-2.5 rounded-full ${info.dot}`} />
                    {info.label}
                </span>
            }
            onClose={onClose}
            footer={footer}
        >
            <InfoRow icon={MapPin} label="Sân">
                {court.name}
            </InfoRow>
            <InfoRow icon={Clock} label="Thời gian">
                {timeLabel} · {formatDateKey(dateKey)}
            </InfoRow>

            {booking && (
                <>
                    <InfoRow icon={Hash} label="Mã booking">
                        {booking.code}
                    </InfoRow>
                    <InfoRow icon={User} label="Khách hàng">
                        {booking.customer}
                    </InfoRow>
                    <InfoRow icon={Phone} label="Số điện thoại">
                        <PhoneRevealStaff phone={booking.phone} />
                    </InfoRow>
                    <InfoRow icon={Radio} label="Nguồn đặt">
                        {BOOKING_SOURCE_LABEL[booking.source]}
                    </InfoRow>
                    <InfoRow icon={Wallet} label="Thanh toán">
                        {formatPrice(booking.paid)} / {formatPrice(booking.total)}{' '}
                        <span className="text-xs font-normal text-gray-500">({getPaymentLabel(booking)})</span>
                    </InfoRow>
                    {booking.activity && (
                        <InfoRow icon={StickyNote} label="Hoạt động">
                            {booking.activity}
                        </InfoRow>
                    )}
                </>
            )}

            {block && (
                <>
                    {block.customer && (
                        <InfoRow icon={User} label="Khách hàng">
                            {block.customer}
                        </InfoRow>
                    )}
                    {block.phone && (
                        <InfoRow icon={Phone} label="Số điện thoại">
                            <PhoneRevealStaff phone={block.phone} />
                        </InfoRow>
                    )}
                    <InfoRow icon={StickyNote} label={block.type === BLOCK_TYPE.GIU_TAM ? 'Ghi chú' : 'Lý do'}>
                        {block.note}
                    </InfoRow>
                    {block.expiresAt && (
                        <InfoRow icon={Timer} label="Tự hủy sau">
                            {formatCountdown(block.expiresAt - now.getTime())}
                        </InfoRow>
                    )}
                </>
            )}

            {cell.price !== undefined && (
                <InfoRow icon={Wallet} label="Đơn giá">
                    {formatPrice(cell.price)}
                </InfoRow>
            )}

            {status === SLOT_STATUS.BAO_TRI && (
                <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    Mở lại sân sẽ mở toàn bộ các khung giờ của sân này.
                </p>
            )}

            {status === SLOT_STATUS.NGOAI_GIO && (
                <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    Khung giờ này nằm ngoài giờ mở cửa của cơ sở nên không nhận đặt sân.
                </p>
            )}

            {status === SLOT_STATUS.DA_QUA && (
                <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded-lg px-3 py-2">
                    Khung giờ đã kết thúc nên không thể tạo đơn mới.
                </p>
            )}
        </ModalStaff>
    );
};

export default SlotDetailModalStaff;
