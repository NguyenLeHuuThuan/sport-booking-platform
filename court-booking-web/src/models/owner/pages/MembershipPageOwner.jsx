import { useState } from 'react';
import { Plus, Search, Check, CreditCard, Banknote, CalendarClock, ShoppingBag, RefreshCw, BellRing } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import StatTileOwner from '../components/StatTileOwner';
import MembershipCardOwner from '../components/MembershipCardOwner';
import PackageFormModalOwner from '../components/PackageFormModalOwner';
import PhoneRevealOwner from '../components/PhoneRevealOwner';
import ToggleSwitchOwner from '../components/ToggleSwitchOwner';
import { BTN, CARD, INPUT, INPUT_BASE, chipClass, countBadgeClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { MEMBER_STATUS, getMemberStatus } from '../services/marketingServiceOwner';
import { formatDate, formatVnd, getInitials, matchesKeyword } from '../services/formatServiceOwner';

const PAGE_SIZE = 10;
const DAY = 86400000;
const STATUS_ORDER = { sap_het_han: 0, con_han: 1, het_han: 2 };
const STATUS_FILTERS = [{ key: 'all', label: 'Tất cả' }, ...Object.entries(MEMBER_STATUS).map(([key, s]) => ({ key, label: s.label }))];

const benefitLeft = (member, pkg) => {
    if (pkg.kind === 'sessions') return `${member.remainingSessions}/${pkg.sessions} buổi`;
    if (pkg.kind === 'unlimited') return 'Không giới hạn khung sáng';
    return `Giảm ${pkg.discount}% mọi lượt`;
};

const PackageCard = ({ pkg, activeCount, onToggleSale }) => (
    <article className={`${CARD} flex flex-col overflow-hidden`}>
        <div className="p-3">
            <MembershipCardOwner pkg={pkg} />
        </div>
        <div className="flex flex-1 flex-col gap-3 px-4 pb-4">
            <ul className="space-y-1.5 text-xs text-gray-700">
                {pkg.benefits.map((b) => (
                    <li key={b} className="flex gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#146C43]" />
                        {b}
                    </li>
                ))}
            </ul>
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F7F9FB] p-2.5 text-center">
                <div>
                    <p className="text-[10.5px] text-gray-500">Đang sử dụng</p>
                    <p className="text-sm font-semibold text-gray-900">{activeCount} thẻ</p>
                </div>
                <div>
                    <p className="text-[10.5px] text-gray-500">Bán tháng này</p>
                    <p className="text-sm font-semibold text-gray-900">{pkg.soldThisMonth} thẻ</p>
                </div>
            </div>
            <div className="mt-auto flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold ${pkg.onSale ? 'text-[#146C43]' : 'text-gray-500'}`}>
                    {pkg.onSale ? 'Đang mở bán trên app' : 'Đã ngừng bán'}
                </span>
                <ToggleSwitchOwner checked={pkg.onSale} onChange={onToggleSale} label={`Mở bán ${pkg.name}`} />
            </div>
        </div>
    </article>
);

const MembershipPageOwner = () => {
    const { packages, members, createPackage, togglePackageSale, renewMember, pushToast } = useOwnerData();
    const now = useNowOwner(60000);
    const [creating, setCreating] = useState(false);
    const [query, setQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [packageFilter, setPackageFilter] = useState('all');
    const [limit, setLimit] = useState(PAGE_SIZE);

    const pkgById = Object.fromEntries(packages.map((p) => [p.id, p]));
    const rows = members.map((m) => ({ ...m, status: getMemberStatus(m, now), pkg: pkgById[m.packageId] }));
    const activeRows = rows.filter((r) => r.status !== 'het_han');
    const soldThisMonth = packages.reduce((s, p) => s + p.soldThisMonth, 0);
    const salesRevenue = packages.reduce((s, p) => s + p.soldThisMonth * p.price, 0);

    const searched = rows.filter(
        (r) => (packageFilter === 'all' || r.packageId === packageFilter) && matchesKeyword([r.name, r.phone, r.id], query)
    );
    const counts = Object.fromEntries(STATUS_FILTERS.map((f) => [f.key, f.key === 'all' ? searched.length : searched.filter((r) => r.status === f.key).length]));
    const filtered = (statusFilter === 'all' ? searched : searched.filter((r) => r.status === statusFilter)).sort(
        (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.expiresAt - b.expiresAt
    );
    const shown = filtered.slice(0, limit);

    const renew = (row) => {
        renewMember(row.id);
        pushToast(`Đã gia hạn thẻ cho ${row.name} thêm ${row.pkg.validityDays} ngày`);
    };

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Gói thẻ thành viên" description="Thiết lập gói ưu đãi cho khách hàng thân thiết và theo dõi hội viên.">
                <button type="button" className={BTN.primary} onClick={() => setCreating(true)}>
                    <Plus className="h-4 w-4" /> Tạo gói thẻ
                </button>
            </PageHeaderOwner>

            <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                <StatTileOwner icon={CreditCard} label="Thẻ đang hoạt động" value={activeRows.length} hint="Khớp thẻ Gói nạp thành viên" />
                <StatTileOwner icon={Banknote} label="Doanh thu bán thẻ tháng này" value={formatVnd(salesRevenue)} tone="slate" />
                <StatTileOwner icon={CalendarClock} label="Sắp hết hạn (7 ngày)" value={rows.filter((r) => r.status === 'sap_het_han').length} hint="Nên nhắc gia hạn" tone="amber" />
                <StatTileOwner icon={ShoppingBag} label="Thẻ bán ra tháng này" value={soldThisMonth} hint="Gồm cả lượt gia hạn" tone="blue" />
            </div>

            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-4">
                {packages.map((pkg) => (
                    <PackageCard
                        key={pkg.id}
                        pkg={pkg}
                        activeCount={activeRows.filter((r) => r.packageId === pkg.id).length}
                        onToggleSale={() => {
                            togglePackageSale(pkg.id);
                            pushToast(pkg.onSale ? `Đã ngừng bán ${pkg.name}` : `Đã mở bán ${pkg.name}`, 'info');
                        }}
                    />
                ))}
            </div>

            <section className={`${CARD} p-5`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-[17px] font-bold text-gray-900">Danh sách hội viên</h2>
                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            aria-label="Lọc theo gói thẻ"
                            value={packageFilter}
                            onChange={(e) => {
                                setPackageFilter(e.target.value);
                                setLimit(PAGE_SIZE);
                            }}
                            className={`${INPUT_BASE} w-56`}
                        >
                            <option value="all">Tất cả gói thẻ</option>
                            {packages.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </select>
                        <div className="relative w-64">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                            <input
                                value={query}
                                onChange={(e) => {
                                    setQuery(e.target.value);
                                    setLimit(PAGE_SIZE);
                                }}
                                placeholder="Tìm tên, SĐT, mã hội viên"
                                className={`${INPUT} pl-9`}
                            />
                        </div>
                    </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                    {STATUS_FILTERS.map((f) => (
                        <button
                            key={f.key}
                            type="button"
                            onClick={() => {
                                setStatusFilter(f.key);
                                setLimit(PAGE_SIZE);
                            }}
                            className={chipClass(statusFilter === f.key)}
                        >
                            {f.label}
                            <span className={countBadgeClass(statusFilter === f.key)}>{counts[f.key]}</span>
                        </button>
                    ))}
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs text-gray-500">
                                <th className="py-2 pr-3 font-semibold">Hội viên</th>
                                <th className="py-2 px-3 font-semibold">Gói thẻ</th>
                                <th className="py-2 px-3 font-semibold">Quyền lợi còn lại</th>
                                <th className="py-2 px-3 font-semibold">Hết hạn</th>
                                <th className="py-2 px-3 font-semibold">Trạng thái</th>
                                <th className="py-2 pl-3 font-semibold text-right">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {shown.map((r) => {
                                const days = Math.ceil(Math.abs(r.expiresAt - now.getTime()) / DAY);
                                return (
                                    <tr key={r.id}>
                                        <td className="py-2.5 pr-3">
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8F3EC] text-[11px] font-semibold text-[#146C43]">
                                                    {getInitials(r.name)}
                                                </span>
                                                <div className="min-w-0">
                                                    <p className="truncate font-medium text-gray-900">{r.name}</p>
                                                    <PhoneRevealOwner phone={r.phone} className="text-[11px] text-gray-500" />
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-2.5 px-3 text-gray-700">{r.pkg.name}</td>
                                        <td className="py-2.5 px-3 text-gray-700">{benefitLeft(r, r.pkg)}</td>
                                        <td className="py-2.5 px-3 tabular-nums">
                                            <p className="text-gray-800">{formatDate(r.expiresAt)}</p>
                                            <p className={`text-[11px] ${r.status === 'het_han' ? 'text-gray-400' : r.status === 'sap_het_han' ? 'text-amber-700' : 'text-gray-500'}`}>
                                                {r.status === 'het_han' ? `Quá hạn ${days} ngày` : `Còn ${days} ngày`}
                                            </p>
                                        </td>
                                        <td className="py-2.5 px-3">
                                            <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${MEMBER_STATUS[r.status].badge}`}>{MEMBER_STATUS[r.status].label}</span>
                                        </td>
                                        <td className="py-2.5 pl-3">
                                            <div className="flex justify-end gap-1.5">
                                                {r.status === 'sap_het_han' && (
                                                    <button
                                                        type="button"
                                                        onClick={() => pushToast(`Đã gửi thông báo nhắc gia hạn tới ${r.name}`, 'info')}
                                                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-amber-700 hover:bg-amber-50"
                                                    >
                                                        <BellRing className="h-3.5 w-3.5" /> Nhắc
                                                    </button>
                                                )}
                                                <button
                                                    type="button"
                                                    onClick={() => renew(r)}
                                                    className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-[#146C43] hover:bg-[#E8F3EC]"
                                                >
                                                    <RefreshCw className="h-3.5 w-3.5" /> Gia hạn
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {shown.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-10 text-center text-sm text-gray-500">
                                        Không có hội viên phù hợp.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {filtered.length > shown.length && (
                    <div className="mt-4 text-center">
                        <button type="button" className={BTN.soft} onClick={() => setLimit((n) => n + PAGE_SIZE)}>
                            Xem thêm ({filtered.length - shown.length} hội viên)
                        </button>
                    </div>
                )}
            </section>

            {creating && (
                <PackageFormModalOwner
                    onClose={() => setCreating(false)}
                    onSubmit={(pkg) => {
                        createPackage(pkg);
                        pushToast(`Đã tạo gói ${pkg.name}`);
                        setCreating(false);
                    }}
                />
            )}
        </div>
    );
};

export default MembershipPageOwner;
