import { NavLink } from 'react-router-dom';
import { LogOut } from 'lucide-react';

/**
 * Component Sidebar tái sử dụng cho nhiều Layout (Customer, Admin, Owner)
 * @param {string} brandName - Tên thương hiệu (VD: SportHub)
 * @param {string} brandSub - Mô tả ngắn (VD: Đặt Sân Thể Thao)
 * @param {Array} menuItems - Danh sách các mục điều hướng [{ path, label, icon }]
 * @param {Function} onLogout - Hàm xử lý khi bấm Đăng xuất
 */
const Sidebar = ({
    brandName = 'SportHub',
    brandSub = 'Đặt Sân Thể Thao',
    menuItems = [],
    onLogout
}) => {
    return (
        <aside className="w-64 bg-white border-r border-gray-100 flex flex-col justify-between min-h-screen fixed left-0 top-0 z-20">
            {/* Phần trên: Logo + Danh sách Menu */}
            <div>
                {/* Logo */}
                <div className="h-20 flex flex-col justify-center px-7 border-b border-gray-50">
                    <h1 className="text-xl font-bold text-[#146C43] tracking-tight">{brandName}</h1>
                    <span className="text-xs text-gray-400 font-medium">{brandSub}</span>
                </div>

                {/* Navigation Links */}
                <nav className="mt-6 px-4 space-y-1.5">
                    {menuItems.map((item) => {
                        const IconComponent = item.icon;
                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.exact}
                                className={({ isActive }) =>
                                    `flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                        ? 'bg-[#E8F5E9] text-[#146C43] font-semibold' // Trạng thái đang chọn
                                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900' // Trạng thái bình thường
                                    }`
                                }
                            >
                                <IconComponent className="w-5 h-5" />
                                <span>{item.label}</span>
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Phần dưới: Nút Đăng xuất */}
            <div className="p-4 border-t border-gray-50">
                <button
                    onClick={onLogout}
                    className="w-full flex items-center gap-3.5 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                >
                    <LogOut className="w-5 h-5" />
                    <span>Đăng xuất</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;