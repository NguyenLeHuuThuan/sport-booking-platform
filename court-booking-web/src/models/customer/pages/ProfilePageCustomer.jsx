import { useState } from 'react';
import ProfileBannerCustomer from '../components/ProfileBannerCustomer';
import ProfileFormCustomer from '../components/ProfileFormCustomer';
import ProfileStatsCustomer from '../components/ProfileStatsCustomer';

const INITIAL_PROFILE = {
    fullName: 'Nguyễn Văn Minh',
    nickname: 'Minh Leo (#10)',
    phone: '0988 123 456',
    email: 'minh.nguyen@email.com',
    membership: 'Hội Viên Vàng (Gold)',
    roleTag: 'Cầu thủ năng động',
    location: 'Q. Cầu Giấy, Hà Nội',
    joinedDate: 'Tham gia từ T10/2023',
    avatar:
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
    favoriteSports: ['⚽ Bóng đá sân 7', '🏸 Cầu lông', '🎾 Pickleball'],
    skillLevel: 'Trung bình - Khá (3.0 - 3.5 DUPR/NTRP)',
    bioNote:
        'Thường sinh hoạt sân cỏ nhân tạo khu vực Cầu Giấy - Mỹ Đình vào các buổi tối thứ 3, 5, 7. Sẵn sàng giao lưu các đội bóng phong trào văn minh, không chơi thô bạo.',
};

const ProfilePageCustomer = () => {
    const [formData, setFormData] = useState(INITIAL_PROFILE);
    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
        setIsEditing(false);
        alert('Đã lưu thay đổi hồ sơ thành công!');
    };

    const handleCancel = () => {
        setFormData(INITIAL_PROFILE);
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