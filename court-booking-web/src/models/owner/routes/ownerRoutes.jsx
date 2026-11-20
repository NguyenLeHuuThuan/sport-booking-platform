import { Routes, Route, Navigate } from 'react-router-dom';
import OwnerLayout from '../../../layouts/OwnerLayout/OwnerLayout';
import DashboardPageOwner from '../pages/DashboardPageOwner';
import CourtPricingPageOwner from '../pages/CourtPricingPageOwner';
import VoucherPageOwner from '../pages/VoucherPageOwner';
import MembershipPageOwner from '../pages/MembershipPageOwner';
import ReviewPageOwner from '../pages/ReviewPageOwner';
import CommunityPostPageOwner from '../pages/CommunityPostPageOwner';
import AdminChatPageOwner from '../pages/AdminChatPageOwner';
import SettingsPageOwner from '../pages/SettingsPageOwner';
import { OWNER_BASE_PATH } from './ownerPaths';

// Các đường dẫn con ghép với gốc /chu-san (xem ownerPaths.js)
const OwnerRoutes = () => {
    return (
        <Routes>
            <Route element={<OwnerLayout />}>
                <Route index element={<DashboardPageOwner />} />
                <Route path="san-bang-gia" element={<CourtPricingPageOwner />} />
                <Route path="voucher" element={<VoucherPageOwner />} />
                <Route path="the-thanh-vien" element={<MembershipPageOwner />} />
                <Route path="danh-gia" element={<ReviewPageOwner />} />
                <Route path="dang-tin" element={<CommunityPostPageOwner />} />
                <Route path="tro-chuyen-admin" element={<AdminChatPageOwner />} />
                <Route path="cai-dat" element={<SettingsPageOwner />} />
                <Route path="*" element={<Navigate to={OWNER_BASE_PATH} replace />} />
            </Route>
        </Routes>
    );
};

export default OwnerRoutes;
