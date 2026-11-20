import React, { useState } from 'react';
import {
    Trophy,
    Plus,
    Sparkles,
    X,
    CheckCircle2,
    Clock,
} from 'lucide-react';

const INITIAL_SPORTS = [
    {
        id: 1,
        icon: '🏸',
        name: 'Cầu lông',
        minDuration: '60 phút',
        activeCourts: 340,
        isActive: true,
    },
    {
        id: 2,
        icon: '⚽',
        name: 'Bóng đá (Sân 5, 7, 11)',
        minDuration: '90 phút',
        activeCourts: 285,
        isActive: true,
    },
    {
        id: 3,
        icon: '🎾',
        name: 'Pickleball',
        minDuration: '60 phút',
        activeCourts: 145,
        isActive: true,
    },
    {
        id: 4,
        icon: '🎾',
        name: 'Tennis',
        minDuration: '60 phút',
        activeCourts: 70,
        isActive: true,
    },
    {
        id: 5,
        icon: '🏀',
        name: 'Bóng rổ',
        minDuration: '60 phút',
        activeCourts: 18,
        isActive: false,
    },
];

const INITIAL_AMENITIES = [
    'Thảm PVC chuẩn BWF',
    'Đèn LED chống chói',
    'Sân trong nhà',
    'Điều hòa / Máy lạnh',
    'Bãi đỗ ô tô miễn phí',
    'Phòng tắm nước nóng',
    'Cho thuê vợt & giày',
    'Cỏ nhân tạo chuẩn FIFA',
    'Café & Nước giải khát',
];

const SettingsCategoriesAdmin = () => {
    const [sports, setSports] = useState(INITIAL_SPORTS);
    const [amenities, setAmenities] = useState(INITIAL_AMENITIES);
    const [newSportName, setNewSportName] = useState('');
    const [newAmenity, setNewAmenity] = useState('');

    // Bật / tắt trạng thái bộ môn
    const toggleSportStatus = (id) => {
        setSports((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, isActive: !item.isActive } : item
            )
        );
    };

    // Thêm bộ môn mới
    const handleAddSport = (e) => {
        e.preventDefault();
        if (!newSportName.trim()) return;
        setSports((prev) => [
            ...prev,
            {
                id: Date.now(),
                icon: '🏅',
                name: newSportName.trim(),
                minDuration: '60 phút',
                activeCourts: 0,
                isActive: true,
            },
        ]);
        setNewSportName('');
    };

    // Thêm thẻ tiện ích mới
    const handleAddAmenity = (e) => {
        e.preventDefault();
        const trimmed = newAmenity.trim();
        if (trimmed && !amenities.includes(trimmed)) {
            setAmenities([...amenities, trimmed]);
        }
        setNewAmenity('');
    };

    // Xóa thẻ tiện ích
    const handleRemoveAmenity = (label) => {
        setAmenities((prev) => prev.filter((item) => item !== label));
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Cột trái (7/12): Danh mục Bộ môn thể thao */}
            <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center">
                            <Trophy className="w-5 h-5" />
                        </div>
                        <div>
                            <h3 className="text-base font-extrabold text-gray-900">
                                Danh mục Bộ môn Thể thao
                            </h3>
                            <p className="text-xs text-gray-500">
                                Quản lý các môn thể thao được phép mở sân trên hệ thống
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form thêm nhanh bộ môn */}
                <form onSubmit={handleAddSport} className="flex items-center gap-2.5 mb-5">
                    <input
                        type="text"
                        value={newSportName}
                        onChange={(e) => setNewSportName(e.target.value)}
                        placeholder="Nhập tên bộ môn mới (VD: Bóng chuyền hơi, Bida...)"
                        className="flex-1 bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                    <button
                        type="submit"
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Thêm môn</span>
                    </button>
                </form>

                {/* Bảng danh sách bộ môn */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[#EEF3FA] text-[11px] font-bold text-gray-500 uppercase">
                                <th className="py-3 px-4 rounded-l-xl">Bộ môn</th>
                                <th className="py-3 px-4">Ca tối thiểu</th>
                                <th className="py-3 px-4">Cơ sở hoạt động</th>
                                <th className="py-3 px-4 text-right rounded-r-xl">Hiển thị</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 text-xs">
                            {sports.map((sport) => (
                                <tr key={sport.id} className="hover:bg-gray-50/70 transition">
                                    <td className="py-3.5 px-4 font-bold text-gray-900 flex items-center gap-2.5">
                                        <span className="w-8 h-8 rounded-lg bg-[#F4F7FB] flex items-center justify-center text-base">
                                            {sport.icon}
                                        </span>
                                        <span>{sport.name}</span>
                                    </td>
                                    <td className="py-3.5 px-4 text-gray-600 font-medium">
                                        <span className="inline-flex items-center gap-1">
                                            <Clock className="w-3.5 h-3.5 text-gray-400" />
                                            {sport.minDuration}
                                        </span>
                                    </td>
                                    <td className="py-3.5 px-4 font-bold text-[#146C43]">
                                        {sport.activeCourts} cụm sân
                                    </td>
                                    <td className="py-3.5 px-4 text-right">
                                        <button
                                            type="button"
                                            onClick={() => toggleSportStatus(sport.id)}
                                            className={`w-11 h-6 rounded-full p-0.5 transition-colors inline-flex items-center ${sport.isActive ? 'bg-[#146C43]' : 'bg-gray-300'
                                                }`}
                                        >
                                            <span
                                                className={`w-5 h-5 rounded-full bg-white shadow-xs transform transition-transform ${sport.isActive ? 'translate-x-5' : 'translate-x-0'
                                                    }`}
                                            />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Cột phải (5/12): Danh mục Tiện ích Sân */}
            <div className="lg:col-span-5 bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
                <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center">
                        <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="text-base font-extrabold text-gray-900">
                            Danh mục Tiện ích Cơ sở
                        </h3>
                        <p className="text-xs text-gray-500">
                            Các nhãn tiện ích chuẩn để Chủ sân chọn khi đăng ký
                        </p>
                    </div>
                </div>

                {/* Form thêm tiện ích */}
                <form onSubmit={handleAddAmenity} className="flex items-center gap-2 mb-5">
                    <input
                        type="text"
                        value={newAmenity}
                        onChange={(e) => setNewAmenity(e.target.value)}
                        placeholder="Thêm tiện ích (VD: Sân mái che, Wifi...)"
                        className="flex-1 bg-[#F4F7FB] border border-gray-200/70 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                    <button
                        type="submit"
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-3.5 py-2 rounded-xl transition shrink-0"
                    >
                        Thêm
                    </button>
                </form>

                {/* Danh sách các Tag tiện ích */}
                <div className="bg-[#F8FAFC] rounded-2xl p-4 border border-gray-100 flex flex-wrap gap-2">
                    {amenities.map((item) => (
                        <span
                            key={item}
                            className="bg-white border border-gray-200/80 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-xl inline-flex items-center gap-2 shadow-2xs"
                        >
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#146C43]" />
                            <span>{item}</span>
                            <button
                                type="button"
                                onClick={() => handleRemoveAmenity(item)}
                                className="text-gray-400 hover:text-red-500 transition"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SettingsCategoriesAdmin;