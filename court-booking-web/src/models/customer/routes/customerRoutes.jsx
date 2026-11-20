import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../../../layouts/CustomerLayout/customer';
import HomePage from '../pages/HomePageCustomer';
import BookingHistoryCustomer from '../pages/BookingHistoryCustomer';
import ProfilePageCustomer from '../pages/ProfilePageCustomer';

const CustomerRoutes = () => {
    return (
        <Routes>
            <Route element={<CustomerLayout />}>
                <Route index element={<HomePage />} />
                {/* Các trang khác khi bấm trên Sidebar sẽ khai báo tiếp ở đây */}
                <Route path="bookings" element={<BookingHistoryCustomer />} />
                <Route path="community" element={<div className="p-4">Trang Cộng đồng</div>} />
                <Route path="messages" element={<div className="p-4">Trang Tin nhắn</div>} />
                <Route path="vouchers" element={<div className="p-4">Trang Thẻ & Voucher</div>} />
                <Route path="profile" element={<ProfilePageCustomer />} />
            </Route>
        </Routes>
    );
};

export default CustomerRoutes;