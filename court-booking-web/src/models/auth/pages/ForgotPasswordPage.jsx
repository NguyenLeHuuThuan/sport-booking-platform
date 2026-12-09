import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout from '../components/AuthLayout';
import { authService } from '../services/authService';

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [step, setStep] = useState('request'); // 'request' | 'reset'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestOtp = async (e) => {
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
      setStep('reset');
    } catch (err) {
      setError(err.message || 'Không thể gửi yêu cầu khôi phục mật khẩu.');
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const res = await authService.forgotPassword(email);
      setSuccess(
        res.message || `Mã OTP mới đã được gửi tới ${email}. Vui lòng kiểm tra hộp thư.`
      );
    } catch (err) {
      setError(err.message || 'Không thể gửi lại mã OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setError('Mã OTP phải gồm đúng 6 chữ số.');
      return;
    }

    if (newPassword.trim().length < 8) {
      setError('Mật khẩu mới phải có tối thiểu 8 ký tự.');
      return;
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
      setError('Xác nhận mật khẩu mới không khớp.');
      return;
    }

    setLoading(true);
    try {
      const res = await authService.resetPassword({
        email,
        otp: cleanOtp,
        newPassword,
        confirmPassword,
      });
      navigate('/login', {
        state: {
          successMessage:
            res?.message || 'Đặt lại mật khẩu thành công! Vui lòng đăng nhập để tiếp tục.',
        },
      });
    } catch (err) {
      setError(err.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handleChangeEmail = () => {
    setStep('request');
    setOtp('');
    setNewPassword('');
    setConfirmPassword('');
    setError('');
    setSuccess('');
  };

  return (
    <AuthLayout successMessage={success} errorMessage={error}>
      <h2 className="text-[30px] font-bold text-[#15382B] mb-2">
        Khôi phục mật khẩu
      </h2>
      <p className="text-sm text-[#708079] mb-7">
        Tài khoản dùng chung, giao diện theo vai trò được cấp.
      </p>

      {step === 'request' ? (
        <form onSubmit={handleRequestOtp} autoComplete="off" className="space-y-4">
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
      ) : (
        <form onSubmit={handleResetPassword} autoComplete="off" className="space-y-4">
          <div className="flex items-center justify-between text-xs text-[#5E6E67] bg-[#EFF1EC] px-4 py-2.5 rounded-xl border border-[#E2E5DE]">
            <span className="truncate mr-2">
              Email: <strong className="text-[#163026]">{email}</strong>
            </span>
            <button
              type="button"
              onClick={handleChangeEmail}
              className="shrink-0 font-semibold text-[#15382B] hover:underline cursor-pointer"
            >
              Đổi email
            </button>
          </div>

          <div>
            <label
              htmlFor="reset-otp"
              className="block text-xs font-semibold text-[#465750] mb-1.5"
            >
              Mã OTP (6 chữ số)
            </label>
            <input
              id="reset-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              placeholder="Nhập 6 chữ số OTP"
              autoComplete="one-time-code"
              required
              className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] tracking-widest text-[#163026] placeholder:tracking-normal placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
            />
          </div>

          <div>
            <label
              htmlFor="reset-new-password"
              className="block text-xs font-semibold text-[#465750] mb-1.5"
            >
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                id="reset-new-password"
                type={showPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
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

          <div>
            <label
              htmlFor="reset-confirm-password"
              className="block text-xs font-semibold text-[#465750] mb-1.5"
            >
              Xác nhận mật khẩu mới
            </label>
            <input
              id="reset-confirm-password"
              type={showPassword ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              minLength={8}
              placeholder="Nhập lại mật khẩu mới"
              autoComplete="new-password"
              required
              className="w-full px-4 py-3.5 rounded-xl border border-[#E2E5DE] bg-[#EFF1EC] text-[15px] text-[#163026] placeholder:text-[#93A09A] focus:outline-none focus:border-[#15382B] focus:bg-white transition"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-5 rounded-xl bg-[#15382B] hover:bg-[#1F4E3C] disabled:opacity-60 text-white text-[15px] font-semibold text-left transition cursor-pointer"
          >
            {loading ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
          </button>

          <div className="flex items-center justify-between pt-2 text-sm">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 font-bold text-[#15382B] hover:underline"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Trở lại đăng nhập</span>
            </Link>

            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading}
              className="font-semibold text-[#465750] hover:text-[#15382B] hover:underline disabled:opacity-60 cursor-pointer"
            >
              Gửi lại mã OTP
            </button>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
