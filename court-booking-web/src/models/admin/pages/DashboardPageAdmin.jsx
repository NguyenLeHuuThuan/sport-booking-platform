import { useState, useEffect, useCallback } from 'react';
import DashboardStatsCardsAdmin from '../components/DashboardStatsCardsAdmin';
import DashboardChartAdmin from '../components/DashboardChartAdmin';
import DashboardUrgentTasksAdmin from '../components/DashboardUrgentTasksAdmin';
import { getAdminDashboardData } from '../services/adminDashboardService';

const PERIOD_MAP = {
    'Ngày': 'day',
    'Tuần': 'week',
    'Tháng': 'month',
    'Năm': 'year',
};

const EMPTY_DASHBOARD_DATA = {
    stats: {
        totalAccounts: '0',
        accountGrowth: '0%',
        playersCount: '0',
        ownersCount: '0',
        staffCount: '0',
        totalFacilities: '0',
        activeFacilities: '0 sân',
        activePercentage: '0%',
    },
    trafficChart: [],
    peakHour: {
        timeRange: '17:30 - 21:00',
        percentage: 0,
    },
    urgentFacilities: [],
    pendingFacilitiesTotal: 0,
    violationCount: 0,
};

const formatNumber = (num) => {
    return new Intl.NumberFormat('vi-VN').format(num ?? 0);
};

const DashboardPageAdmin = () => {
    const [dashboardData, setDashboardData] = useState(EMPTY_DASHBOARD_DATA);
    const [selectedPeriod, setSelectedPeriod] = useState('Tháng');
    const [loading, setLoading] = useState(true);
    const currentYear = new Date().getFullYear();

    const fetchDashboard = useCallback(async (periodLabel) => {
        try {
            setLoading(true);
            const periodParam = PERIOD_MAP[periodLabel] || 'month';
            const data = await getAdminDashboardData(periodParam, currentYear);

            const acc = data.accountStats || {};
            const fac = data.facilityStats || {};
            const growth = acc.growthPercent ?? 0;

            setDashboardData({
                stats: {
                    totalAccounts: formatNumber(acc.totalAccounts),
                    accountGrowth: `${growth >= 0 ? '+' : ''}${growth}%`,
                    playersCount: formatNumber(acc.customerCount),
                    ownersCount: formatNumber(acc.ownerCount),
                    staffCount: formatNumber(acc.staffCount),
                    totalFacilities: formatNumber(fac.totalFacilities),
                    activeFacilities: `${formatNumber(fac.activeFacilities)} sân`,
                    activePercentage: `${fac.activePercent ?? 0}%`,
                },
                trafficChart: data.trafficChart || [],
                peakHour: data.peakHour || { timeRange: '17:30 - 21:00', percentage: 0 },
                urgentFacilities: (data.pendingFacilities || []).map((item) => ({
                    id: item.maCoSo,
                    name: item.tenCoSo,
                    locationInfo: `${item.diaChiRutGon} • ${item.soLuongSan} sân`,
                    icon: '🏟️',
                })),
                pendingFacilitiesTotal: data.pendingFacilitiesTotal ?? 0,
                violationCount: data.pendingReportsTotal ?? 0,
            });
        } catch (error) {
            console.error('Lỗi tải dữ liệu Dashboard Admin:', error);
        } finally {
            setLoading(false);
        }
    }, [currentYear]);

    useEffect(() => {
        fetchDashboard(selectedPeriod);
    }, [selectedPeriod, fetchDashboard]);

    return (
        <div className="max-w-[1440px] mx-auto">
            <div className={`grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch transition-opacity ${loading ? 'opacity-70' : 'opacity-100'}`}>
                {/* Cột trái (8/12): 2 thẻ KPI trên + Biểu đồ lưu lượng bên dưới */}
                <div className="xl:col-span-8 flex flex-col">
                    <DashboardStatsCardsAdmin stats={dashboardData.stats} />
                    <div className="flex-1">
                        <DashboardChartAdmin
                            selectedPeriod={selectedPeriod}
                            onPeriodChange={setSelectedPeriod}
                            chartData={dashboardData.trafficChart}
                            peakHour={dashboardData.peakHour}
                            year={currentYear}
                        />
                    </div>
                </div>

                {/* Cột phải (4/12): Danh sách việc cần làm gấp & Cảnh báo vi phạm */}
                <div className="xl:col-span-4">
                    <DashboardUrgentTasksAdmin
                        pendingFacilities={dashboardData.urgentFacilities}
                        pendingTotal={dashboardData.pendingFacilitiesTotal}
                        violationCount={dashboardData.violationCount}
                    />
                </div>
            </div>
        </div>
    );
};

export default DashboardPageAdmin;