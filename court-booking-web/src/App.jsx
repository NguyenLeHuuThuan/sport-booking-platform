import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CustomerRoutes from './models/customer/routes/customerRoutes';
import { authRouteElements } from './models/auth/routes/authRoutes';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Mặc định mở màn hình Đăng nhập; có thể bấm "Khám phá sân không cần đăng nhập" để vào /customer */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        {authRouteElements}
        <Route path="/customer/*" element={<CustomerRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
