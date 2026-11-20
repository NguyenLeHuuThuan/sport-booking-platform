import { Banknote, Volleyball, TicketPercent, TrendingUp, TrendingDown } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import RevenueChartOwner from '../components/RevenueChartOwner';
import LatestBookingsOwner from '../components/LatestBookingsOwner';
import LiveCourtStatusOwner from '../components/LiveCourtStatusOwner';
import { CARD } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { getChartData, getPreviousMonthRevenue } from '../services/dashboardServiceOwner';
import { daysInMonth, formatVnd, millionsToVnd } from '../services/formatServiceOwner';

const KpiLabel = ({ icon: Icon, children }) => (
    <p className="flex items-center gap-2 text-sm font-medium text-gray-700">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#E8F3EC] text-[#146C43]">
            <Icon className="h-4 w-4" />
        </span>
        {children}
    </p>
);

const DashboardPageOwner = () => {
    const { transactions, vouchers, members, packages, courts } = useOwnerData();
    const now = useNowOwner(60000);

    // Số liệu tháng hiện tại (cùng nguồn với biểu đồ nên luôn khớp nhau)
    const month = getChartData('month', now);
    const revenue = millionsToVnd(month.totals.revenue);
    const diff = millionsToVnd(month.totals.revenue - getPreviousMonthRevenue());
    const bookingsPerDay = month.totals.bookings / daysInMonth(now.getFullYear(), now.getMonth());

    const activeCards = members.filter((m) => m.expiresAt > now.getTime()).length;
    const membershipRevenue = packages.reduce((sum, p) => sum + p.soldThisMonth * p.price, 0);
    const voucherUses = vouchers.reduce((sum, v) => sum + v.usedThisMonth, 0);

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Tổng quan Hiệu quả Kinh doanh" />

            <div className="grid gap-5 lg:grid-cols-3">
                <section className={`${CARD} p-5`}>
                    <KpiLabel icon={Banknote}>Doanh thu tháng</KpiLabel>
                    <p className="mt-4 text-[34px] font-bold leading-none tracking-tight text-gray-900">{formatVnd(revenue)}</p>
                    <div className="mt-6 text-xs text-gray-600">
                        <p>Cao hơn cùng kỳ tháng trước:</p>
                        <p className={`mt-0.5 flex items-center gap-1 font-bold ${diff >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                            {diff >= 0 ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                            {diff >= 0 ? '+' : '-'}
                            {formatVnd(Math.abs(diff))}
                        </p>
                    </div>
                </section>

                <section className={`${CARD} p-5`}>
                    <KpiLabel icon={Volleyball}>Tổng lượt đặt sân</KpiLabel>
                    <p className="mt-4 flex items-baseline gap-1.5 leading-none">
                        <span className="text-[34px] font-bold tracking-tight text-gray-900">{month.totals.bookings}</span>
                        <span className="text-sm font-medium text-gray-500">lượt/ tháng</span>
                    </p>
                    <p className="mt-6 text-xs text-gray-600">
                        Trung bình <b className="text-gray-900">{bookingsPerDay.toFixed(1).replace('.', ',')} lượt</b> mỗi ngày
                    </p>
                </section>

                <section className={`${CARD} p-5`}>
                    <KpiLabel icon={TicketPercent}>Thẻ VIP &amp; Voucher</KpiLabel>
                    <p className="mt-4 leading-none">
                        <span className="text-[34px] font-bold tracking-tight text-gray-900">{Math.round(membershipRevenue).toLocaleString('vi-VN')}</span>
                        <span className="ml-0.5 text-base font-semibold text-gray-500">đ</span>
                    </p>
                    <dl className="mt-5 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[11px]">
                        <dt className="text-gray-700">Gói nạp thành viên:</dt>
                        <dd className="font-bold text-[#146C43]">{activeCards} thẻ kích hoạt</dd>
                        <dt className="text-gray-700">Khuyến mãi kích cầu:</dt>
                        <dd className="font-bold text-[#146C43]">{voucherUses} mã đã dùng</dd>
                    </dl>
                </section>
            </div>

            <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
                <RevenueChartOwner now={now} />
                <LatestBookingsOwner transactions={transactions} now={now} />
            </div>

            <LiveCourtStatusOwner courts={courts} now={now} />
        </div>
    );
};

export default DashboardPageOwner;
