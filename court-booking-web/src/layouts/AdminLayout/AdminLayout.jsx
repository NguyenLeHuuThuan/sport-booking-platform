import { useState } from 'react';
import { authService } from '../../models/auth/services/authService';
import { Outlet, useNavigate } from 'react-router-dom';
import SidebarAdmin from '../../models/admin/components/SidebarAdmin';
import AdminHeader from '../../models/admin/components/AdminHeader';

const AdminLayout = () => {
    const navigate = useNavigate();
    const [globalSearch, setGlobalSearch] = useState('');

    const handleLogout = () => {
        authService.logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex">
            {/* Sidebar riêng biệt dành cho Admin */}
            <SidebarAdmin onLogout={handleLogout} />

            {/* Khu vực nội dung chính bên phải */}
            <div className="flex-1 ml-64 flex flex-col min-w-0">
                <AdminHeader
                    searchQuery={globalSearch}
                    onSearchChange={setGlobalSearch}
                />
                <main className="flex-1 p-6 sm:p-8">
                    <Outlet context={{ globalSearch }} />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;