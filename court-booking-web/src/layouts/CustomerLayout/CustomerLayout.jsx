import { Outlet, useNavigate } from 'react-router-dom';
import { authService } from '../../models/auth/services/authService';
import {
    Compass,
    CalendarCheck,
    Users,
    MessageSquare,
    CreditCard,
    User
} from 'lucide-react';
import Sidebar from '../../shares/Sidebar_Customer';
import CustomerHeader from '../../models/customer/components/CustomerHeader';

const CustomerLayout = () => {
    const navigate = useNavigate();

    // Định nghĩa menu riêng cho phân hệ Customer
    const customerMenu = [
        { path: '/customer', label: 'Trang chủ', icon: Compass, exact: true },
        { path: '/customer/bookings', label: 'Lịch đặt', icon: CalendarCheck },
        { path: '/customer/community', label: 'Cộng đồng', icon: Users },
        { path: '/customer/messages', label: 'Tin nhắn', icon: MessageSquare },
        { path: '/customer/memberships', label: 'Thẻ thành viên', icon: CreditCard },
        { path: '/customer/profile', label: 'Tài khoản', icon: User },
    ];

    const handleLogout = () => {
        authService.logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex">
            {/* Sidebar cố định bên trái */}
            <Sidebar
                menuItems={customerMenu}
                onLogout={handleLogout}
            />

            {/* Khu vực nội dung chính bên phải (chừa lề trái 64 = 256px bằng chiều rộng Sidebar) */}
            <div className="flex-1 ml-64 flex flex-col">
                <CustomerHeader />
                <main className="flex-1 px-8 pb-12">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default CustomerLayout;
