import React from 'react';
import { NavLink } from 'react-router-dom';
import {
    TrendingUp,
    ShieldCheck,
    Users,
    MessageSquareWarning,
    Ticket,
    MessageSquare,
    SlidersHorizontal,
    Headphones,
    ChevronRight,
    Trophy,
    LogOut,
} from 'lucide-react';

// Cấu hình danh sách menu dành riêng cho Admin
const ADMIN_MENU_ITEMS = [
    {
        path: '/admin/dashboard',
        label: 'Dashboard & Thống kê sàn',
        icon: TrendingUp,
    },
    {
        path: '/admin',
        label: 'Phê duyệt sân mới',
        icon: ShieldCheck,
        exact: true,
        badge: 8,
        badgeColor: 'bg-[#146C43] text-white',
    },
    {
        path: '/admin/users',
        label: 'Quản lý tài khoản',
        icon: Users,
    },
    {
        path: '/admin/community',
        label: 'Quản lý cộng đồng',
        icon: MessageSquareWarning,
        badge: 3,
        badgeColor: 'bg-red-100 text-red-600',
    },
    {
        path: '/admin/promotions',
        label: 'Khuyến mãi toàn sàn',
        icon: Ticket,
    },
    {
        path: '/admin/chat',
        label: 'Chat với Chủ sân',
        icon: MessageSquare,
        dot: true,
    },
    {
        path: '/admin/settings',
        label: 'Cài đặt & Danh mục',
        icon: SlidersHorizontal,
    },
];

const SidebarAdmin = ({ onLogout }) => {
    return (
        <aside className="w-64 bg-[#F4F8FB] border-r border-gray-200/70 flex flex-col justify-between min-h-screen fixed left-0 top-0 z-20">
            {/* Phần trên: Thương hiệu & Menu điều hướng */}
            <div>
                {/* Logo SportsSlot */}
                <div className="h-20 flex items-center gap-3 px-6 border-b border-gray-200/50 bg-white">
                    <div className="w-9 h-9 rounded-xl bg-[#146C43] text-white flex items-center justify-center shrink-0 shadow-xs">
                        <Trophy className="w-5 h-5" />
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold text-gray-900 tracking-tight leading-none">
                            SportsSlot
                        </h1>
                        <span className="text-[10px] font-bold text-[#146C43] uppercase tracking-wider mt-1 block">
                            SYSTEM ADMIN
                        </span>
                    </div>
                </div>

                {/* Tiêu đề nhóm */}
                <p className="px-6 pt-6 pb-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    Quản trị tổng quan
                </p>

                {/* Danh sách Menu */}
                <nav className="mt-1 px-3.5 space-y-1">
                    {ADMIN_MENU_ITEMS.map((item) => {
                        const IconComponent = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.exact}
                                className={({ isActive }) =>
                                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs sm:text-[13px] font-medium transition-all duration-200 ${isActive
                                        ? 'bg-[#E8F5E9] text-[#146C43] font-bold shadow-2xs'
                                        : 'text-gray-600 hover:bg-white/80 hover:text-gray-900'
                                    }`
                                }
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <IconComponent className="w-4 h-4 shrink-0" />
                                    <span className="truncate">{item.label}</span>
                                </div>

                                {/* Badge đếm số lượng */}
                                {item.badge !== undefined && (
                                    <span
                                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}
                                    >
                                        {item.badge}
                                    </span>
                                )}

                                {/* Chấm xanh thông báo */}
                                {item.dot && (
                                    <span className="w-2 h-2 rounded-full bg-[#146C43] shrink-0"></span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Phần dưới: Widget hỗ trợ kỹ thuật & Đăng xuất */}
            <div className="p-4 space-y-2.5">
                <div
                    onClick={() => alert('Kết nối Hotline Hỗ trợ Kỹ thuật NOC 24/7')}
                    className="bg-[#EBF2F7] hover:bg-[#e1ecf4] p-3.5 rounded-2xl flex items-center justify-between cursor-pointer transition"
                >
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-white text-[#146C43] flex items-center justify-center shadow-2xs shrink-0">
                            <Headphones className="w-4 h-4" />
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-800 leading-tight">
                                Hỗ trợ Kỹ thuật
                            </p>
                            <p className="text-[10px] text-gray-500 mt-0.5">NOC 24/7 Hotline</p>
                        </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                </div>

                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                </button>
            </div>
        </aside>
    );
};

export default SidebarAdmin;