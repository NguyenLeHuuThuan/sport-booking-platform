import { useState } from 'react';
import { Plus, Search, TicketPercent, Repeat, Banknote, HandCoins } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import StatTileOwner from '../components/StatTileOwner';
import VoucherTicketOwner from '../components/VoucherTicketOwner';
import VoucherFormModalOwner from '../components/VoucherFormModalOwner';
import ConfirmModalOwner from '../components/ConfirmModalOwner';
import { BTN, INPUT, chipClass, countBadgeClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { VOUCHER_STATUS } from '../services/marketingServiceOwner';
import { formatMillions, matchesKeyword } from '../services/formatServiceOwner';

const FILTERS = [{ key: 'all', label: 'Tất cả' }, ...Object.entries(VOUCHER_STATUS).map(([key, s]) => ({ key, label: s.label }))];

const VoucherPageOwner = () => {
    const { vouchers, createVoucher, toggleVoucherPause, deleteVoucher, pushToast } = useOwnerData();
    const [filter, setFilter] = useState('all');
    const [query, setQuery] = useState('');
    const [creating, setCreating] = useState(false);
    const [deleting, setDeleting] = useState(null);

    const searched = vouchers.filter((v) => matchesKeyword([v.code, v.title], query));
    const counts = Object.fromEntries(FILTERS.map((f) => [f.key, f.key === 'all' ? searched.length : searched.filter((v) => v.status === f.key).length]));
    const visible = filter === 'all' ? searched : searched.filter((v) => v.status === filter);

    const usesThisMonth = vouchers.reduce((s, v) => s + v.usedThisMonth, 0);
    const revenue = vouchers.reduce((s, v) => s + v.revenueThisMonth, 0);
    const discount = vouchers.reduce((s, v) => s + v.discountThisMonth, 0);

    const copyCode = async (code) => {
        try {
            await navigator.clipboard.writeText(code);
            pushToast(`Đã sao chép mã ${code}`);
        } catch {
            pushToast(`Mã voucher: ${code}`, 'info');
        }
    };

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Quản lý Voucher" description="Tạo mã giảm giá riêng cho cơ sở, theo dõi hạn mức và hiệu quả kích cầu.">
                <button type="button" className={BTN.primary} onClick={() => setCreating(true)}>
                    <Plus className="h-4 w-4" /> Tạo voucher
                </button>
            </PageHeaderOwner>

            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <StatTileOwner icon={TicketPercent} label="Mã đang chạy" value={vouchers.filter((v) => v.status === 'dang_chay').length} hint={`${vouchers.filter((v) => v.status === 'len_lich').length} mã đã lên lịch`} />
                <StatTileOwner icon={Repeat} label="Lượt dùng tháng này" value={usesThisMonth} hint="Khớp thẻ Khuyến mãi kích cầu" tone="blue" />
                <StatTileOwner icon={Banknote} label="Doanh thu từ đơn có voucher" value={formatMillions(revenue)} hint="Tháng này" tone="slate" />
                <StatTileOwner icon={HandCoins} label="Tiền đã giảm cho khách" value={formatMillions(discount)} hint={revenue ? `≈ ${((discount / revenue) * 100).toFixed(1)}% doanh thu voucher` : ''} tone="amber" />
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {FILTERS.map((f) => (
                    <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                        {f.label}
                        <span className={countBadgeClass(filter === f.key)}>{counts[f.key]}</span>
                    </button>
                ))}
                <div className="relative ml-auto w-64 max-w-full">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã hoặc tên chương trình" className={`${INPUT} pl-9`} />
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
                {visible.map((v) => (
                    <VoucherTicketOwner
                        key={v.code}
                        voucher={v}
                        onCopy={() => copyCode(v.code)}
                        onTogglePause={() => {
                            toggleVoucherPause(v.code);
                            pushToast(v.status === 'tam_dung' ? `Đã chạy lại ${v.code}` : `Đã tạm dừng ${v.code}`, 'info');
                        }}
                        onDelete={() => setDeleting(v)}
                    />
                ))}
            </div>
            {visible.length === 0 && <p className="py-10 text-center text-sm text-gray-500">Không có voucher nào phù hợp.</p>}

            {creating && (
                <VoucherFormModalOwner
                    existingCodes={vouchers.map((v) => v.code)}
                    onClose={() => setCreating(false)}
                    onSubmit={(voucher) => {
                        createVoucher(voucher);
                        pushToast(`Đã tạo voucher ${voucher.code}`);
                        setCreating(false);
                    }}
                />
            )}

            {deleting && (
                <ConfirmModalOwner
                    title={`Xóa voucher ${deleting.code}?`}
                    message={
                        deleting.used > 0
                            ? `Mã đã được dùng ${deleting.used} lần. Xóa sẽ dừng mã ngay, các đơn đã áp dụng không bị ảnh hưởng.`
                            : 'Mã chưa được ai sử dụng, có thể xóa an toàn.'
                    }
                    confirmLabel="Xóa voucher"
                    danger
                    onClose={() => setDeleting(null)}
                    onConfirm={() => {
                        deleteVoucher(deleting.code);
                        pushToast(`Đã xóa voucher ${deleting.code}`, 'info');
                        setDeleting(null);
                    }}
                />
            )}
        </div>
    );
};

export default VoucherPageOwner;
