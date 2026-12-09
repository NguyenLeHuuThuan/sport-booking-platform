import { NavLink } from 'react-router-dom';
import { ChartColumn, Volleyball, Tag, CreditCard, Star, Megaphone, Headset, Settings, LogOut } from 'lucide-react';
import { useOwnerData } from '../context/ownerDataContext';
import { OWNER_PATHS } from '../routes/ownerPaths';

const MENU_ITEMS = [
    { path: OWNER_PATHS.dashboard, label: 'Tổng quan & Doanh thu', icon: ChartColumn, exact: true },
    { path: OWNER_PATHS.courts, label: 'Quản lý sân & Bảng giá', icon: Volleyball },
    { path: OWNER_PATHS.vouchers, label: 'Quản lý Voucher', icon: Tag },
    { path: OWNER_PATHS.memberships, label: 'Gói thẻ thành viên', icon: CreditCard },
    { path: OWNER_PATHS.reviews, label: 'Đánh giá & Phản hồi', icon: Star, badgeKey: 'reviews' },
    { path: OWNER_PATHS.community, label: 'Đăng tin Cộng đồng', icon: Megaphone },
    { path: OWNER_PATHS.adminChat, label: 'Trò chuyện với Admin', icon: Headset, badgeKey: 'adminChat' },
    { path: OWNER_PATHS.settings, label: 'Cài đặt cơ sở', icon: Settings },
];

const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-colors ${isActive ? 'bg-[#146C43] text-white font-semibold shadow-sm' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
    }`;

const SidebarOwner = ({ onLogout }) => {
    const { reviews, tickets } = useOwnerData();

    const badges = {
        reviews: reviews.filter((r) => !r.reply && !r.reported).length,
        adminChat: tickets.reduce((sum, t) => sum + t.unread, 0),
    };

    return (
        <aside className="w-60 bg-white border-r border-gray-100 flex flex-col justify-between fixed left-0 top-16 bottom-0 z-20">
            <div>
                <p className="px-6 pt-6 pb-2.5 text-[10px] font-bold text-gray-500 uppercase tracking-wider">Danh mục điều hành</p>
                <nav className="px-3 space-y-1">
                    {MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const count = item.badgeKey ? badges[item.badgeKey] : 0;
                        return (
                            <NavLink key={item.path} to={item.path} end={item.exact} className={linkClass}>
                                {({ isActive }) => (
                                    <>
                                        <Icon className="w-4 h-4 shrink-0" />
                                        <span className="truncate flex-1">{item.label}</span>
                                        {count > 0 && (
                                            <span
                                                className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] font-bold flex items-center justify-center ${isActive ? 'bg-white/20 text-white' : 'bg-red-50 text-red-600'
                                                    }`}
                                            >
                                                {count}
                                            </span>
                                        )}
                                    </>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            <div className="mx-3 mb-4 pt-3 border-t border-gray-100">
                <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Đăng xuất
                </button>
            </div>
        </aside>
    );
};

export default SidebarOwner;
