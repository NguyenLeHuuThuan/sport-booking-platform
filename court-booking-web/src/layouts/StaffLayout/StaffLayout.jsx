import { Outlet, useNavigate } from 'react-router-dom';
import { authService } from '../../models/auth/services/authService';
import StaffDataProvider from '../../models/staff/context/StaffDataProvider';
import SidebarStaff from '../../models/staff/components/SidebarStaff';
import StaffHeader from '../../models/staff/components/StaffHeader';
import StaffFooter from '../../models/staff/components/StaffFooter';
import ToastStackStaff from '../../models/staff/components/ToastStackStaff';
import ConnectionBannerStaff from '../../models/staff/components/ConnectionBannerStaff';

const StaffLayout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate('/login', { replace: true });
    };

    return (
        <StaffDataProvider>
            <div className="min-h-screen bg-[#F3F5F8]">
                <StaffHeader />
                <SidebarStaff onLogout={handleLogout} />

                <div className="ml-64 pt-16 min-h-screen flex flex-col min-w-0">
                    <main className="flex-1 p-6 min-w-0">
                        <ConnectionBannerStaff />
                        <Outlet />
                    </main>
                    <StaffFooter />
                </div>

                <ToastStackStaff />
            </div>
        </StaffDataProvider>
    );
};

export default StaffLayout;
