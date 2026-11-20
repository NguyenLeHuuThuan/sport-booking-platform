import React from 'react';
import { Search, Bell, PanelRight, UserCheck } from 'lucide-react';

const AdminHeader = ({ searchQuery, onSearchChange }) => {
    return (
        <header className="h-20 bg-white border-b border-gray-100 px-8 flex items-center justify-between gap-4 sticky top-0 z-10">
            {/* Ô tìm kiếm toàn cục */}
            <div className="relative flex-1 max-w-xl">
                <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Tìm kiếm theo Mã đơn, Mã tài khoản, Tên cụm sân..."
                    className="w-full bg-[#F4F7FB] border border-gray-200/60 rounded-xl pl-11 pr-4 py-2.5 text-xs sm:text-sm text-gray-700 focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                />
            </div>

            {/* Khu vực thông báo & Tài khoản Root bên phải */}
            <div className="flex items-center gap-4 shrink-0">
                <button className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                <button
                    title="Thu gọn / Mở rộng bảng phụ"
                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-xl transition hidden sm:block"
                >
                    <PanelRight className="w-5 h-5" />
                </button>

                <div className="h-7 w-px bg-gray-200 mx-1"></div>

                {/* Thông tin Quản trị viên */}
                <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                        <div className="flex items-center justify-end gap-1.5">
                            <span className="text-sm font-bold text-gray-900">
                                Hoàng Minh Trí
                            </span>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                                Root
                            </span>
                        </div>
                        <p className="text-[11px] font-semibold text-[#146C43]">
                            Quản trị viên cấp cao
                        </p>
                    </div>

                    <div className="w-10 h-10 rounded-full bg-[#146C43] text-white flex items-center justify-center shadow-xs">
                        <UserCheck className="w-5 h-5" />
                    </div>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;