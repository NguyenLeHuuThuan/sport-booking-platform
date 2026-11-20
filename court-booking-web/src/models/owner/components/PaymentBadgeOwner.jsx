import { CircleCheck, QrCode, CreditCard, Wallet, Store, Clock3, RotateCcw } from 'lucide-react';
import { PAYMENT_INFO } from '../services/dashboardServiceOwner';

const PAYMENT_ICON = {
    momo: CircleCheck,
    vietqr: QrCode,
    the_thanh_vien: CreditCard,
    coc_100: CircleCheck,
    coc_50: Wallet,
    tai_quay: Store,
    cho_tt: Clock3,
    hoan_tien: RotateCcw,
};

const TONE_CLASS = {
    paid: 'bg-[#DDF5E6] text-[#146C43]',
    partial: 'bg-amber-50 text-amber-700',
    counter: 'bg-[#E3EAF4] text-[#3B4A63]',
    pending: 'bg-gray-100 text-gray-600',
    refund: 'bg-red-50 text-red-600',
};

// Nhãn trạng thái thanh toán của một đơn (luôn có biểu tượng + chữ, không chỉ dựa vào màu)
const PaymentBadgeOwner = ({ payment }) => {
    const info = PAYMENT_INFO[payment];
    if (!info) return null;
    const Icon = PAYMENT_ICON[payment];
    return (
        <span className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold whitespace-nowrap ${TONE_CLASS[info.tone]}`}>
            <Icon className="h-3 w-3" />
            {info.label}
        </span>
    );
};

export default PaymentBadgeOwner;
