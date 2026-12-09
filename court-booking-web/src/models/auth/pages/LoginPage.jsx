import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { authService } from '../services/authService';
import { canAccessPath, getHomePathForRole } from '../../../shares/utils/roles';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [identifier, setIdentifier] = useState(() => authService.getRememberedIdentifier());
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(() => Boolean(authService.getRememberedIdentifier()));
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!identifier.trim() || !password.trim()) {
      setError('Vui lòng nhập đầy đủ Email/Số điện thoại và Mật khẩu.');
      return;
    }

    setLoading(true);
    try {
      const user = await authService.login({ identifier, password, rememberMe });
      // Quay lại trang đang định vào (nếu đúng quyền), ngược lại về trang chủ theo vai trò
      const from = location.state?.from;
      navigate(canAccessPath(user.role, from) ? from : getHomePathForRole(user.role), { replace: true });
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout successMessage={success} errorMessage={error}>
      <h2 className="text-[30px] font-bold text-[#15382B] mb-2">
        Chào mừng bạn trở lại
      </h2>
      <p className="text-sm text-[#708079] mb-7">
        Tài khoản dùng chung, giao diện theo vai trò được cấp.
      </p>

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div>
          <label
            htmlFor="login-identifier"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Email hoặc số điện thoại
          </label>
          <input
            id="login-identifier"
            type="text"
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder="Nhập email hoặc số điện thoại"
            autoComplete="off"
            required
            className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Mật khẩu
          </label>
          <div className="relative">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              autoComplete="new-password"
              required
              className="w-full pl-4 pr-16 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#5E6E67] hover:text-[#15382B]"
            >
              {showPassword ? 'Ẩn' : 'Hiện'}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1 pb-2 text-xs sm:text-sm">
          <label className="inline-flex items-center gap-2 text-[#465750] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-gray-300 text-[#15382B] focus:ring-[#15382B]"
            />
            <span>Ghi nhớ đăng nhập</span>
          </label>

          <Link
            to="/forgot-password"
            className="font-medium text-[#465750] hover:text-[#15382B] hover:underline"
          >
            Quên mật khẩu?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#15382B] hover:bg-[#1F4E3C] disabled:opacity-60 text-white text-[15px] font-semibold text-left transition cursor-pointer"
        >
          {loading ? 'Đang xử lý...' : 'Đăng nhập'}
        </button>

        <div className="pt-2 text-sm">
          <span className="text-[#5E6E67] mr-1.5">Chưa có tài khoản?</span>
          <Link
            to="/register"
            className="font-bold text-[#15382B] hover:underline"
          >
            Đăng ký tài khoản
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
