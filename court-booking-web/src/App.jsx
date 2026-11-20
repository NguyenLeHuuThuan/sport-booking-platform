import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CustomerRoutes from './models/customer/routes/customerRoutes';
import AdminRoutes from './models/admin/routes/adminRoutes';
import StaffRoutes from './models/staff/routes/staffRoutes';
import OwnerRoutes from './models/owner/routes/ownerRoutes';
import { authRouteElements } from './models/auth/routes/authRoutes';
import ProtectedRoute from './shares/components/ProtectedRoute';
import { ROLES } from './shares/utils/roles';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Mặc định mở màn hình Đăng nhập; có thể bấm "Khám phá sân không cần đăng nhập" để vào /customer */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        {authRouteElements}

        {/* Khách hàng: cho phép khách vãng lai xem sân không cần đăng nhập */}
        <Route path="/customer/*" element={<CustomerRoutes />} />

        {/* Các khu vực nội bộ: bắt buộc đăng nhập đúng vai trò */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminRoutes />
            </ProtectedRoute>
          }
        />
        <Route
<<<<<<< HEAD
          path="/chu-san/*"
=======
          path="/owner/*"
>>>>>>> NguyenDinhThang/feature-CoSoDuLieu
          element={
            <ProtectedRoute allowedRoles={[ROLES.CHU_SAN]}>
              <OwnerRoutes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/nhan-vien/*"
          element={
            <ProtectedRoute allowedRoles={[ROLES.NHAN_VIEN]}>
              <StaffRoutes />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
