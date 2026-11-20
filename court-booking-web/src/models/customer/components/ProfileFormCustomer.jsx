import { useState } from 'react';
import {
    User,
    Award,
    Smartphone,
    Mail,
    CheckCircle2,
    X,
    Plus,
    Save,
    Contact,
} from 'lucide-react';

const ProfileFormCustomer = ({ formData, setFormData, onSave, onCancel }) => {
    const [newSport, setNewSport] = useState('');
    const [showAddInput, setShowAddInput] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // Xóa môn thể thao
    const handleRemoveSport = (sportToRemove) => {
        setFormData((prev) => ({
            ...prev,
            favoriteSports: prev.favoriteSports.filter((s) => s !== sportToRemove),
        }));
    };

    // Thêm môn thể thao mới
    const handleAddSport = () => {
        const trimmed = newSport.trim();
        if (trimmed && !formData.favoriteSports.includes(trimmed)) {
            setFormData((prev) => ({
                ...prev,
                favoriteSports: [...prev.favoriteSports, trimmed],
            }));
        }
        setNewSport('');
        setShowAddInput(false);
    };

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-7">
            {/* Header của card */}
            <div className="flex items-start justify-between gap-3 mb-6">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center shrink-0 mt-0.5">
                        <Contact className="w-5 h-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-gray-900">
                            Thông Tin Cá Nhân & Thể Thao
                        </h2>
                        <p className="text-xs text-gray-500">
                            Quản lý hồ sơ vận động viên và thông tin kết nối giải đấu
                        </p>
                    </div>
                </div>
                <span className="bg-[#E8F5E9] text-[#146C43] text-[11px] font-semibold px-3 py-1 rounded-full shrink-0">
                    Đang khả dụng
                </span>
            </div>

            {/* Form inputs */}
            <div className="space-y-5">
                {/* Hàng 1: Họ và tên + Biệt danh */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Họ và tên
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                className="w-full bg-[#EEF2F6] text-gray-800 text-sm font-medium pl-4 pr-10 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition"
                            />
                            <User className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">
                            Biệt danh / Số áo ưa thích
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                name="nickname"
                                value={formData.nickname}
                                onChange={handleChange}
                                className="w-full bg-[#EEF2F6] text-gray-800 text-sm font-medium pl-4 pr-10 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition"
                            />
                            <Award className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                </div>

                {/* Hàng 2: Số điện thoại + Email liên hệ */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-gray-700">
                                Số điện thoại
                            </label>
                            <span className="text-[11px] font-semibold text-[#146C43] flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Đã xác thực
                            </span>
                        </div>
                        <div className="relative">
                            <input
                                type="text"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full bg-[#EEF2F6] text-gray-800 text-sm font-medium pl-4 pr-10 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition"
                            />
                            <Smartphone className="w-4 h-4 text-[#146C43] absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>

                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs font-bold text-gray-700">
                                Email liên hệ
                            </label>
                            <span className="text-[11px] font-semibold text-[#146C43] flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" />
                                Đã xác thực
                            </span>
                        </div>
                        <div className="relative">
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full bg-[#EEF2F6] text-gray-800 text-sm font-medium pl-4 pr-10 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition"
                            />
                            <Mail className="w-4 h-4 text-[#146C43] absolute right-3.5 top-1/2 -translate-y-1/2" />
                        </div>
                    </div>
                </div>

                {/* Hàng 3: Môn thể thao yêu thích (Tags) */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Môn thể thao yêu thích
                    </label>
                    <div className="bg-[#EEF2F6] p-3 rounded-xl flex flex-wrap items-center gap-2">
                        {formData.favoriteSports.map((sport) => (
                            <span
                                key={sport}
                                className="bg-[#146C43] text-white text-xs font-semibold px-3 py-1.5 rounded-full inline-flex items-center gap-1.5"
                            >
                                <span>{sport}</span>
                                <button
                                    type="button"
                                    onClick={() => handleRemoveSport(sport)}
                                    className="hover:bg-white/20 rounded-full p-0.5 transition"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </span>
                        ))}

                        {showAddInput ? (
                            <div className="inline-flex items-center gap-1.5">
                                <input
                                    type="text"
                                    value={newSport}
                                    onChange={(e) => setNewSport(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleAddSport()}
                                    placeholder="Nhập tên môn..."
                                    autoFocus
                                    className="bg-white text-xs px-3 py-1.5 rounded-full border border-gray-300 focus:outline-none focus:border-[#146C43] w-32"
                                />
                                <button
                                    type="button"
                                    onClick={handleAddSport}
                                    className="text-xs font-semibold text-[#146C43] px-2"
                                >
                                    Thêm
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => setShowAddInput(true)}
                                className="bg-white hover:bg-gray-50 text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200/80 inline-flex items-center gap-1 transition"
                            >
                                <Plus className="w-3.5 h-3.5" />
                                <span>Thêm môn</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Hàng 4: Trình độ kỹ thuật */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Trình độ kỹ thuật
                    </label>
                    <select
                        name="skillLevel"
                        value={formData.skillLevel}
                        onChange={handleChange}
                        className="w-full bg-[#EEF2F6] text-gray-800 text-sm font-medium px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition cursor-pointer"
                    >
                        <option value="Mới chơi - Cơ bản (2.0 - 2.5)">
                            Mới chơi - Cơ bản (2.0 - 2.5)
                        </option>
                        <option value="Trung bình - Khá (3.0 - 3.5 DUPR/NTRP)">
                            Trung bình - Khá (3.0 - 3.5 DUPR/NTRP)
                        </option>
                        <option value="Khá - Giỏi (4.0 - 4.5)">
                            Khá - Giỏi (4.0 - 4.5)
                        </option>
                        <option value="Bán chuyên / Giải phong trào (5.0+)">
                            Bán chuyên / Giải phong trào (5.0+)
                        </option>
                    </select>
                </div>

                {/* Hàng 5: Ghi chú thi đấu */}
                <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1.5">
                        Ghi chú thi đấu / Kèo ưa thích
                    </label>
                    <textarea
                        name="bioNote"
                        rows={3}
                        value={formData.bioNote}
                        onChange={handleChange}
                        className="w-full bg-[#EEF2F6] text-gray-700 text-sm leading-relaxed p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#146C43]/30 focus:bg-white transition resize-none"
                    />
                </div>

                {/* Hàng nút Hủy & Lưu thay đổi */}
                <div className="flex items-center justify-end gap-3 pt-2">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="bg-[#EEF2F6] hover:bg-gray-200 text-gray-700 text-xs font-semibold px-5 py-3 rounded-xl transition"
                    >
                        Hủy thay đổi
                    </button>
                    <button
                        type="button"
                        onClick={onSave}
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold px-6 py-3 rounded-xl flex items-center gap-2 transition shadow-xs"
                    >
                        <Save className="w-4 h-4" />
                        <span>Lưu thay đổi (Save Changes)</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ProfileFormCustomer;