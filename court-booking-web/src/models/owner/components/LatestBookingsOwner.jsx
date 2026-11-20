import { useState } from 'react';
import { Clock3, ArrowRight, Volleyball, CircleDot, Feather } from 'lucide-react';
import PaymentBadgeOwner from './PaymentBadgeOwner';
import TransactionsModalOwner from './TransactionsModalOwner';
import BookingDetailModalOwner from './BookingDetailModalOwner';
import { CARD } from './uiOwner';
import { formatVnd, relativeDayLabel } from '../services/formatServiceOwner';

const SPORT_ICON = { bong_da: Volleyball, pickleball: CircleDot, cau_long: Feather };

const LatestBookingsOwner = ({ transactions, now }) => {
    const [showAll, setShowAll] = useState(false);
    const [selected, setSelected] = useState(null);

    const latest = [...transactions].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

    return (
        <section className={`${CARD} p-5 flex flex-col`}>
            <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-[17px] font-bold text-gray-900">
                    <Clock3 className="h-5 w-5 text-[#146C43]" /> Đơn đặt mới nhất
                </h2>
                <span className="relative flex h-2.5 w-2.5" title="Cập nhật trực tiếp">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#146C43] opacity-40" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#146C43]" />
                </span>
            </div>

            <ul className="mt-4 space-y-2.5 flex-1">
                {latest.map((b) => {
                    const Icon = SPORT_ICON[b.sport];
                    return (
                        <li key={b.id}>
                            <button
                                type="button"
                                onClick={() => setSelected(b)}
                                className="w-full rounded-xl bg-[#F1F4F8] px-3 py-2.5 text-left transition hover:bg-[#E7ECF3]"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-[#146C43]">{b.code}</span>
                                    {b.payment !== 'cho_tt' && <PaymentBadgeOwner payment={b.payment} />}
                                </div>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                    <span className="truncate text-sm font-semibold text-gray-900">{b.customer}</span>
                                    <span className="text-sm font-bold text-gray-900">{formatVnd(b.amount)}</span>
                                </div>
                                <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] text-gray-600">
                                    <span className="flex items-center gap-1">
                                        <Icon className="h-3 w-3 text-[#146C43]" /> {b.court}
                                    </span>
                                    <span className="tabular-nums">
                                        {b.start} - {b.end} ({relativeDayLabel(new Date(b.date), now)})
                                    </span>
                                </div>
                            </button>
                        </li>
                    );
                })}
            </ul>

            <button
                type="button"
                onClick={() => setShowAll(true)}
                className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#E3ECF7] py-2.5 text-sm font-semibold text-[#1E3A5F] transition hover:bg-[#D3E1F2]"
            >
                Xem tất cả giao dịch <ArrowRight className="h-4 w-4" />
            </button>

            {showAll && (
                <TransactionsModalOwner
                    transactions={transactions}
                    now={now}
                    onClose={() => setShowAll(false)}
                    onSelect={(booking) => {
                        setShowAll(false);
                        setSelected(booking);
                    }}
                />
            )}
            {selected && <BookingDetailModalOwner booking={selected} onClose={() => setSelected(null)} />}
        </section>
    );
};

export default LatestBookingsOwner;
