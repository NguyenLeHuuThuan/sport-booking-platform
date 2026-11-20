import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const AuthLayout = ({ children, successMessage, errorMessage }) => {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F7F7F2] text-[#163026]">
      {/* Cột trái: Thương hiệu SportSlot & Sân bóng */}
      <aside className="w-full lg:w-[43%] bg-[#15382B] text-white px-8 py-10 lg:px-12 lg:py-11 flex flex-col justify-between">
        <div className="text-2xl font-bold tracking-tight">SportSlot</div>

        <div className="my-10 lg:my-0">
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-3.5">
            Mỗi trận đấu,
            <br />
            <span className="text-[#C7E843]">một kết nối mới.</span>
          </h1>
          <p className="text-base text-white/85 mb-9">
            Đặt lịch dễ dàng. Vận hành liền mạch.
          </p>

          {/* Minh họa sân thể thao */}
          <div className="bg-[#2E734B] rounded-2xl p-3 max-w-[420px] shadow-lg">
            <svg
              viewBox="0 0 360 200"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto block"
            >
              <rect
                x="20"
                y="18"
                width="320"
                height="164"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
              <line
                x1="180"
                y1="18"
                x2="180"
                y2="182"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
              <circle
                cx="180"
                cy="100"
                r="32"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
              <circle cx="180" cy="100" r="3" fill="rgba(255,255,255,0.85)" />
              <rect
                x="20"
                y="54"
                width="46"
                height="92"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
              <rect
                x="294"
                y="54"
                width="46"
                height="92"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>

        <div className="text-xs text-white/70">
          Bóng đá / Cầu lông / Tennis / Pickleball
        </div>
      </aside>

      {/* Cột phải: Khung Biểu mẫu */}
      <main className="flex-1 bg-[#F7F7F2] flex flex-col justify-between px-6 py-10 sm:px-14 lg:px-20">
        <div className="max-w-[480px] w-full mx-auto my-auto">
          <Link
            to="/customer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7B74] hover:text-[#15382B] transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Khám phá sân không cần đăng nhập</span>
          </Link>

          {successMessage && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#ECFDF3] border border-[#ABEFC6] text-[#067647] text-sm">
              {successMessage}
            </div>
          )}

          {errorMessage && (
            <div className="mb-5 px-4 py-3 rounded-xl bg-[#FDECEC] border border-[#FECDCA] text-[#B42318] text-sm">
              {errorMessage}
            </div>
          )}

          {children}
        </div>

        <div className="max-w-[480px] w-full mx-auto mt-8 text-xs text-[#8A9690]">
          &copy; 2026 SportSlot. Hệ thống đặt lịch sân thể thao trực tuyến.
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
