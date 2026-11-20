import { BOOKING_STATUS_META } from '../services/scheduleServiceStaff';

const BookingStatusBadgeStaff = ({ status }) => {
    const meta = BOOKING_STATUS_META[status];
    if (!meta) return null;
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold ring-1 ring-inset whitespace-nowrap ${meta.badge}`}
        >
            <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
        </span>
    );
};

export default BookingStatusBadgeStaff;
