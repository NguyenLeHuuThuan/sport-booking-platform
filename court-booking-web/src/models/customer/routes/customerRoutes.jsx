import { Routes, Route } from 'react-router-dom';
import CustomerLayout from '../../../layouts/CustomerLayout/customer';
import HomePage from '../pages/HomePageCustomer';
import BookingHistoryCustomer from '../pages/BookingHistoryCustomer';
import BookingCourtPageCustomer from '../pages/BookingCourtPageCustomer';
import CommunityPageCustomer from '../pages/CommunityPageCustomer';
import ProfilePageCustomer from '../pages/ProfilePageCustomer';
import MessagePageCustomer from '../pages/MessagePageCustomer';

const CustomerRoutes = () => {
    return (
        <Routes>
            <Route element={<CustomerLayout />}>
                {/* Trang công khai: khách vãng lai xem sân và cộng đồng không cần đăng nhập */}
                <Route index element={<HomePage />} />
                <Route path="community" element={<CommunityPageCustomer />} />

                {/* Trang cá nhân & đặt sân (kiểm tra trạng thái đăng nhập bên trong từng trang) */}
                <Route path="booking" element={<BookingCourtPageCustomer />} />
                <Route path="booking/:maSan" element={<BookingCourtPageCustomer />} />
                <Route path="bookings" element={<BookingHistoryCustomer />} />
                <Route path="messages" element={<MessagePageCustomer />} />
                <Route path="vouchers" element={<div className="p-4">Trang Thẻ & Voucher</div>} />
                <Route path="profile" element={<ProfilePageCustomer />} />
            </Route>
        </Routes>
    );
};

export default CustomerRoutes;
