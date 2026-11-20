import { NavLink } from 'react-router-dom';
import { CalendarRange, UserCheck, CirclePlus, CalendarCog, Headset, UserCog, LogOut } from 'lucide-react';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import { BOOKING_STATUS, getBookingEnd, toDateKey } from '../services/scheduleServiceStaff';

// Menu điều hướng dành cho Nhân viên vận hành / Lễ tân
const STAFF_MENU_ITEMS = [
    { path: STAFF_PATHS.schedule, label: 'Lịch sân', icon: CalendarRange, exact: true },
    { path: STAFF_PATHS.checkin, label: 'Tra cứu & Check-in', icon: UserCheck, badgeKey: 'checkin' },
    { path: STAFF_PATHS.createBooking, label: 'Tạo đơn đặt', icon: CirclePlus },
    { path: STAFF_PATHS.courtStatus, label: 'Quản lý trạng thái sân', icon: CalendarCog, badgeKey: 'incident' },
    { path: STAFF_PATHS.support, label: 'Hỗ trợ khách hàng', icon: Headset, badgeKey: 'support' },
];

const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? 'bg-[#146C43] text-white font-semibold shadow-sm' : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
    }`;

const SidebarStaff = ({ onLogout }) => {
    const { bookings, incidents, conversations } = useStaffData();
    const now = useNow(60000);
    const todayKey = toDateKey(now);

    // Số đếm hiển thị cạnh menu
    const badges = {
        checkin: bookings.filter(
            (b) => b.dateKey === todayKey && b.status === BOOKING_STATUS.CHO_NHAN_SAN && getBookingEnd(b) > now
        ).length,
        incident: incidents.filter((i) => i.status !== 'da_xong').length,
        support: conversations.filter((c) => c.unread > 0).length,
    };

    return (
        <aside className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between fixed left-0 top-16 bottom-0 z-20">
            <div>
                <p className="px-6 pt-7 pb-3 text-[11px] font-bold text-gray-500 uppercase tracking-wider">Bàn điều hành</p>
                <nav className="px-2 space-y-1">
                    {STAFF_MENU_ITEMS.map((item) => {
                        const Icon = item.icon;
                        const count = item.badgeKey ? badges[item.badgeKey] : 0;
                        return (
                            <NavLink key={item.path} to={item.path} end={item.exact} className={linkClass}>
                                {({ isActive }) => (
                                    <>
                                        <Icon className="w-[18px] h-[18px] shrink-0" />
                                        <span className="truncate flex-1">{item.label}</span>
                                        {count > 0 && (
                                            <span
                                                className={`min-w-5 h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${isActive ? 'bg-white/20 text-white' : 'bg-[#E8F3EC] text-[#146C43]'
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

            <div className="mx-2 mb-4 pt-4 border-t border-gray-100 space-y-1">
                <NavLink to={STAFF_PATHS.profile} className={linkClass}>
                    <UserCog className="w-[18px] h-[18px] shrink-0" />
                    <span>Tài khoản cá nhân</span>
                </NavLink>
                <button
                    type="button"
                    onClick={onLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                >
                    <LogOut className="w-[18px] h-[18px] shrink-0" />
                    <span>Đăng xuất</span>
                </button>
            </div>
        </aside>
    );
};

export default SidebarStaff;
