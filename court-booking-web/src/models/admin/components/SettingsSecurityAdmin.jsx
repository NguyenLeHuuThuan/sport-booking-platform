import { useState } from 'react';
import { ShieldCheck, KeyRound, Smartphone, Save } from 'lucide-react';

const SettingsSecurityAdmin = () => {
    const [adminProfile, setAdminProfile] = useState({
        fullName: '',
        email: '',
        phone: '',
        twoFactorAuth: false,
    });

    const handleSaveProfile = (e) => {
        e.preventDefault();
        alert('Đã cập nhật thông tin tài khoản Root Admin!');
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start max-w-5xl">
            {/* Cột trái: Thông tin Root Admin */}
            <form
                onSubmit={handleSaveProfile}
                className="lg:col-span-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-7 space-y-5"
            >
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                    <div className="w-11 h-11 rounded-2xl bg-[#146C43] text-white flex items-center justify-center font-extrabold">
                        {(adminProfile.fullName || 'AD').slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="text-base font-extrabold text-gray-900">
                                {adminProfile.fullName || 'Quản trị viên'}
                            </h3>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                                Root Admin
                            </span>
                        </div>
                        <p className="text-xs text-gray-500">
                            Toàn quyền quản trị hệ thống & phê duyệt tài chính
                        </p>
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Họ và tên quản trị viên
                        </label>
                        <input
                            type="text"
                            value={adminProfile.fullName}
                            onChange={(e) =>
                                setAdminProfile({ ...adminProfile, fullName: e.target.value })
                            }
                            className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#146C43] focus:bg-white"
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                Email đăng nhập
                            </label>
                            <input
                                type="email"
                                value={adminProfile.email}
                                onChange={(e) =>
                                    setAdminProfile({ ...adminProfile, email: e.target.value })
                                }
                                className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#146C43] focus:bg-white"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                Số điện thoại khẩn cấp
                            </label>
                            <input
                                type="text"
                                value={adminProfile.phone}
                                onChange={(e) =>
                                    setAdminProfile({ ...adminProfile, phone: e.target.value })
                                }
                                className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-4 py-2.5 text-sm font-medium focus:outline-none focus:border-[#146C43] focus:bg-white"
                            />
                        </div>
                    </div>
                </div>

                <div className="pt-2 flex justify-end">
                    <button
                        type="submit"
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition"
                    >
                        <Save className="w-4 h-4" />
                        <span>Lưu thông tin</span>
                    </button>
                </div>
            </form>

            {/* Cột phải: Bảo mật & Đổi mật khẩu */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-5">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-[#146C43]" />
                    <h3 className="text-base font-extrabold text-gray-900">
                        Bảo mật tài khoản
                    </h3>
                </div>

                <div className="bg-[#F4F7FB] rounded-2xl p-4 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                        <Smartphone className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-bold text-gray-900">
                                Xác thực 2 lớp (2FA OTP)
                            </p>
                            <p className="text-[11px] text-gray-500 mt-0.5">
                                Yêu cầu mã OTP khi đăng nhập từ thiết bị lạ hoặc duyệt đối soát tiền.
                            </p>
                        </div>
                    </div>
                    <input
                        type="checkbox"
                        checked={adminProfile.twoFactorAuth}
                        onChange={(e) =>
                            setAdminProfile({
                                ...adminProfile,
                                twoFactorAuth: e.target.checked,
                            })
                        }
                        className="w-4 h-4 accent-[#146C43] mt-0.5 cursor-pointer"
                    />
                </div>

                <div className="space-y-3 pt-2 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-800 flex items-center gap-1.5">
                        <KeyRound className="w-4 h-4 text-gray-500" />
                        <span>Đổi mật khẩu quản trị</span>
                    </p>
                    <input
                        type="password"
                        placeholder="Mật khẩu hiện tại"
                        className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#146C43]"
                    />
                    <input
                        type="password"
                        placeholder="Mật khẩu mới (tối thiểu 8 ký tự)"
                        className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#146C43]"
                    />
                    <button
                        type="button"
                        onClick={() => alert('Đã cập nhật mật khẩu mới thành công!')}
                        className="w-full bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold py-2.5 rounded-xl transition"
                    >
                        Cập nhật mật khẩu
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SettingsSecurityAdmin;