import React, { useState } from 'react';
import { Layers, SlidersHorizontal, ShieldCheck } from 'lucide-react';
import SettingsCategoriesAdmin from '../components/SettingsCategoriesAdmin';
import SettingsPlatformRulesAdmin from '../components/SettingsPlatformRulesAdmin';
import SettingsSecurityAdmin from '../components/SettingsSecurityAdmin';

const SETTING_TABS = [
    {
        key: 'categories',
        label: 'Danh mục Bộ môn & Tiện ích',
        icon: Layers,
    },
    {
        key: 'rules',
        label: 'Cấu hình Vận hành & Biểu phí',
        icon: SlidersHorizontal,
    },
    {
        key: 'security',
        label: 'Tài khoản Root & Bảo mật',
        icon: ShieldCheck,
    },
];

const SettingsPageAdmin = () => {
    const [activeTab, setActiveTab] = useState('categories');

    return (
        <div className="max-w-[1440px] mx-auto">
            {/* Header tiêu đề */}
            <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                    Cài đặt & Danh mục Hệ thống
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-1">
                    Quản lý bộ môn thể thao, tiện ích sân, quy định đặt lịch và bảo mật tài khoản quản trị.
                </p>
            </div>

            {/* Thanh Tabs chuyển đổi phân khu */}
            <div className="flex flex-wrap items-center gap-2 bg-white p-1.5 rounded-2xl border border-gray-200/70 inline-flex mb-6 shadow-2xs">
                {SETTING_TABS.map((tab) => {
                    const IconComponent = tab.icon;
                    const isActive = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition ${isActive
                                    ? 'bg-[#146C43] text-white shadow-2xs'
                                    : 'text-gray-600 hover:bg-gray-50'
                                }`}
                        >
                            <IconComponent className="w-4 h-4" />
                            <span>{tab.label}</span>
                        </button>
                    );
                })}
            </div>

            {/* Nội dung tương ứng theo Tab */}
            <div>
                {activeTab === 'categories' && <SettingsCategoriesAdmin />}
                {activeTab === 'rules' && <SettingsPlatformRulesAdmin />}
                {activeTab === 'security' && <SettingsSecurityAdmin />}
            </div>
        </div>
    );
};

export default SettingsPageAdmin;