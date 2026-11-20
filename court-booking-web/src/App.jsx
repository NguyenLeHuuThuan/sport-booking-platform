import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import CustomerRoutes from './models/customer/routes/customerRoutes';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Mặc định chuyển hướng vào trang Customer để test giao diện */}
        <Route path="/" element={<Navigate to="/customer" replace />} />
        <Route path="/customer/*" element={<CustomerRoutes />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;