import React from 'react';
import { Users, TrendingUp, Building2 } from 'lucide-react';

const DashboardStatsCardsAdmin = ({ stats }) => {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Thẻ 1: Tổng tài khoản */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-2xl bg-[#EEF3FA] text-[#146C43] flex items-center justify-center">
                            <Users className="w-5 h-5" />
                        </div>
                        <span className="bg-[#EEF3FA] text-[#146C43] text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5" />
                            <span>{stats.accountGrowth}</span>
                        </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-500 mb-1">
                        Tổng tài khoản
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-5">
                        {stats.totalAccounts}
                    </h2>
                </div>

                {/* Box phân loại chi tiết tài khoản */}
                <div className="bg-[#F2F6FA] rounded-2xl p-4 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-gray-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-[#146C43]"></span>
                            Khách chơi sân
                        </span>
                        <span className="font-bold text-gray-900">{stats.playersCount}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-gray-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Chủ sân quản lý
                        </span>
                        <span className="font-bold text-gray-900">{stats.ownersCount}</span>
                    </div>

                    <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2 text-gray-600 font-medium">
                            <span className="w-2 h-2 rounded-full bg-slate-500"></span>
                            Nhân viên cơ sở
                        </span>
                        <span className="font-bold text-gray-900">{stats.staffCount}</span>
                    </div>
                </div>
            </div>

            {/* Thẻ 2: Tổng cơ sở sân thể thao */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between">
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 rounded-2xl bg-[#EEF3FA] text-[#146C43] flex items-center justify-center">
                            <Building2 className="w-5 h-5" />
                        </div>
                        <span className="bg-[#EEF3FA] text-gray-600 text-xs font-bold px-3.5 py-1 rounded-full">
                            Toàn quốc
                        </span>
                    </div>

                    <p className="text-xs font-semibold text-gray-500 mb-1">
                        Tổng cơ sở sân thể thao
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight mb-5">
                        {stats.totalFacilities}
                    </h2>
                </div>

                {/* Box trạng thái mở cửa kinh doanh */}
                <div className="bg-[#F2F6FA] rounded-2xl p-4 flex items-center justify-between gap-4">
                    <div className="text-xs font-semibold text-gray-700 leading-snug">
                        <p>Đang mở cửa</p>
                        <p>kinh doanh</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-extrabold text-[#146C43]">
                            {stats.activeFacilities}
                        </p>
                        <p className="text-xs font-bold text-[#146C43]">
                            ({stats.activePercentage})
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardStatsCardsAdmin;