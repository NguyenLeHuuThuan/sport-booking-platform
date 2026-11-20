import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AdminLayout from '../../../layouts/AdminLayout/AdminLayout';
import HomePageAdmin from '../pages/HomePageAdmin';
import DashboardPageAdmin from '../pages/DashboardPageAdmin';
import UserManagePageAdmin from '../pages/UserManagePageAdmin';
import CommunityManagePageAdmin from '../pages/CommunityManagePageAdmin';
import ChatManagePageAdmin from '../pages/ChatManagePageAdmin';
import SettingsPageAdmin from '../pages/SettingsPageAdmin';

const AdminRoutes = () => {
    return (
        <Routes>
            <Route path="/" element={<AdminLayout />}>
                <Route index element={<HomePageAdmin />} />
                <Route path="dashboard" element={<DashboardPageAdmin />} />
                <Route path="users" element={<UserManagePageAdmin />} />
                <Route path="community" element={<CommunityManagePageAdmin />} />
                <Route path="promotions" element={<div className="p-4">Trang Khuyến mãi toàn sàn</div>} />
                <Route path="chat" element={<ChatManagePageAdmin />} />
                <Route path="settings" element={<SettingsPageAdmin />} />
            </Route>
        </Routes>
    );
};

export default AdminRoutes;