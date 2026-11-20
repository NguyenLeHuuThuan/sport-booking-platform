import { Copy, PauseCircle, PlayCircle, Trash2, TriangleAlert } from 'lucide-react';
import { TIME_WINDOWS, VOUCHER_SPORTS, VOUCHER_STATUS } from '../services/marketingServiceOwner';
import { formatShortDate } from '../services/formatServiceOwner';

const STUB_COLOR = {
    dang_chay: 'bg-[#146C43]',
    len_lich: 'bg-[#1D4ED8]',
    tam_dung: 'bg-[#B45309]',
    het_han: 'bg-gray-400',
};

const shortK = (vnd) => `${Math.round(vnd / 1000)}K`;

const voucherValueLabel = (v) => (v.type === 'percent' ? `-${v.value}%` : `-${shortK(v.value)}`);

const conditionsOf = (v) => {
    const list = [];
    if (v.minOrder > 0) list.push(`Đơn từ ${shortK(v.minOrder)}`);
    if (!v.sports.includes('all')) list.push(v.sports.map((s) => VOUCHER_SPORTS.find((x) => x.key === s)?.label).join(' & '));
    if (v.timeWindow !== 'all') list.push(TIME_WINDOWS.find((t) => t.key === v.timeWindow)?.label);
    list.push(`${v.perCustomer} lần/khách`);
    return list;
};

// Thẻ voucher dạng "vé": cuống bên trái là mức giảm, thân là điều kiện & hạn mức
const VoucherTicketOwner = ({ voucher, preview = false, onCopy, onTogglePause, onDelete }) => {
    const status = VOUCHER_STATUS[voucher.status];
    const usage = voucher.limit ? Math.min(100, Math.round((voucher.used / voucher.limit) * 100)) : 0;
    const nearLimit = usage >= 90 && voucher.status !== 'het_han';

    return (
        <article className={`flex overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-[0_1px_3px_rgba(16,24,40,0.05)] ${voucher.status === 'het_han' ? 'opacity-75' : ''}`}>
            <div className={`relative flex w-28 shrink-0 flex-col items-center justify-center px-2 py-4 text-white ${STUB_COLOR[voucher.status]}`}>
                <span className="text-2xl font-bold">{voucherValueLabel(voucher)}</span>
                <span className="mt-1 text-center text-[10px] font-semibold uppercase tracking-wider text-white/80">
                    {voucher.type === 'percent' && voucher.maxDiscount ? `Tối đa ${shortK(voucher.maxDiscount)}` : 'Giảm thẳng'}
                </span>
                <span className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-[#F5F7FA]" />
                <span className="absolute -bottom-2 -right-2 h-4 w-4 rounded-full bg-[#F5F7FA]" />
            </div>

            <div className="min-w-0 flex-1 border-l-2 border-dashed border-gray-200 p-4">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <button
                            type="button"
                            onClick={onCopy}
                            disabled={preview}
                            title="Sao chép mã"
                            className="inline-flex items-center gap-1.5 font-mono text-[15px] font-bold tracking-wide text-gray-900 hover:text-[#146C43] disabled:hover:text-gray-900"
                        >
                            {voucher.code || 'MAVOUCHER'}
                            {!preview && <Copy className="h-3.5 w-3.5 text-gray-400" />}
                        </button>
                        <p className="truncate text-sm text-gray-700">{voucher.title || 'Tên chương trình khuyến mãi'}</p>
                    </div>
                    <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.badge}`}>{status.label}</span>
                </div>

                <div className="mt-2 flex flex-wrap gap-1.5">
                    {conditionsOf(voucher).map((c) => (
                        <span key={c} className="rounded-md bg-[#F1F4F8] px-2 py-0.5 text-[10.5px] font-medium text-gray-600">
                            {c}
                        </span>
                    ))}
                </div>

                <div className="mt-3">
                    <div className="h-1.5 overflow-hidden rounded-full bg-gray-100">
                        <div className={`h-full rounded-full ${nearLimit ? 'bg-amber-500' : 'bg-[#146C43]'}`} style={{ width: `${usage}%` }} />
                    </div>
                    <p className="mt-1 flex items-center gap-1 text-[11px] text-gray-600">
                        {nearLimit && <TriangleAlert className="h-3 w-3 text-amber-600" />}
                        <b className="text-gray-900">
                            {voucher.used}/{voucher.limit}
                        </b>
                        lượt đã dùng
                        {voucher.usedThisMonth > 0 && <span className="text-gray-500">· {voucher.usedThisMonth} lượt tháng này</span>}
                        {nearLimit && <span className="font-semibold text-amber-700">· sắp hết lượt</span>}
                    </p>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-gray-500">
                    <span>
                        {formatShortDate(voucher.startAt)} – {formatShortDate(voucher.endAt)}
                    </span>
                    {!preview && (
                        <div className="flex gap-1">
                            {voucher.status !== 'het_han' && (
                                <button
                                    type="button"
                                    onClick={onTogglePause}
                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-gray-700 hover:bg-gray-100"
                                >
                                    {voucher.status === 'tam_dung' ? <PlayCircle className="h-3.5 w-3.5" /> : <PauseCircle className="h-3.5 w-3.5" />}
                                    {voucher.status === 'tam_dung' ? 'Tiếp tục' : 'Tạm dừng'}
                                </button>
                            )}
                            <button type="button" onClick={onDelete} className="inline-flex items-center gap-1 rounded-md px-2 py-1 font-semibold text-red-600 hover:bg-red-50">
                                <Trash2 className="h-3.5 w-3.5" /> Xóa
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
};

export default VoucherTicketOwner;
