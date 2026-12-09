import { useNavigate } from 'react-router-dom';
import { UserX, LogIn, UserPlus } from 'lucide-react';

/**
 * Thông báo hiển thị khi người dùng chưa đăng nhập
 * và truy cập vào các trang cá nhân (Tin nhắn, Hồ sơ, Lịch đặt)
 */
const RequireLoginNoticeCustomer = () => {
    const navigate = useNavigate();

    return (
        <div className="max-w-xl mx-auto mt-12 bg-white rounded-3xl border border-gray-100 shadow-sm p-8 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#EEF2F6] flex items-center justify-center text-[#146C43]">
                <UserX className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-bold text-gray-900 mb-2">
                Bạn chưa có tài khoản
            </h2>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
                Vui lòng đăng nhập hoặc đăng ký tài khoản khách hàng để xem thông tin và sử dụng đầy đủ tính năng của SportHub.
            </p>

            <div className="flex items-center justify-center gap-3">
                <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold transition cursor-pointer"
                >
                    <LogIn className="w-4 h-4" />
                    <span>Đăng nhập</span>
                </button>
                <button
                    type="button"
                    onClick={() => navigate('/register')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#EEF2F6] hover:bg-gray-200 text-gray-700 text-sm font-semibold transition cursor-pointer"
                >
                    <UserPlus className="w-4 h-4" />
                    <span>Đăng ký</span>
                </button>
            </div>
        </div>
    );
};

export default RequireLoginNoticeCustomer;
