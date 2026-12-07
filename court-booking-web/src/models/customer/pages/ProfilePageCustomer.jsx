import { useState, useEffect } from 'react';
import ProfileBannerCustomer from '../components/ProfileBannerCustomer';
import ProfileFormCustomer from '../components/ProfileFormCustomer';
import ProfileStatsCustomer from '../components/ProfileStatsCustomer';
import { getCustomerProfile } from '../services/profileService';
import { updateCustomerProfile } from '../services/profileService';

const INITIAL_PROFILE = {
    fullName: '',
    nickname: '',
    phone: '',
    email: '',
    membership: 'Hội Viên Vàng (Gold)',
    roleTag: 'Cầu thủ năng động',
    location: 'Q. Cầu Giấy, Hà Nội',
    joinedDate: 'Tham gia từ T10/2023',
    avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    favoriteSports: [],
    skillLevel: '',
    bioNote:
        'Thường sinh hoạt sân cỏ nhân tạo khu vực Cầu Giấy - Mỹ Đình vào các buổi tối thứ 3, 5, 7. Sẵn sàng giao lưu các đội bóng phong trào văn minh, không chơi thô bạo.',
};

const ProfilePageCustomer = () => {
    const [formData, setFormData] = useState(INITIAL_PROFILE);
    const [savedProfile, setSavedProfile] = useState(INITIAL_PROFILE);
    const [isEditing, setIsEditing] = useState(false);



    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const data = await getCustomerProfile("KH001");

                const profileData = {
                    fullName: data.name || '',
                    nickname: data.nickName || '',
                    phone: data.phoneNumber || '',
                    email: data.email || '',
                    favoriteSports: data.favouriteSport
                        ? data.favouriteSport.split(',').map(item => item.trim()) : [],
                    skillLevel: data.level || '',

                    // dữ liệu chưa có từ API thì để tạm
                    membership: 'Hội Viên Vàng (Gold)',
                    roleTag: 'Cầu thủ năng động',
                    location: '',
                    joinedDate: '',
                    avatar: '',
                    bioNote: '',
                };

                setFormData(profileData);
                setSavedProfile(profileData);
            } catch (error) {
                console.error(error);
            }
        };
        fetchProfile();
    }, []);


    const validateProfile = () => {
        if (!formData.fullName.trim()) {
            alert("Họ tên không được để trống");
            return false;
        }

        if (!formData.phone.match(/^[0-9]{10}$/)) {
            alert("Số điện thoại không hợp lệ");
            return false;
        }

        if (
            !formData.email.match(
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            )
        ) {
            alert("Email không hợp lệ");
            return false;
        }

        return true;
    }

    const handleSave = async () => {
        if (!validateProfile()) {
            return;
        }

        try {
            const payload = {
                maKhachHang: "KH001",
                name: formData.fullName,
                phoneNumber: formData.phone,
                email: formData.email,
                nickName: formData.nickname,
                favouriteSport: formData.favoriteSports.join(", "),
                level: formData.skillLevel
            }

            await updateCustomerProfile(payload);

            setSavedProfile(formData);// cập nhật lại mốc dữ liệu mới nhất vừa lưu


            alert("Cập nhật thành công");

            setIsEditing(false);
        } catch (error) {
            alert("Lỗi cập nhật dữ liệu");
        }
    };

    const handleCancel = () => {
        setFormData(savedProfile);// trả lại dữ liệu gốc trên form
        setIsEditing(false);
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* Banner hồ sơ trên cùng */}
            <ProfileBannerCustomer
                user={formData}
                isEditing={isEditing}
                onToggleEdit={() => setIsEditing(!isEditing)}
            />

            {/* Bố cục 2 cột bên dưới: Trái 8/12 - Phải 4/12 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8">
                    <ProfileFormCustomer
                        formData={formData}
                        setFormData={setFormData}
                        onSave={handleSave}
                        onCancel={handleCancel}
                    />
                </div>

                <div className="lg:col-span-4">
                    <ProfileStatsCustomer />
                </div>
            </div>
        </div>
    );
};



export default ProfilePageCustomer;