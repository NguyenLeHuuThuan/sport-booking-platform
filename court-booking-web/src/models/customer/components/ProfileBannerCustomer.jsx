import { Camera, MapPin, Calendar, Edit3, Lock, Award } from 'lucide-react';

const ProfileBannerCustomer = ({ user, isEditing, onToggleEdit }) => {
    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-6">
            {/* Ảnh bìa Gradient xanh lá */}
            <div className="h-40 bg-gradient-to-r from-[#0e5a36] via-[#146C43] to-[#1a8251] relative">
                {/* Họa tiết vòng tròn mờ trang trí ở giữa banner */}
                <div className="absolute inset-0 flex items-center justify-center opacity-15 pointer-events-none">
                    <div className="w-36 h-12 rounded-full bg-white blur-xs"></div>
                </div>
            </div>

            {/* Khu vực Avatar + Thông tin cơ bản + Nút hành động */}
            <div className="px-6 sm:px-8 pb-6 relative flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-end gap-5 -mt-14">
                    {/* Khung Avatar vuông bo góc */}
                    <div className="relative w-28 h-28 rounded-2xl border-4 border-white shadow-md bg-gray-100 shrink-0">
                        <img
                            src={user.avatar}
                            alt={user.fullName}
                            className="w-full h-full object-cover rounded-xl"
                        />
                        <button
                            title="Đổi ảnh đại diện"
                            className="absolute bottom-1.5 right-1.5 w-7 h-7 bg-[#146C43] hover:bg-[#0f5333] text-white rounded-lg flex items-center justify-center shadow-sm transition"
                        >
                            <Camera className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Tên & Huy hiệu */}
                    <div className="pb-1">
                        <div className="flex flex-wrap items-center gap-2.5 mb-2">
                            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
                                {user.fullName}
                            </h1>
                            <span className="inline-flex items-center gap-1 bg-indigo-50 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-full">
                                <Award className="w-3.5 h-3.5 text-[#146C43]" />
                                {user.membership}
                            </span>
                        </div>

                        {/* Các tag phụ bên dưới tên */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                            <span className="bg-[#E8F5E9] text-[#146C43] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5">
                                <span>⚽</span>
                                {user.roleTag}
                            </span>
                            <span className="flex items-center gap-1">
                                <MapPin className="w-3.5 h-3.5 text-gray-400" />
                                {user.location}
                            </span>
                            <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                {user.joinedDate}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2 Nút hành động góc phải */}
                <div className="flex items-center gap-3 pt-2 lg:pt-0">
                    <button
                        onClick={onToggleEdit}
                        className={`px-4 py-2.5 rounded-xl text-xs font-semibold border flex items-center gap-2 transition ${isEditing
                                ? 'bg-amber-50 border-amber-200 text-amber-700'
                                : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'
                            }`}
                    >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>{isEditing ? 'Đang chỉnh sửa' : 'Chỉnh sửa hồ sơ'}</span>
                    </button>

                    <button
                        onClick={() => alert('Mở modal đổi mật khẩu')}
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-2 transition shadow-xs"
                    >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Đổi mật khẩu</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileBannerCustomer;