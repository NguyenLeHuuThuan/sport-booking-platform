import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import ModalOwner from './ModalOwner';
import PaymentBadgeOwner from './PaymentBadgeOwner';
import { BTN } from './uiOwner';
import { BOOKING_SOURCE_LABEL } from '../services/dashboardServiceOwner';
import { formatDate, formatPhone, formatVnd, maskPhone } from '../services/formatServiceOwner';

const Row = ({ label, children }) => (
    <div className="flex items-start justify-between gap-4 py-2 text-sm">
        <span className="text-gray-500">{label}</span>
        <span className="text-right font-medium text-gray-900">{children}</span>
    </div>
);

// Chi tiết một đơn đặt; số điện thoại khách được che, bấm biểu tượng mắt mới hiện
const BookingDetailModalOwner = ({ booking, onClose }) => {
    const [showPhone, setShowPhone] = useState(false);

    return (
        <ModalOwner
            title={`Đơn ${booking.code}`}
            subtitle={<PaymentBadgeOwner payment={booking.payment} />}
            onClose={onClose}
            width="max-w-md"
            footer={
                <button type="button" className={BTN.secondary} onClick={onClose}>
                    Đóng
                </button>
            }
        >
            <div className="divide-y divide-gray-50">
                <Row label="Khách hàng">{booking.customer}</Row>
                <Row label="Số điện thoại">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                        {showPhone ? formatPhone(booking.phone) : maskPhone(booking.phone)}
                        <button
                            type="button"
                            onClick={() => setShowPhone((v) => !v)}
                            className="text-gray-400 hover:text-[#146C43]"
                            title={showPhone ? 'Ẩn số điện thoại' : 'Hiện số điện thoại'}
                        >
                            {showPhone ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </span>
                </Row>
                <Row label="Sân">{booking.court}</Row>
                <Row label="Thời gian">
                    {booking.start} - {booking.end} · {formatDate(booking.date)}
                </Row>
                <Row label="Nguồn đặt">{BOOKING_SOURCE_LABEL[booking.source]}</Row>
                <Row label="Số tiền">
                    <span className={booking.cancelled ? 'text-gray-400 line-through' : ''}>{formatVnd(booking.amount)}</span>
                </Row>
            </div>
        </ModalOwner>
    );
};

export default BookingDetailModalOwner;
