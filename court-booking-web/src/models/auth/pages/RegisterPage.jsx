import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { authService } from '../services/authService';

const RegisterPage = () => {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!fullName.trim() || !email.trim() || !phone.trim() || !password.trim()) {
      setError('Vui lòng điền đầy đủ Họ tên, Email, Số điện thoại và Mật khẩu.');
      return;
    }

    const phoneDigits = phone.replace(/\s+/g, '');
    if (!/^0\d{9}$/.test(phoneDigits)) {
      setError('Số điện thoại không hợp lệ (cần gồm 10 chữ số và bắt đầu bằng số 0).');
      return;
    }

    if (password.length < 8) {
      setError('Mật khẩu phải có tối thiểu 8 ký tự.');
      return;
    }

    if (!agreeTerms) {
      setError('Bạn cần đồng ý với điều khoản và chính sách riêng tư để tạo tài khoản.');
      return;
    }

    setLoading(true);
    try {
      await authService.register({ fullName, email, phone: phoneDigits, password });
      navigate('/login', {
        state: {
          successMessage: 'Tạo tài khoản thành công! Vui lòng đăng nhập để tiếp tục.',
        },
      });
    } catch (err) {
      setError(err.message || 'Không thể tạo tài khoản. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout errorMessage={error}>
      <h2 className="text-[30px] font-bold text-[#15382B] mb-2">
        Tạo tài khoản mới
      </h2>
      <p className="text-sm text-[#708079] mb-7">
        Tài khoản dùng chung, giao diện theo vai trò được cấp.
      </p>

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div>
          <label
            htmlFor="reg-fullname"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Họ và tên
          </label>
          <input
            id="reg-fullname"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Nhập họ và tên"
            autoComplete="off"
            required
            className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
          />
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Email
          </label>
          <input
            id="reg-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập địa chỉ email"
            autoComplete="off"
            required
            className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
          />
        </div>

        <div>
          <label
            htmlFor="reg-phone"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Số điện thoại
          </label>
          <input
            id="reg-phone"
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Nhập số điện thoại"
            autoComplete="off"
            required
            className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
          />
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Mật khẩu
          </label>
          <div className="relative">
            <input
              id="reg-password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              placeholder="Tối thiểu 8 ký tự"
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

        <div className="pt-1 pb-2">
          <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-[#465750] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreeTerms}
              onChange={(e) => setAgreeTerms(e.target.checked)}
              required
              className="rounded border-gray-300 text-[#15382B] focus:ring-[#15382B]"
            />
            <span>Tôi đồng ý với điều khoản và chính sách riêng tư.</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#15382B] hover:bg-[#1F4E3C] disabled:opacity-60 text-white text-[15px] font-semibold text-left transition cursor-pointer"
        >
          {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
        </button>

        <div className="pt-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#15382B] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Trở lại đăng nhập</span>
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
