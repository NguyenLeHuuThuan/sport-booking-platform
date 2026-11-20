import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { authService } from '../services/authService';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email.trim()) {
      setError('Vui lòng nhập địa chỉ email đã đăng ký.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSuccess(
        res.message || `Liên kết khôi phục đã được gửi tới ${email}. Vui lòng kiểm tra hộp thư.`
      );
    } catch (err) {
      setError(err.message || 'Không thể gửi yêu cầu khôi phục mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout successMessage={success} errorMessage={error}>
      <h2 className="text-[30px] font-bold text-[#15382B] mb-2">
        Khôi phục mật khẩu
      </h2>
      <p className="text-sm text-[#708079] mb-7">
        Tài khoản dùng chung, giao diện theo vai trò được cấp.
      </p>

      <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
        <div>
          <label
            htmlFor="forgot-email"
            className="block text-xs font-semibold text-[#465750] mb-1.5"
          >
            Email đã đăng ký
          </label>
          <input
            id="forgot-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Nhập địa chỉ email đã đăng ký"
            autoComplete="off"
            required
            className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
          />
        </div>

        <p className="text-xs sm:text-sm text-[#6B7B74] pt-1 pb-2">
          Kiểm tra hộp thư để tiếp tục đặt lại mật khẩu.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#15382B] hover:bg-[#1F4E3C] disabled:opacity-60 text-white text-[15px] font-semibold text-left transition cursor-pointer"
        >
          {loading ? 'Đang gửi...' : 'Gửi liên kết khôi phục'}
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

export default ForgotPasswordPage;
