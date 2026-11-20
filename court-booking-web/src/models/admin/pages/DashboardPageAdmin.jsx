import React, { useState, useEffect } from 'react';
import DashboardStatsCardsAdmin from '../components/DashboardStatsCardsAdmin';
import DashboardChartAdmin from '../components/DashboardChartAdmin';
import DashboardUrgentTasksAdmin from '../components/DashboardUrgentTasksAdmin';

// Dữ liệu mẫu chuẩn để sau này Backend API trả về
const MOCK_DASHBOARD_DATA = {
    stats: {
        totalAccounts: '48.650',
        accountGrowth: '+14.2%',
        playersCount: '42.100',
        ownersCount: '1.250',
        staffCount: '5.300',
        totalFacilities: '840',
        activeFacilities: '812 sân',
        activePercentage: '96.6%',
    },
    urgentFacilities: [
        {
            id: 1,
            icon: '⚽',
            name: 'Sân A-Sport Cầu Giấy',
            locationInfo: 'Cầu Giấy, Hà Nội • 6 sân bóng đá',
        },
        {
            id: 2,
            icon: '🎾',
            name: 'Cụm sân Pickleball EcoPark',
            locationInfo: 'Văn Giang, Hưng Yên • 8 sân mái che',
        },
        {
            id: 3,
            icon: '⚽',
            name: 'Sân bóng đá mini Tuổi Trẻ',
            locationInfo: 'Q. Phú Nhuận, TP.HCM • 4 sân cỏ nhân tạo',
        },
        {
            id: 4,
            icon: '🏸',
            name: 'CLB Cầu Lông Đống Đa',
            locationInfo: 'Đống Đa, Hà Nội • Thảm Yonex chuẩn',
        },
        {
            id: 5,
            icon: '🎾',
            name: 'Sân Tennis Thăng Long',
            locationInfo: 'Q. Tân Bình, TP.HCM • 3 sân tiêu chuẩn ITF',
        },
    ],
    violationCount: 9,
};

const DashboardPageAdmin = () => {
    const [dashboardData, setDashboardData] = useState(MOCK_DASHBOARD_DATA);

    useEffect(() => {
        // TODO: Gọi API thống kê từ Backend tại đây:
        // adminDashboardService.getOverview().then(res => setDashboardData(res.data));
    }, []);

    return (
        <div className="max-w-[1440px] mx-auto">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
                {/* Cột trái (8/12): 2 thẻ KPI trên + Biểu đồ lưu lượng bên dưới */}
                <div className="xl:col-span-8 flex flex-col">
                    <DashboardStatsCardsAdmin stats={dashboardData.stats} />
                    <div className="flex-1">
                        <DashboardChartAdmin />
                    </div>
                </div>

                {/* Cột phải (4/12): Danh sách việc cần làm gấp & Cảnh báo vi phạm */}
                <div className="xl:col-span-4">
                    <DashboardUrgentTasksAdmin
                        pendingFacilities={dashboardData.urgentFacilities}
                        violationCount={dashboardData.violationCount}
                    />
                </div>
            </div>
        </div>
    );
};

export default DashboardPageAdmin;