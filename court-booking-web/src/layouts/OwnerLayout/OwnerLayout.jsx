import { Outlet, useNavigate } from 'react-router-dom';
import { authService } from '../../models/auth/services/authService';
import OwnerDataProvider from '../../models/owner/context/OwnerDataProvider';
import OwnerHeader from '../../models/owner/components/OwnerHeader';
import SidebarOwner from '../../models/owner/components/SidebarOwner';
import OwnerFooter from '../../models/owner/components/OwnerFooter';
import ToastStackOwner from '../../models/owner/components/ToastStackOwner';

const OwnerLayout = () => {
    const navigate = useNavigate();

    const handleLogout = () => {
        authService.logout();
        navigate('/login', { replace: true });
    };

    return (
        <OwnerDataProvider>
            <div className="min-h-screen bg-[#F5F7FA]">
                <OwnerHeader />
                <SidebarOwner onLogout={handleLogout} />

                <div className="ml-60 pt-16 min-h-screen flex flex-col min-w-0">
                    <main className="flex-1 px-6 py-6 min-w-0">
                        <Outlet />
                    </main>
                    <OwnerFooter />
                </div>

                <ToastStackOwner />
            </div>
        </OwnerDataProvider>
    );
};

export default OwnerLayout;
