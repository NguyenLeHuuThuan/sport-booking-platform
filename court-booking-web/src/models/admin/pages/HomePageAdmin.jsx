import React, { useState, useEffect } from 'react';
import {
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    Search,
    MapPin,
    Trophy,
    RotateCw,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
} from 'lucide-react';
import ApprovalDetailDrawerAdmin from '../components/ApprovalDetailDrawerAdmin';

// 1 DỮ LIỆU MẪU DUY NHẤT (Làm khuôn mẫu JSON chuẩn cho Backend trả về)
const INITIAL_MOCK_FACILITIES = [
    {
        id: 1,
        code: '#HS-2024-089',
        name: 'Cụm Sân A-Sport Mỹ Đình',
        sportSummary: 'Bóng đá 7 người • Pickleball',
        ownerName: 'Lê Hoàng Nam',
        ownerPhone: '0912 345 678',
        districtCity: 'Nam Từ Liêm, HN',
        fullAddress:
            'Số 18 Lê Đức Thọ, Phường Mỹ Đình 1, Quận Nam Từ Liêm, TP. Hà Nội (Cạnh Sân Vận Động QG)',
        submittedTime: '10:32',
        submittedDate: '24/10',
        submittedFullDate: '10:32 ngày 24/10/2024',
        status: 'reviewing', // 'pending' | 'reviewing' | 'approved' | 'rejected'
        statusLabel: 'Đang thẩm định',
        reviewStageText: 'Chờ thẩm định kỹ thuật',
        registeredSports: [
            { icon: '⚽', label: 'Bóng đá 7 người (4 sân)' },
            { icon: '🎾', label: 'Pickleball (6 sân mái che)' },
            { icon: '🏸', label: 'Cầu lông (8 thảm)' },
        ],
        priceRange: '150.000đ - 650.000đ',
        openHours: '05:30 - 23:30 hàng ngày',
    },
];

const HomePageAdmin = () => {
    // State lưu danh sách hồ sơ (Sau này Backend trả dữ liệu sẽ set vào đây)
    const [facilities, setFacilities] = useState(INITIAL_MOCK_FACILITIES);
    // State lưu item đang được click chọn (null = ẩn Right bar)
    const [selectedFacility, setSelectedFacility] = useState(null);

    // State bộ lọc
    const [activeTab, setActiveTab] = useState('pending');
    const [selectedCity, setSelectedCity] = useState('Hà Nội');
    const [selectedSport, setSelectedSport] = useState('Tất cả Bộ môn');

    // Nền móng gọi API từ Backend
    useEffect(() => {
        // TODO: Khi nối Backend Java/Spring Boot, gọi API tại đây:
        // const fetchPendingFacilities = async () => {
        //   const res = await adminFacilityService.getFacilities({ status: activeTab, city: selectedCity });
        //   setFacilities(res.data);
        // };
        // fetchPendingFacilities();
    }, [activeTab, selectedCity, selectedSport]);

    // Xử lý phê duyệt hồ sơ
    const handleApprove = (facility) => {
        setFacilities((prev) =>
            prev.map((item) =>
                item.id === facility.id
                    ? { ...item, status: 'approved', statusLabel: 'Đã phê duyệt' }
                    : item
            )
        );
        setSelectedFacility(null);
        alert(`Đã phê duyệt & phát hành sân: ${facility.name}`);
    };

    // Xử lý từ chối hồ sơ
    const handleReject = (facility) => {
        setFacilities((prev) =>
            prev.map((item) =>
                item.id === facility.id
                    ? { ...item, status: 'rejected', statusLabel: 'Bổ sung giấy tờ' }
                    : item
            )
        );
        setSelectedFacility(null);
        alert(`Đã gửi yêu cầu chỉnh sửa cho hồ sơ: ${facility.code}`);
    };

    return (
        <div className="max-w-[1440px] mx-auto">
            {/* 1. Thanh Tabs Trạng thái & Bộ lọc Khu vực / Bộ môn */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                {/* Nhóm Tabs bên trái */}
                <div className="bg-white p-1.5 rounded-2xl border border-gray-200/70 inline-flex flex-wrap items-center gap-1 shadow-2xs">
                    <button
                        onClick={() => setActiveTab('pending')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${activeTab === 'pending'
                                ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Chờ phê duyệt</span>
                        <span className="bg-[#146C43] text-white text-[10px] px-2 py-0.5 rounded-full">
                            {facilities.length}
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('approved')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${activeTab === 'approved'
                                ? 'bg-[#E8F5E9] text-[#146C43]'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <CheckCircle2 className="w-4 h-4 text-gray-400" />
                        <span>Đã phê duyệt</span>
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            812
                        </span>
                    </button>

                    <button
                        onClick={() => setActiveTab('rejected')}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${activeTab === 'rejected'
                                ? 'bg-red-50 text-red-600'
                                : 'text-gray-600 hover:bg-gray-50'
                            }`}
                    >
                        <XCircle className="w-4 h-4 text-gray-400" />
                        <span>Đã từ chối</span>
                    </button>
                </div>

                {/* Nhóm Dropdown lọc bên phải */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <button className="p-2.5 bg-white border border-gray-200/80 rounded-xl text-gray-600 hover:bg-gray-50 transition">
                        <Search className="w-4 h-4" />
                    </button>

                    <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-[#146C43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="bg-white border border-gray-200/80 rounded-xl pl-9 pr-8 py-2.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#146C43] cursor-pointer"
                        >
                            <option value="Hà Nội">Hà Nội</option>
                            <option value="Đà Nẵng">Đà Nẵng</option>
                            <option value="TP.HCM">TP.HCM</option>
                        </select>
                    </div>

                    <div className="relative">
                        <Trophy className="w-3.5 h-3.5 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <select
                            value={selectedSport}
                            onChange={(e) => setSelectedSport(e.target.value)}
                            className="bg-white border border-gray-200/80 rounded-xl pl-9 pr-8 py-2.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#146C43] cursor-pointer"
                        >
                            <option value="Tất cả Bộ môn">Tất cả Bộ môn</option>
                            <option value="Cầu lông">Cầu lông</option>
                            <option value="Bóng đá">Bóng đá</option>
                            <option value="Pickleball">Pickleball</option>
                        </select>
                    </div>

                    <button
                        onClick={() => setSelectedFacility(null)}
                        title="Làm mới danh sách"
                        className="p-2.5 bg-white border border-gray-200/80 rounded-xl text-gray-600 hover:bg-gray-50 transition"
                    >
                        <RotateCw className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* 2. Bố cục chính: Bảng danh sách (Trái) + Right bar chi tiết (Chỉ hiện khi click item) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Cột Bảng Danh Sách */}
                <div
                    className={`bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${selectedFacility ? 'lg:col-span-7' : 'lg:col-span-12'
                        }`}
                >
                    {/* Header Bảng */}
                    <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <h2 className="text-lg font-extrabold text-gray-900">
                                Danh sách hồ sơ mới
                            </h2>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-bold px-2.5 py-0.5 rounded-full">
                                {facilities.length} cần xem
                            </span>
                        </div>

                        <button className="text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1.5">
                            <span>Sắp xếp: Mới nhất trước</span>
                            <ArrowUpDown className="w-3.5 h-3.5" />
                        </button>
                    </div>

                    {/* Bảng Dữ Liệu */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-[#EEF3F9] text-[11px] font-bold text-gray-500 uppercase tracking-wider">
                                    <th className="py-3.5 px-5">Mã HS</th>
                                    <th className="py-3.5 px-4">Cơ sở sân</th>
                                    <th className="py-3.5 px-4">Chủ sở hữu</th>
                                    <th className="py-3.5 px-4">Khu vực</th>
                                    <th className="py-3.5 px-4">Ngày gửi</th>
                                    <th className="py-3.5 px-5">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {facilities.map((item) => {
                                    const isSelected = selectedFacility?.id === item.id;
                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => setSelectedFacility(item)}
                                            className={`cursor-pointer transition-colors ${isSelected
                                                    ? 'bg-[#F0F9F4]'
                                                    : 'hover:bg-gray-50/90'
                                                }`}
                                        >
                                            {/* Mã HS */}
                                            <td className="py-5 px-5 font-extrabold align-top">
                                                <span
                                                    className={
                                                        isSelected ? 'text-[#146C43]' : 'text-gray-600'
                                                    }
                                                >
                                                    {item.code}
                                                </span>
                                            </td>

                                            {/* Cơ sở sân */}
                                            <td className="py-5 px-4 align-top">
                                                <p className="text-sm font-bold text-gray-900 leading-snug">
                                                    {item.name}
                                                </p>
                                                <p className="text-[11px] font-semibold text-[#146C43] mt-1">
                                                    ⚽ {item.sportSummary}
                                                </p>
                                            </td>

                                            {/* Chủ sở hữu */}
                                            <td className="py-5 px-4 align-top">
                                                <p className="font-bold text-gray-800">
                                                    {item.ownerName}
                                                </p>
                                                <p className="text-[11px] text-gray-400 mt-0.5">
                                                    {item.ownerPhone}
                                                </p>
                                            </td>

                                            {/* Khu vực */}
                                            <td className="py-5 px-4 align-top text-gray-600 font-medium">
                                                <div className="flex items-start gap-1">
                                                    <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                                                    <span>{item.districtCity}</span>
                                                </div>
                                            </td>

                                            {/* Ngày gửi */}
                                            <td className="py-5 px-4 align-top text-gray-600 font-medium">
                                                <p>{item.submittedTime}</p>
                                                <p className="text-gray-400">{item.submittedDate}</p>
                                            </td>

                                            {/* Trạng thái */}
                                            <td className="py-5 px-5 align-top">
                                                <span className="inline-flex items-center gap-1.5 bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
                                                    {item.statusLabel}
                                                </span>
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
                            Hiển thị <strong className="text-gray-800">1 - {facilities.length}</strong>{' '}
                            trên tổng số <strong className="text-gray-800">{facilities.length}</strong>{' '}
                            hồ sơ đang chờ
                        </p>

                        <div className="flex items-center gap-1.5">
                            <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-400 hover:bg-gray-50">
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button className="w-8 h-8 rounded-lg bg-[#146C43] text-white font-bold">
                                1
                            </button>
                            <button className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50">
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Bar Chi Tiết (Chỉ xuất hiện khi click chọn 1 item) */}
                {selectedFacility && (
                    <div className="lg:col-span-5">
                        <ApprovalDetailDrawerAdmin
                            facility={selectedFacility}
                            onClose={() => setSelectedFacility(null)}
                            onApprove={handleApprove}
                            onReject={handleReject}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomePageAdmin;