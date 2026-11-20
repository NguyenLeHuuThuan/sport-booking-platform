import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../../../layouts/CustomerLayout/customer';
import HomePage from '../pages/HomePageCustomer';
import BookingHistoryCustomer from '../pages/BookingHistoryCustomer';
import CommunityPageCustomer from '../pages/CommunityPageCustomer';
import ProfilePageCustomer from '../pages/ProfilePageCustomer';
import MessagePageCustomer from '../pages/MessagePageCustomer';

const CustomerRoutes = () => {
    return (
        <Routes>
            <Route element={<CustomerLayout />}>
                <Route index element={<HomePage />} />
                {/* Các trang khác khi bấm trên Sidebar sẽ khai báo tiếp ở đây */}
                <Route path="bookings" element={<BookingHistoryCustomer />} />
                <Route path="community" element={<CommunityPageCustomer />} />
                <Route path="messages" element={<MessagePageCustomer />} />
                <Route path="vouchers" element={<div className="p-4">Trang Thẻ & Voucher</div>} />
                <Route path="profile" element={<ProfilePageCustomer />} />
            </Route>
        </Routes>
    );
};

export default CustomerRoutes;