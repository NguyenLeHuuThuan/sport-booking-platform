import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Bell, ChevronDown, LogIn, LogOut, User, CheckCheck } from 'lucide-react';
import { authService } from '../../auth/services/authService';
import { getCustomerProfile } from '../services/profileService';

const DEFAULT_AVATAR =
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';

const CustomerHeader = () => {
    const navigate = useNavigate();
    const menuRef = useRef(null);

    // Lấy thông tin người dùng đang đăng nhập (null nếu chưa đăng nhập)
    const currentUser = authService.getCurrentUser();
    const maKH = currentUser?.maKhachHang || '';
    const maTaiKhoan = currentUser?.maTaiKhoan || '';
    const isLoggedIn = Boolean(currentUser);

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const notifRef = useRef(null);
    const [customerInfo, setCustomerInfo] = useState({
        fullName: currentUser?.fullName || 'Khách hàng',
        membership: 'Thành viên SportHub',
        avatar: DEFAULT_AVATAR,
    });

    // Tải tên, hạng thẻ và avatar thật của khách hàng theo maKH đang đăng nhập
    useEffect(() => {
        if (!maKH) return;

        let isMounted = true;
        const fetchHeaderProfile = async () => {
            try {
                const data = await getCustomerProfile(maKH);
                if (!isMounted) return;
                setCustomerInfo({
                    fullName: data.name || currentUser?.fullName || 'Khách hàng',
                    membership: data.membershipName || 'Thành viên tiêu chuẩn',
                    avatar: data.avatar || DEFAULT_AVATAR,
                });
            } catch (error) {
                console.error('Không thể tải thông tin header khách hàng:', error);
            }
        };

        fetchHeaderProfile();
        return () => {
            isMounted = false;
        };
    }, [maKH, currentUser?.fullName]);

    // Tải danh sách thông báo của tài khoản khách hàng
    useEffect(() => {
        if (!maTaiKhoan) return;
        let isMounted = true;
        axios
            .get('http://localhost:8080/api/customer/notifications', { params: { maTaiKhoan } })
            .then((res) => {
                if (isMounted && Array.isArray(res.data)) {
                    setNotifications(res.data);
                }
            })
            .catch(() => {});
        return () => {
            isMounted = false;
        };
    }, [maTaiKhoan]);

    // Tự động đóng menu tài khoản & thông báo khi người dùng bấm ra ngoài
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsMenuOpen(false);
            }
            if (notifRef.current && !notifRef.current.contains(event.target)) {
                setIsNotifOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleMarkAllRead = async () => {
        if (!maTaiKhoan) return;
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
        await axios
            .put('http://localhost:8080/api/customer/notifications/read-all', null, { params: { maTaiKhoan } })
            .catch(() => {});
    };

    const handleMarkOneRead = async (notifId) => {
        if (!maTaiKhoan) return;
        setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
        await axios
            .put(`http://localhost:8080/api/customer/notifications/${encodeURIComponent(notifId)}/read`, null, {
                params: { maTaiKhoan },
            })
            .catch(() => {});
    };

    // Xử lý đăng xuất: xóa phiên đăng nhập trong localStorage và điều hướng về trang đăng nhập
    const handleLogout = () => {
        authService.logout();
        setIsMenuOpen(false);
        navigate('/login', { replace: true });
    };

    return (
        <header className="h-20 bg-[#F8FAFC] flex items-center justify-end px-8 sticky top-0 z-10">
            <div className="flex items-center gap-6">
                {/* Nút thông báo có dropdown danh sách thông báo */}
                <div className="relative" ref={notifRef}>
                    <button
                        type="button"
                        onClick={() => setIsNotifOpen((prev) => !prev)}
                        className="relative p-2 text-gray-600 hover:bg-gray-200/60 rounded-full transition cursor-pointer"
                    >
                        <Bell className="w-5 h-5" />
                        {unreadCount > 0 && (
                            <span className="absolute top-1 right-1 min-w-4 h-4 px-1 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>

                    {isNotifOpen && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-gray-100 z-30 overflow-hidden">
                            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                                <span className="text-sm font-bold text-gray-900">Thông báo</span>
                                {unreadCount > 0 && (
                                    <button
                                        type="button"
                                        onClick={handleMarkAllRead}
                                        className="text-xs font-semibold text-[#146C43] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                    >
                                        <CheckCheck className="w-3.5 h-3.5" />
                                        <span>Đọc tất cả</span>
                                    </button>
                                )}
                            </div>
                            <div className="max-h-72 overflow-y-auto divide-y divide-gray-50">
                                {!isLoggedIn ? (
                                    <p className="p-4 text-xs text-gray-500 text-center">
                                        Đăng nhập để xem thông báo của bạn.
                                    </p>
                                ) : notifications.length === 0 ? (
                                    <p className="p-4 text-xs text-gray-500 text-center">
                                        Chưa có thông báo nào.
                                    </p>
                                ) : (
                                    notifications.map((n) => (
                                        <button
                                            key={n.id}
                                            type="button"
                                            onClick={() => handleMarkOneRead(n.id)}
                                            className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition cursor-pointer ${
                                                !n.read ? 'bg-[#E8F5E9]/40' : ''
                                            }`}
                                        >
                                            <p className="text-xs font-bold text-gray-900">{n.title}</p>
                                            <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{n.content}</p>
                                        </button>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Nếu đã đăng nhập: hiển thị thông tin user + menu thả xuống (Hồ sơ / Đăng xuất) */}
                {isLoggedIn ? (
                    <div className="relative" ref={menuRef}>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen((prev) => !prev)}
                            className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-1.5 rounded-xl transition"
                        >
                            <img
                                src={customerInfo.avatar || DEFAULT_AVATAR}
                                alt={customerInfo.fullName}
                                className="w-9 h-9 rounded-full object-cover border border-gray-200"
                            />
                            <div className="text-left hidden sm:block">
                                <p className="text-sm font-semibold text-gray-800 leading-tight">
                                    {customerInfo.fullName}
                                </p>
                                <p className="text-xs text-gray-500">{customerInfo.membership}</p>
                            </div>
                            <ChevronDown
                                className={`w-4 h-4 text-gray-400 transition-transform ${
                                    isMenuOpen ? 'rotate-180' : ''
                                }`}
                            />
                        </button>

                        {/* Dropdown menu tài khoản */}
                        {isMenuOpen && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-lg border border-gray-100 py-1.5 z-20">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsMenuOpen(false);
                                        navigate('/customer/profile');
                                    }}
                                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition cursor-pointer"
                                >
                                    <User className="w-4 h-4 text-[#146C43]" />
                                    <span>Hồ sơ cá nhân</span>
                                </button>
                                <div className="my-1 border-t border-gray-100" />
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition cursor-pointer font-medium"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>Đăng xuất</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    /* Nếu chưa đăng nhập: hiển thị nút/icon Đăng nhập ở góc trên bên phải */
                    <button
                        type="button"
                        onClick={() => navigate('/login')}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
                    >
                        <LogIn className="w-4 h-4" />
                        <span>Đăng nhập</span>
                    </button>
                )}
            </div>
        </header>
    );
};

export default CustomerHeader;