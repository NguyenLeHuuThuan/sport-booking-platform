import React from 'react';
import {
    X,
    ShieldCheck,
    Mail,
    Phone,
    Calendar,
    AlertTriangle,
    History,
    Lock,
    Unlock,
} from 'lucide-react';

const UserDetailModalAdmin = ({ user, onClose, onToggleStatus }) => {
    if (!user) return null;

    return (
        <div
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-2xs z-50 flex items-center justify-center p-4"
        >
            <div
                onClick={(e) => e.stopPropagation()}
                className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-gray-100 overflow-hidden animate-fadeIn"
            >
                {/* Header Modal */}
                <div className="px-6 py-5 bg-[#F4F8FB] border-b border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <img
                            src={user.avatar}
                            alt={user.fullName}
                            className="w-12 h-12 rounded-2xl object-cover border-2 border-white shadow-xs"
                        />
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base font-extrabold text-gray-900">
                                    {user.fullName}
                                </h3>
                                <span className="bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-2 py-0.5 rounded-md">
                                    {user.uid}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">{user.subInfo}</p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-700 hover:bg-white rounded-xl transition"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Nội dung chi tiết */}
                <div className="p-6 space-y-5 text-xs">
                    {/* Cảnh báo nếu tài khoản đang bị khóa/cấm */}
                    {user.penaltyReason && (
                        <div className="bg-red-50 border border-red-200/70 rounded-2xl p-3.5 flex items-start gap-2.5 text-red-700">
                            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                            <div>
                                <p className="font-bold">Lý do hạn chế tài khoản:</p>
                                <p className="mt-0.5 leading-relaxed">{user.penaltyReason}</p>
                            </div>
                        </div>
                    )}

                    {/* Thông tin liên hệ */}
                    <div className="grid grid-cols-2 gap-3 bg-[#F8FAFC] p-4 rounded-2xl border border-gray-100">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                Email đăng ký
                            </p>
                            <p className="font-semibold text-gray-800 flex items-center gap-1.5 truncate">
                                <Mail className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                <span className="truncate">{user.email}</span>
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                Số điện thoại
                            </p>
                            <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                                <Phone className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                <span>{user.phone}</span>
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                Vai trò hệ thống
                            </p>
                            <p className="font-bold text-gray-800 flex items-center gap-1.5">
                                <ShieldCheck className="w-3.5 h-3.5 text-[#146C43]" />
                                <span>{user.roleLabel}</span>
                            </p>
                        </div>

                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1">
                                Ngày tham gia
                            </p>
                            <p className="font-semibold text-gray-800 flex items-center gap-1.5">
                                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                <span>{user.joinedDate}</span>
                            </p>
                        </div>
                    </div>

                    {/* Nhật ký hoạt động gần đây */}
                    <div>
                        <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                            <History className="w-3.5 h-3.5 text-[#146C43]" />
                            <span>Nhật ký hoạt động gần đây</span>
                        </p>
                        <div className="space-y-2 border-l-2 border-gray-100 pl-3.5 ml-1.5">
                            <div className="text-gray-600">
                                <span className="font-bold text-gray-800">14:20 Hôm nay:</span>{' '}
                                Đăng nhập hệ thống từ thiết bị Chrome (Windows)
                            </div>
                            <div className="text-gray-600">
                                <span className="font-bold text-gray-800">20/10/2024:</span>{' '}
                                Hoàn tất giao dịch đặt sân #SHB-20241020-014
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer hành động */}
                <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-end gap-2.5">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-200/70 transition"
                    >
                        Đóng
                    </button>

                    {user.status === 'active' ? (
                        <button
                            onClick={() => {
                                onToggleStatus(user.id, 'locked');
                                onClose();
                            }}
                            className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                        >
                            <Lock className="w-3.5 h-3.5" />
                            <span>Khóa tài khoản này</span>
                        </button>
                    ) : (
                        <button
                            onClick={() => {
                                onToggleStatus(user.id, 'active');
                                onClose();
                            }}
                            className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 transition"
                        >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Mở khóa / Phục hồi</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UserDetailModalAdmin;