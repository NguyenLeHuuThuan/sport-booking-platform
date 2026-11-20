import { Routes, Route, Navigate } from 'react-router-dom';
import StaffLayout from '../../../layouts/StaffLayout/StaffLayout';
import SchedulePageStaff from '../pages/SchedulePageStaff';
import CheckinPageStaff from '../pages/CheckinPageStaff';
import CreateBookingPageStaff from '../pages/CreateBookingPageStaff';
import CourtStatusPageStaff from '../pages/CourtStatusPageStaff';
import SupportPageStaff from '../pages/SupportPageStaff';
import ProfilePageStaff from '../pages/ProfilePageStaff';
import { STAFF_BASE_PATH } from './staffPaths';

// Các đường dẫn con ghép với gốc /nhan-vien (xem staffPaths.js)
const StaffRoutes = () => {
    return (
        <Routes>
            <Route element={<StaffLayout />}>
                <Route index element={<SchedulePageStaff />} />
                <Route path="tra-cuu" element={<CheckinPageStaff />} />
                <Route path="tao-don" element={<CreateBookingPageStaff />} />
                <Route path="trang-thai-san" element={<CourtStatusPageStaff />} />
                <Route path="ho-tro" element={<SupportPageStaff />} />
                <Route path="tai-khoan" element={<ProfilePageStaff />} />
                <Route path="*" element={<Navigate to={STAFF_BASE_PATH} replace />} />
            </Route>
        </Routes>
    );
};

export default StaffRoutes;
