import { useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { authService } from '../../models/auth/services/authService';
import { ROLE_LABELS, getHomePathForRole } from '../utils/roles';

const ForbiddenPage = ({ user }) => {
    const navigate = useNavigate();

    const switchAccount = () => {
        authService.logout();
        navigate('/login', { replace: true });
    };

    return (
        <div className="min-h-screen bg-[#F3F5F8] flex items-center justify-center p-6">
            <div className="max-w-md w-full bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
                    <ShieldAlert className="w-7 h-7" />
                </div>
                <p className="mt-5 text-xs font-bold text-red-600 tracking-wider">LỖI 403</p>
                <h1 className="mt-1 text-xl font-bold text-gray-900">Bạn không có quyền truy cập</h1>
                <p className="mt-2 text-sm text-gray-600">
                    Tài khoản <b>{user.fullName || user.email}</b> có vai trò{' '}
                    <b>{ROLE_LABELS[user.role]}</b>, không được phép mở khu vực này.
                </p>
                <div className="mt-6 flex flex-col sm:flex-row gap-2 justify-center">
                    <button
                        onClick={() => navigate(getHomePathForRole(user.role), { replace: true })}
                        className="px-4 py-2.5 rounded-lg bg-[#146C43] text-white text-sm font-semibold hover:bg-[#0f5735] transition"
                    >
                        Về trang của tôi
                    </button>
                    <button
                        onClick={switchAccount}
                        className="px-4 py-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                    >
                        Đăng nhập tài khoản khác
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ForbiddenPage;
