import React, { useState } from 'react';
import {
    Search,
    Download,
    UserPlus,
    CheckCircle2,
    History,
    Lock,
    Unlock,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    Ban,
} from 'lucide-react';
import UserDetailModalAdmin from '../components/UserDetailModalAdmin';

const INITIAL_USERS = [
    {
        id: 1,
        uid: '#USR-9021',
        fullName: 'Nguyễn Văn Đạt',
        subInfo: 'Thành viên Bạc • 18 lượt đặt sân',
        role: 'customer',
        roleLabel: 'Khách hàng',
        email: 'dat.nguyen92@gmail.com',
        phone: '0983 241 892',
        joinedDate: '14/10/2023',
        status: 'active',
        statusLabel: 'Đang mở',
        avatar:
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
    },
    {
        id: 2,
        uid: '#OWN-104',
        fullName: 'Lê Quang Khải',
        verified: true,
        subInfo: 'Chủ quản 3 cụm sân (Bình Thạnh, Q.2)',
        role: 'owner',
        roleLabel: 'Chủ sân',
        email: 'khai.le@saigonsports.vn',
        phone: '0903 888 129',
        joinedDate: '02/03/2022',
        status: 'active',
        statusLabel: 'Đang mở',
        avatar:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
    },
    {
        id: 3,
        uid: '#STF-8824',
        fullName: 'Trần Thị Bích Ngọc',
        subInfo: 'CSKH Miền Nam • Ca Sáng',
        role: 'staff',
        roleLabel: 'Nhân viên',
        email: 'ngoc.tran@sportsslot.vn',
        phone: '0912 774 210',
        joinedDate: '11/08/2023',
        status: 'active',
        statusLabel: 'Đang mở',
        avatar:
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=100&q=80',
    },
    {
        id: 4,
        uid: '#USR-4412',
        fullName: 'Vũ Đức Minh',
        subInfo: 'Khách hàng phổ thông',
        penaltyReason: 'Bị khóa tạm thời: Boom sân liên tiếp 3 lần',
        role: 'customer',
        roleLabel: 'Khách hàng',
        email: 'ducminh.vu95@yahoo.com',
        phone: '0944 651 329',
        joinedDate: '05/01/2024',
        status: 'locked',
        statusLabel: 'Đã khóa (Còn 5 ngày)',
        avatar:
            'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=100&q=80',
    },
    {
        id: 5,
        uid: '#OWN-089',
        fullName: 'Phạm Hùng Sơn',
        subInfo: 'Chủ sân thể thao',
        penaltyReason: 'Bị cấm vĩnh viễn: Gian lận khuyến mãi & giả mạo giấy phép',
        role: 'owner',
        roleLabel: 'Chủ sân',
        email: 'sonpham.arena@gmail.com',
        phone: '0977 120 445',
        joinedDate: '19/09/2021',
        status: 'banned',
        statusLabel: 'Cấm vĩnh viễn',
        avatar:
            'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
    },
];

const ROLE_TABS = [
    { key: 'all', label: 'Tất cả', count: '48.650' },
    { key: 'customer', label: 'Khách hàng', count: '42.100' },
    { key: 'owner', label: 'Chủ sân', count: '1.250' },
    { key: 'staff', label: 'Nhân viên', count: '5.300' },
];

const UserManagePageAdmin = () => {
    const [users, setUsers] = useState(INITIAL_USERS);
    const [activeRole, setActiveRole] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedIds, setSelectedIds] = useState([]);
    const [inspectUser, setInspectUser] = useState(null);

    // Lọc danh sách người dùng
    const filteredUsers = users.filter((u) => {
        const matchRole = activeRole === 'all' || u.role === activeRole;
        const matchStatus = statusFilter === 'all' || u.status === statusFilter;
        const matchSearch =
            u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
            u.phone.includes(searchQuery) ||
            u.uid.toLowerCase().includes(searchQuery.toLowerCase());
        return matchRole && matchStatus && matchSearch;
    });

    // Chọn / Bỏ chọn 1 dòng
    const toggleSelectRow = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        );
    };

    // Chọn / Bỏ chọn tất cả
    const toggleSelectAll = () => {
        if (selectedIds.length === filteredUsers.length) {
            setSelectedIds([]);
        } else {
            setSelectedIds(filteredUsers.map((u) => u.id));
        }
    };

    // Đổi trạng thái 1 tài khoản (Khóa / Mở khóa / Phục hồi)
    const handleToggleUserStatus = (id, newStatus) => {
        setUsers((prev) =>
            prev.map((u) => {
                if (u.id !== id) return u;
                return {
                    ...u,
                    status: newStatus,
                    statusLabel: newStatus === 'active' ? 'Đang mở' : 'Đã khóa tạm thời',
                    penaltyReason:
                        newStatus === 'active'
                            ? null
                            : 'Khóa thủ công bởi Quản trị viên hệ thống',
                };
            })
        );
    };

    // Xử lý hàng loạt khi tích chọn nhiều checkbox
    const handleBulkAction = (actionType) => {
        if (actionType === 'lock') {
            setUsers((prev) =>
                prev.map((u) =>
                    selectedIds.includes(u.id)
                        ? {
                            ...u,
                            status: 'locked',
                            statusLabel: 'Đã khóa tạm thời',
                            penaltyReason: 'Khóa hàng loạt bởi Quản trị viên',
                        }
                        : u
                )
            );
        } else if (actionType === 'unlock') {
            setUsers((prev) =>
                prev.map((u) =>
                    selectedIds.includes(u.id)
                        ? { ...u, status: 'active', statusLabel: 'Đang mở', penaltyReason: null }
                        : u
                )
            );
        }
        setSelectedIds([]);
    };

    // Render Badge Vai trò gọn trên 1 dòng
    const renderRoleBadge = (role, label) => {
        const styles = {
            customer: 'bg-indigo-50 text-indigo-700',
            owner: 'bg-[#E8F5E9] text-[#146C43]',
            staff: 'bg-amber-50 text-amber-700',
        };
        return (
            <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap ${styles[role]}`}
            >
                <span className="w-1.5 h-1.5 rounded-full bg-current"></span>
                {label}
            </span>
        );
    };

    // Render Badge Trạng thái gọn trên 1 dòng
    const renderStatusBadge = (status, label) => {
        if (status === 'active') {
            return (
                <span className="inline-flex items-center gap-1.5 bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
                    {label}
                </span>
            );
        }
        if (status === 'locked') {
            return (
                <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
                    {label}
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 bg-slate-200/80 text-slate-700 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-600"></span>
                {label}
            </span>
        );
    };

    return (
        <div className="max-w-[1440px] mx-auto pb-16">
            {/* 1. Header Tiêu đề + Nút Xuất File & Thêm Nhân Viên */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                        Quản lý Tài khoản Toàn sàn
                    </h1>
                    <span className="bg-[#EEF3FA] text-gray-700 text-xs font-bold px-3 py-1 rounded-full">
                        Tổng 48.650 tài khoản
                    </span>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => alert('Đang xuất danh sách tài khoản ra file Excel (.xlsx)...')}
                        className="bg-white hover:bg-gray-50 text-gray-700 border border-gray-200/80 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition shadow-2xs"
                    >
                        <Download className="w-4 h-4 text-gray-500" />
                        <span>Xuất File</span>
                    </button>

                    <button
                        onClick={() => alert('Mở form cấp tài khoản Nhân viên / CSKH mới')}
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition shadow-xs"
                    >
                        <UserPlus className="w-4 h-4" />
                        <span>Tạo tài khoản</span>
                    </button>
                </div>
            </div>

            {/* 2. Khung Bộ Lọc Gọn Gàng: Tabs Vai trò + Tìm kiếm + Lọc trạng thái */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-4 sm:p-5 mb-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Tabs Vai trò 1-click */}
                    <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F7FB] p-1.5 rounded-2xl">
                        {ROLE_TABS.map((tab) => {
                            const isActive = activeRole === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveRole(tab.key)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${isActive
                                            ? 'bg-[#146C43] text-white shadow-2xs'
                                            : 'text-gray-600 hover:text-gray-900'
                                        }`}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={`text-[10px] px-2 py-0.5 rounded-full ${isActive
                                                ? 'bg-white/20 text-white'
                                                : 'bg-white text-gray-500'
                                            }`}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Tìm kiếm & Dropdown Trạng thái */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="relative flex-1 sm:w-72">
                            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Tìm Họ tên, Email, SĐT, UID..."
                                className="w-full bg-[#F8FAFC] border border-gray-200/80 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="bg-[#F8FAFC] border border-gray-200/80 rounded-xl px-3.5 py-2.5 text-xs font-bold text-gray-700 focus:outline-none focus:border-[#146C43] cursor-pointer"
                        >
                            <option value="all">Trạng thái: Tất cả</option>
                            <option value="active">Đang mở hoạt động</option>
                            <option value="locked">Đang bị khóa tạm</option>
                            <option value="banned">Cấm vĩnh viễn</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* 3. Bảng Dữ Liệu Tài Khoản (Tối ưu chiều rộng chống rớt dòng) */}
            <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#EEF3FA] text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                <th className="py-4 pl-6 pr-2 w-10">
                                    <input
                                        type="checkbox"
                                        checked={
                                            filteredUsers.length > 0 &&
                                            selectedIds.length === filteredUsers.length
                                        }
                                        onChange={toggleSelectAll}
                                        className="w-4 h-4 rounded border-gray-300 accent-[#146C43] cursor-pointer"
                                    />
                                </th>
                                <th className="py-4 px-4">Người dùng & Mã UID</th>
                                <th className="py-4 px-4">Vai trò</th>
                                <th className="py-4 px-4">Liên hệ (Email / SĐT)</th>
                                <th className="py-4 px-4">Ngày tham gia</th>
                                <th className="py-4 px-4">Trạng thái</th>
                                <th className="py-4 pl-4 pr-6 text-right">Thao tác</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 text-xs">
                            {filteredUsers.map((user) => {
                                const isChecked = selectedIds.includes(user.id);
                                const isRestricted =
                                    user.status === 'locked' || user.status === 'banned';

                                return (
                                    <tr
                                        key={user.id}
                                        className={`transition-colors ${user.status === 'locked'
                                                ? 'bg-red-50/40 hover:bg-red-50/70'
                                                : user.status === 'banned'
                                                    ? 'bg-slate-50/80 hover:bg-slate-100/70'
                                                    : isChecked
                                                        ? 'bg-[#F0F9F4]'
                                                        : 'hover:bg-gray-50/80'
                                            }`}
                                    >
                                        {/* Checkbox */}
                                        <td className="py-4 pl-6 pr-2">
                                            <input
                                                type="checkbox"
                                                checked={isChecked}
                                                onChange={() => toggleSelectRow(user.id)}
                                                className="w-4 h-4 rounded border-gray-300 accent-[#146C43] cursor-pointer"
                                            />
                                        </td>

                                        {/* Người dùng & Mã UID gộp chung gọn gàng */}
                                        <td className="py-4 px-4">
                                            <div className="flex items-center gap-3.5">
                                                <div className="relative shrink-0">
                                                    <img
                                                        src={user.avatar}
                                                        alt={user.fullName}
                                                        className={`w-10 h-10 rounded-full object-cover border border-gray-200 ${isRestricted ? 'grayscale opacity-75' : ''
                                                            }`}
                                                    />
                                                    {user.verified && (
                                                        <CheckCircle2
                                                            title="Chủ sân đã xác minh"
                                                            className="w-4 h-4 text-[#146C43] bg-white rounded-full absolute -bottom-0.5 -right-0.5"
                                                        />
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span
                                                            className={`text-sm font-bold truncate ${user.status === 'banned'
                                                                    ? 'line-through text-gray-500'
                                                                    : 'text-gray-900'
                                                                }`}
                                                        >
                                                            {user.fullName}
                                                        </span>
                                                        <span
                                                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md shrink-0 ${isRestricted
                                                                    ? 'bg-red-100 text-red-700'
                                                                    : 'bg-[#E8F5E9] text-[#146C43]'
                                                                }`}
                                                        >
                                                            {user.uid}
                                                        </span>
                                                    </div>

                                                    {/* Hiển thị lý do khóa nếu có, hoặc hiển thị thông tin phụ */}
                                                    {user.penaltyReason ? (
                                                        <p className="text-[11px] font-semibold text-red-600 mt-0.5 truncate max-w-xs">
                                                            {user.penaltyReason}
                                                        </p>
                                                    ) : (
                                                        <p className="text-[11px] text-gray-500 mt-0.5 truncate max-w-xs">
                                                            {user.subInfo}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Vai trò */}
                                        <td className="py-4 px-4">
                                            {renderRoleBadge(user.role, user.roleLabel)}
                                        </td>

                                        {/* Liên hệ */}
                                        <td className="py-4 px-4">
                                            <p className="font-semibold text-gray-800">{user.email}</p>
                                            <p className="text-[11px] text-gray-400 mt-0.5">
                                                {user.phone}
                                            </p>
                                        </td>

                                        {/* Ngày tham gia */}
                                        <td className="py-4 px-4 text-gray-600 font-medium whitespace-nowrap">
                                            {user.joinedDate}
                                        </td>

                                        {/* Trạng thái */}
                                        <td className="py-4 px-4">
                                            {renderStatusBadge(user.status, user.statusLabel)}
                                        </td>

                                        {/* Thao tác nhanh */}
                                        <td className="py-4 pl-4 pr-6 text-right">
                                            <div className="inline-flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => setInspectUser(user)}
                                                    title="Xem chi tiết & Nhật ký hoạt động"
                                                    className="p-2 bg-[#EEF3FA] hover:bg-gray-200/80 text-gray-600 rounded-xl transition"
                                                >
                                                    <History className="w-4 h-4" />
                                                </button>

                                                {user.status === 'active' && (
                                                    <button
                                                        onClick={() =>
                                                            handleToggleUserStatus(user.id, 'locked')
                                                        }
                                                        title="Khóa tài khoản"
                                                        className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition"
                                                    >
                                                        <Lock className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {user.status === 'locked' && (
                                                    <button
                                                        onClick={() =>
                                                            handleToggleUserStatus(user.id, 'active')
                                                        }
                                                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-[11px] font-bold px-3 py-2 rounded-xl flex items-center gap-1 transition whitespace-nowrap"
                                                    >
                                                        <Unlock className="w-3.5 h-3.5" />
                                                        <span>Mở khóa</span>
                                                    </button>
                                                )}

                                                {user.status === 'banned' && (
                                                    <button
                                                        onClick={() =>
                                                            handleToggleUserStatus(user.id, 'active')
                                                        }
                                                        className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 text-[11px] font-bold px-3 py-2 rounded-xl flex items-center gap-1 transition whitespace-nowrap"
                                                    >
                                                        <RotateCcw className="w-3.5 h-3.5" />
                                                        <span>Phục hồi</span>
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* Footer Phân trang */}
                <div className="px-6 py-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                    <p>
                        Hiển thị <strong className="text-gray-800">1 - {filteredUsers.length}</strong>{' '}
                        trên tổng số <strong className="text-gray-800">48.650</strong> người dùng
                    </p>

                    <div className="flex items-center gap-1.5">
                        <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="w-8 h-8 rounded-lg bg-[#146C43] text-white font-bold">
                            1
                        </button>
                        <button className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50">
                            2
                        </button>
                        <button className="w-8 h-8 rounded-lg border border-gray-200 text-gray-600 font-semibold hover:bg-gray-50">
                            3
                        </button>
                        <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. Thanh Thao Tác Hàng Loạt Nổi (Chỉ xuất hiện khi có tích chọn Checkbox) */}
            {selectedIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-5 py-3.5 rounded-2xl shadow-2xl flex items-center gap-5 z-30 animate-bounce-once">
                    <span className="text-xs font-bold">
                        Đã chọn <span className="text-green-400">{selectedIds.length}</span>{' '}
                        tài khoản
                    </span>

                    <div className="h-4 w-px bg-gray-700"></div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handleBulkAction('unlock')}
                            className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition"
                        >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Mở khóa loạt</span>
                        </button>

                        <button
                            onClick={() => handleBulkAction('lock')}
                            className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition"
                        >
                            <Ban className="w-3.5 h-3.5" />
                            <span>Khóa loạt</span>
                        </button>

                        <button
                            onClick={() => setSelectedIds([])}
                            className="text-xs text-gray-400 hover:text-white px-2"
                        >
                            Hủy
                        </button>
                    </div>
                </div>
            )}

            {/* Modal xem chi tiết & lịch sử tài khoản */}
            <UserDetailModalAdmin
                user={inspectUser}
                onClose={() => setInspectUser(null)}
                onToggleStatus={handleToggleUserStatus}
            />
        </div>
    );
};

export default UserManagePageAdmin;