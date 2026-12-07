import { useState, useEffect } from 'react';
import { X, Lock, Image as ImageIcon } from 'lucide-react';
import ProfileBannerCustomer from '../components/ProfileBannerCustomer';
import ProfileFormCustomer from '../components/ProfileFormCustomer';
import ProfileStatsCustomer from '../components/ProfileStatsCustomer';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';
import {
    getCustomerProfile,
    updateCustomerProfile,
    changeCustomerPassword,
    updateCustomerAvatar,
} from '../services/profileService';

// State khởi tạo mặc định trước khi API trả dữ liệu về
const INITIAL_PROFILE = {
    fullName: '',
    nickname: '',
    phone: '',
    email: '',
    membership: 'Thành viên tiêu chuẩn',
    membershipTier: 'Standard',
    roleTag: 'Khách hàng SportHub',
    joinedDate: '',
    avatar: '',
    accountStatus: 'Đang mở',
    reputationScore: 99.9,
    favoriteSports: [],
    skillLevel: 'Trung bình khá',
    loyaltyPoints: 0,
    discountPercent: 0,
    totalBookings: 0,
    completedMatches: 0,
    totalSpent: 0,
};

// Format ngày tham gia từ chuỗi ISO LocalDateTime (VD: 2026-04-10T14:20:00 -> Tham gia từ T04/2026)
const formatJoinedDate = (isoDate) => {
    if (!isoDate) return 'Thành viên SportHub';
    const date = new Date(isoDate);
    if (Number.isNaN(date.getTime())) return 'Thành viên SportHub';
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `Tham gia từ T${month}/${year}`;
};

// Chuẩn hóa dữ liệu DTO từ backend sang state của Frontend
const mapDtoToProfileState = (data) => ({
    fullName: data.name || '',
    nickname: data.nickName || '',
    phone: data.phoneNumber || '',
    email: data.email || '',
    favoriteSports: data.favouriteSport
        ? data.favouriteSport.split(',').map((item) => item.trim()).filter(Boolean)
        : [],
    skillLevel: data.level || 'Trung bình khá',
    membership: data.membershipName || 'Thành viên tiêu chuẩn',
    membershipTier: data.membershipTier || 'Standard',
    roleTag: data.username ? `@${data.username}` : 'Khách hàng SportHub',
    joinedDate: formatJoinedDate(data.joinedDate),
    avatar: data.avatar || '',
    accountStatus: data.accountStatus || 'Đang mở',
    reputationScore: data.reputationScore ?? 99.9,
    loyaltyPoints: data.loyaltyPoints ?? 0,
    discountPercent: data.discountPercent ?? 0,
    totalBookings: data.totalBookings ?? 0,
    completedMatches: data.completedMatches ?? 0,
    totalSpent: data.totalSpent ?? 0,
});

const ProfilePageCustomer = () => {
    // Lấy thông tin tài khoản đang đăng nhập từ localStorage thông qua authService
    const currentUser = authService.getCurrentUser();
    // Lấy mã khách hàng (maKhachHang) do Backend trả về khi đăng nhập thành công
    const maKH = currentUser?.maKhachHang || '';

    const [formData, setFormData] = useState(INITIAL_PROFILE);
    const [savedProfile, setSavedProfile] = useState(INITIAL_PROFILE);
    const [isEditing, setIsEditing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    // State cho Modal Đổi mật khẩu
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordForm, setPasswordForm] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    // State cho Modal Đổi ảnh đại diện
    const [showAvatarModal, setShowAvatarModal] = useState(false);
    const [avatarInput, setAvatarInput] = useState('');
    const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);

    // Tải thông tin hồ sơ khách hàng khi vào trang dựa theo maKH đã đăng nhập
    useEffect(() => {
        if (!maKH) {
            console.warn('Chưa tìm thấy mã khách hàng (maKhachHang) trong phiên đăng nhập.');
            return;
        }

        const fetchProfile = async () => {
            try {
                // Gọi API lấy hồ sơ chi tiết theo mã khách hàng đang đăng nhập
                const data = await getCustomerProfile(maKH);
                const profileData = mapDtoToProfileState(data);
                setFormData(profileData);
                setSavedProfile(profileData);
            } catch (error) {
                console.error('Không thể tải hồ sơ khách hàng:', error);
            }
        };
        fetchProfile();
    }, [maKH]);

    // Kiểm tra hợp lệ dữ liệu cá nhân trước khi gọi API lưu
    const validateProfile = () => {
        if (!formData.fullName.trim()) {
            alert('Họ tên không được để trống');
            return false;
        }
        if (!formData.phone.match(/^[0-9]{10}$/)) {
            alert('Số điện thoại phải gồm đúng 10 chữ số');
            return false;
        }
        if (!formData.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
            alert('Email không hợp lệ');
            return false;
        }
        return true;
    };

    // Lưu thông tin hồ sơ đã chỉnh sửa xuống Backend
    const handleSave = async () => {
        if (!maKH) {
            alert('Vui lòng đăng nhập bằng tài khoản khách hàng để cập nhật hồ sơ.');
            return;
        }
        if (!validateProfile()) return;

        setIsSaving(true);
        try {
            const payload = {
                maKhachHang: maKH, // Sử dụng mã khách hàng từ phiên đăng nhập
                name: formData.fullName.trim(),
                phoneNumber: formData.phone.trim(),
                email: formData.email.trim(),
                nickName: formData.nickname.trim(),
                favouriteSport: formData.favoriteSports.join(', '),
                level: formData.skillLevel,
            };

            const updatedDto = await updateCustomerProfile(payload);
            const updatedState = mapDtoToProfileState(updatedDto);
            setFormData(updatedState);
            setSavedProfile(updatedState);

            alert('Cập nhật hồ sơ thành công!');
            setIsEditing(false);
        } catch (error) {
            const serverMsg = error.response?.data?.message || 'Lỗi cập nhật dữ liệu';
            alert(serverMsg);
        } finally {
            setIsSaving(false);
        }
    };

    // Hủy chỉnh sửa và khôi phục lại dữ liệu gốc đã lưu
    const handleCancel = () => {
        setFormData(savedProfile);
        setIsEditing(false);
    };

    // Xử lý đổi mật khẩu tài khoản
    const handleChangePassword = async (e) => {
        e.preventDefault();
        if (!passwordForm.currentPassword || !passwordForm.newPassword) {
            alert('Vui lòng nhập đầy đủ mật khẩu hiện tại và mật khẩu mới');
            return;
        }
        if (passwordForm.newPassword.length < 6) {
            alert('Mật khẩu mới phải có ít nhất 6 ký tự');
            return;
        }
        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            alert('Xác nhận mật khẩu mới không khớp');
            return;
        }

        setIsChangingPassword(true);
        try {
            await changeCustomerPassword({
                maKhachHang: maKH, // Sử dụng mã khách hàng từ phiên đăng nhập
                currentPassword: passwordForm.currentPassword,
                newPassword: passwordForm.newPassword,
            });
            alert('Đổi mật khẩu thành công!');
            setShowPasswordModal(false);
            setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            const serverMsg = error.response?.data?.message || 'Không thể đổi mật khẩu';
            alert(serverMsg);
        } finally {
            setIsChangingPassword(false);
        }
    };

    // Xử lý cập nhật đường dẫn ảnh đại diện
    const handleUpdateAvatar = async (e) => {
        e.preventDefault();
        if (!avatarInput.trim()) {
            alert('Vui lòng nhập đường dẫn ảnh đại diện');
            return;
        }

        setIsUpdatingAvatar(true);
        try {
            // Cập nhật ảnh đại diện cho đúng khách hàng đang đăng nhập
            const res = await updateCustomerAvatar(maKH, avatarInput.trim());
            setFormData((prev) => ({ ...prev, avatar: res.avatar }));
            setSavedProfile((prev) => ({ ...prev, avatar: res.avatar }));
            alert('Cập nhật ảnh đại diện thành công!');
            setShowAvatarModal(false);
        } catch (error) {
            const serverMsg = error.response?.data?.message || 'Không thể cập nhật ảnh đại diện';
            alert(serverMsg);
        } finally {
            setIsUpdatingAvatar(false);
        }
    };

    // Nếu chưa đăng nhập thì hiển thị thông báo "Bạn chưa có tài khoản"
    if (!currentUser) {
        return <RequireLoginNoticeCustomer />;
    }

    return (
        <div className="max-w-7xl mx-auto">
            {/* Banner hồ sơ trên cùng */}
            <ProfileBannerCustomer
                user={formData}
                isEditing={isEditing}
                onToggleEdit={() => {
                    if (isEditing) {
                        handleCancel();
                    } else {
                        setIsEditing(true);
                    }
                }}
                onOpenPasswordModal={() => setShowPasswordModal(true)}
                onOpenAvatarModal={() => {
                    setAvatarInput(formData.avatar || '');
                    setShowAvatarModal(true);
                }}
            />

            {/* Bố cục 2 cột bên dưới: Trái 8/12 - Phải 4/12 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                    <ProfileFormCustomer
                        formData={formData}
                        setFormData={setFormData}
                        isEditing={isEditing}
                        isSaving={isSaving}
                        onSave={handleSave}
                        onCancel={handleCancel}
                    />
                </div>

                <div className="lg:col-span-4">
                    {/* Truyền maKH đang đăng nhập để lưu cấu hình thông báo riêng cho từng khách hàng */}
                    <ProfileStatsCustomer stats={formData} maKH={maKH} />
                </div>
            </div>

            {/* Modal Đổi mật khẩu */}
            {showPasswordModal && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <Lock className="w-5 h-5 text-[#146C43]" />
                                <h3 className="text-lg font-bold text-gray-900">Đổi mật khẩu</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowPasswordModal(false)}
                                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleChangePassword} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    Mật khẩu hiện tại
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.currentPassword}
                                    onChange={(e) =>
                                        setPasswordForm((p) => ({ ...p, currentPassword: e.target.value }))
                                    }
                                    className="w-full bg-[#EEF2F6] text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30"
                                    placeholder="Nhập mật khẩu hiện tại"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    Mật khẩu mới
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.newPassword}
                                    onChange={(e) =>
                                        setPasswordForm((p) => ({ ...p, newPassword: e.target.value }))
                                    }
                                    className="w-full bg-[#EEF2F6] text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30"
                                    placeholder="Ít nhất 6 ký tự"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    Xác nhận mật khẩu mới
                                </label>
                                <input
                                    type="password"
                                    value={passwordForm.confirmPassword}
                                    onChange={(e) =>
                                        setPasswordForm((p) => ({ ...p, confirmPassword: e.target.value }))
                                    }
                                    className="w-full bg-[#EEF2F6] text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30"
                                    placeholder="Nhập lại mật khẩu mới"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={isChangingPassword}
                                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#146C43] hover:bg-[#0f5333] text-white cursor-pointer disabled:opacity-50"
                                >
                                    {isChangingPassword ? 'Đang cập nhật...' : 'Xác nhận đổi'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Đổi ảnh đại diện */}
            {showAvatarModal && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-2">
                                <ImageIcon className="w-5 h-5 text-[#146C43]" />
                                <h3 className="text-lg font-bold text-gray-900">Đổi ảnh đại diện</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowAvatarModal(false)}
                                className="p-1.5 rounded-full hover:bg-gray-100 text-gray-500 cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <form onSubmit={handleUpdateAvatar} className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                                    Đường dẫn ảnh (URL)
                                </label>
                                <input
                                    type="text"
                                    value={avatarInput}
                                    onChange={(e) => setAvatarInput(e.target.value)}
                                    className="w-full bg-[#EEF2F6] text-sm px-4 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30"
                                    placeholder="https://example.com/avatar.jpg"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setShowAvatarModal(false)}
                                    className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 cursor-pointer"
                                >
                                    Hủy
                                </button>
                                <button
                                    type="submit"
                                    disabled={isUpdatingAvatar}
                                    className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#146C43] hover:bg-[#0f5333] text-white cursor-pointer disabled:opacity-50"
                                >
                                    {isUpdatingAvatar ? 'Đang lưu...' : 'Lưu ảnh'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProfilePageCustomer;
