import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import ModalOwner from './ModalOwner';
import PaymentBadgeOwner from './PaymentBadgeOwner';
import { BTN, INPUT, chipClass, countBadgeClass } from './uiOwner';
import { PAYMENT_INFO } from '../services/dashboardServiceOwner';
import { formatDate, formatShortDate, formatVnd, matchesKeyword, toDateKey } from '../services/formatServiceOwner';

const FILTERS = [
    { key: 'all', label: 'Tất cả', match: () => true },
    { key: 'paid', label: 'Đã thanh toán', match: (t) => PAYMENT_INFO[t.payment].tone === 'paid' },
    { key: 'pending', label: 'Chờ / trả tại quầy', match: (t) => ['pending', 'counter', 'partial'].includes(PAYMENT_INFO[t.payment].tone) },
    { key: 'cancelled', label: 'Đã hủy', match: (t) => t.cancelled },
];

// Xuất CSV (mở được bằng Excel, có BOM UTF-8). Không xuất số điện thoại khách để tránh lộ thông tin.
const exportCsv = (rows, now) => {
    const header = ['Mã đơn', 'Khách hàng', 'Sân', 'Ngày', 'Giờ', 'Số tiền (đ)', 'Thanh toán'];
    const escape = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const lines = rows.map((t) =>
        [t.code, t.customer, t.court, formatDate(t.date), `${t.start} - ${t.end}`, t.amount, PAYMENT_INFO[t.payment].label].map(escape).join(',')
    );
    const bom = String.fromCharCode(0xfeff); // giúp Excel đọc đúng tiếng Việt
    const blob = new Blob([bom + [header.map(escape).join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `giao-dich-${toDateKey(now)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
};

const TransactionsModalOwner = ({ transactions, now, onClose, onSelect }) => {
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');

    const searched = transactions
        .filter((t) => matchesKeyword([t.code, t.customer, t.court], query))
        .sort((a, b) => b.createdAt - a.createdAt);
    const counts = Object.fromEntries(FILTERS.map((f) => [f.key, searched.filter(f.match).length]));
    const rows = searched.filter(FILTERS.find((f) => f.key === filter).match);
    const total = rows.filter((t) => !t.cancelled).reduce((sum, t) => sum + t.amount, 0);

    return (
        <ModalOwner
            title="Tất cả giao dịch"
            subtitle={`${rows.length} giao dịch · Tổng thu ${formatVnd(total)} (không tính đơn hủy)`}
            onClose={onClose}
            width="max-w-4xl"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={() => exportCsv(rows, now)} disabled={rows.length === 0}>
                        <Download className="h-4 w-4" /> Xuất CSV
                    </button>
                    <button type="button" className={BTN.primary} onClick={onClose}>
                        Xong
                    </button>
                </>
            }
        >
            <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-56">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã đơn, tên khách, sân..." className={`${INPUT} pl-9`} />
                </div>
                {FILTERS.map((f) => (
                    <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                        {f.label}
                        <span className={countBadgeClass(filter === f.key)}>{counts[f.key]}</span>
                    </button>
                ))}
            </div>

            <div className="mt-4 overflow-x-auto">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="text-left text-xs text-gray-500">
                            <th className="py-2 pr-3 font-semibold">Mã đơn</th>
                            <th className="py-2 px-3 font-semibold">Khách hàng</th>
                            <th className="py-2 px-3 font-semibold">Sân</th>
                            <th className="py-2 px-3 font-semibold">Thời gian</th>
                            <th className="py-2 px-3 font-semibold text-right">Số tiền</th>
                            <th className="py-2 pl-3 font-semibold">Thanh toán</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {rows.map((t) => (
                            <tr key={t.id} onClick={() => onSelect(t)} className="cursor-pointer hover:bg-gray-50">
                                <td className="py-2.5 pr-3 font-semibold text-[#146C43]">{t.code}</td>
                                <td className="py-2.5 px-3 text-gray-900">{t.customer}</td>
                                <td className="py-2.5 px-3 text-gray-700">{t.court}</td>
                                <td className="py-2.5 px-3 text-gray-700 tabular-nums">
                                    {t.start} - {t.end} · {formatShortDate(t.date)}
                                </td>
                                <td className={`py-2.5 px-3 text-right font-semibold tabular-nums ${t.cancelled ? 'text-gray-400 line-through' : 'text-gray-900'}`}>
                                    {formatVnd(t.amount)}
                                </td>
                                <td className="py-2.5 pl-3">
                                    <PaymentBadgeOwner payment={t.payment} />
                                </td>
                            </tr>
                        ))}
                        {rows.length === 0 && (
                            <tr>
                                <td colSpan={6} className="py-10 text-center text-sm text-gray-500">
                                    Không có giao dịch phù hợp.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </ModalOwner>
    );
};

export default TransactionsModalOwner;
