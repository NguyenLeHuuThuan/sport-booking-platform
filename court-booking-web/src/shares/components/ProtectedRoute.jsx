import { Navigate, useLocation } from 'react-router-dom';
import { authService } from '../../models/auth/services/authService';
import ForbiddenPage from './ForbiddenPage';

/**
 * Bảo vệ một khu vực theo vai trò.
 * - Chưa đăng nhập  -> chuyển về /login, nhớ lại trang đang định vào.
 * - Sai vai trò     -> hiển thị trang 403 (Không có quyền truy cập).
 *
 * Lưu ý: đây chỉ là chặn ở giao diện. Backend vẫn PHẢI kiểm tra quyền
 * trên từng API (Spring Security), vì người dùng có thể sửa localStorage.
 *
 * @param {string[]} allowedRoles - Danh sách vai trò được phép (ROLES.*)
 */
const ProtectedRoute = ({ allowedRoles, children }) => {
    const location = useLocation();
    const user = authService.getCurrentUser();

    if (!user) {
        return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
        return <ForbiddenPage user={user} />;
    }

    return children;
};

export default ProtectedRoute;
