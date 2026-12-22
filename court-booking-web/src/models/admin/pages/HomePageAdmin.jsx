import { useState, useEffect, useCallback } from 'react';
import {
    ClipboardCheck,
    CheckCircle2,
    XCircle,
    PauseCircle,
    Search,
    MapPin,
    Trophy,
    RotateCw,
    ArrowUpDown,
    ChevronLeft,
    ChevronRight,
    Loader2,
} from 'lucide-react';
import ApprovalDetailDrawerAdmin from '../components/ApprovalDetailDrawerAdmin';
import {
    getFacilitySummary,
    getFacilities,
    approveFacility,
    rejectFacility,
    suspendFacility,
} from '../services/adminFacilityService';

const PAGE_SIZE = 8;

const getCurrentAdminId = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        return user?.maTaiKhoan || 'ADMIN-001';
    } catch {
        return 'ADMIN-001';
    }
};

const STATUS_BADGE_MAP = {
    pending: 'bg-amber-50 text-amber-700',
    approved: 'bg-[#E8F5E9] text-[#146C43]',
    rejected: 'bg-red-50 text-red-600',
    suspended: 'bg-gray-100 text-gray-600',
};

const STATUS_DOT_MAP = {
    pending: 'bg-amber-500',
    approved: 'bg-[#146C43]',
    rejected: 'bg-red-500',
    suspended: 'bg-gray-400',
};

const HomePageAdmin = () => {
    const [facilities, setFacilities] = useState([]);
    const [summary, setSummary] = useState({
        pendingCount: 0,
        approvedCount: 0,
        rejectedCount: 0,
        suspendedCount: 0,
        totalCount: 0,
    });
    const [selectedFacility, setSelectedFacility] = useState(null);

    const [activeTab, setActiveTab] = useState('pending');
    const [selectedCity, setSelectedCity] = useState('ALL');
    const [selectedSport, setSelectedSport] = useState('Tất cả Bộ môn');
    const [searchKeyword, setSearchKeyword] = useState('');
    const [showSearchInput, setShowSearchInput] = useState(false);
    const [sortDesc, setSortDesc] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);

    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

    const adminId = getCurrentAdminId();

    const fetchSummary = useCallback(async () => {
        try {
            const data = await getFacilitySummary();
            setSummary({
                pendingCount: data.pendingCount ?? 0,
                approvedCount: data.approvedCount ?? 0,
                rejectedCount: data.rejectedCount ?? 0,
                suspendedCount: data.suspendedCount ?? 0,
                totalCount: data.totalCount ?? 0,
            });
        } catch (err) {
            console.error(err);
        }
    }, []);

    const fetchFacilities = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getFacilities({
                status: activeTab,
                city: selectedCity,
                sport: selectedSport,
                keyword: searchKeyword,
            });
            const list = Array.isArray(data) ? data : [];
            setFacilities(list);
            setCurrentPage(1);
            setSelectedFacility((prev) =>
                prev ? list.find((item) => item.id === prev.id) || null : null
            );
        } catch (err) {
            console.error(err);
            setFacilities([]);
            setFeedback({
                type: 'error',
                text: err.message || 'Không tải được danh sách cơ sở sân.',
            });
        } finally {
            setLoading(false);
        }
    }, [activeTab, selectedCity, selectedSport, searchKeyword]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    useEffect(() => {
        fetchFacilities();
    }, [fetchFacilities]);

    const handleApprove = async (facility) => {
        setSubmitting(true);
        try {
            await approveFacility(facility.id, adminId);
            setFeedback({
                type: 'success',
                text: `Đã phê duyệt & phát hành cơ sở: ${facility.name}`,
            });
            setSelectedFacility(null);
            await Promise.all([fetchSummary(), fetchFacilities()]);
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err.message || 'Phê duyệt thất bại.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleReject = async (facility, reason) => {
        setSubmitting(true);
        try {
            await rejectFacility(facility.id, adminId, reason);
            setFeedback({
                type: 'success',
                text: `Đã từ chối & gửi yêu cầu bổ sung cho hồ sơ: ${facility.code}`,
            });
            setSelectedFacility(null);
            await Promise.all([fetchSummary(), fetchFacilities()]);
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err.message || 'Từ chối hồ sơ thất bại.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const handleSuspend = async (facility, reason) => {
        setSubmitting(true);
        try {
            await suspendFacility(facility.id, adminId, reason);
            setFeedback({
                type: 'success',
                text: `Đã tạm ngưng hoạt động cơ sở: ${facility.name}`,
            });
            setSelectedFacility(null);
            await Promise.all([fetchSummary(), fetchFacilities()]);
        } catch (err) {
            setFeedback({
                type: 'error',
                text: err.message || 'Tạm ngưng cơ sở thất bại.',
            });
        } finally {
            setSubmitting(false);
        }
    };

    const sortedFacilities = sortDesc ? facilities : [...facilities].reverse();
    const totalPages = Math.max(1, Math.ceil(sortedFacilities.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const pagedFacilities = sortedFacilities.slice(
        (safePage - 1) * PAGE_SIZE,
        safePage * PAGE_SIZE
    );
    const startIdx = sortedFacilities.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
    const endIdx = Math.min(safePage * PAGE_SIZE, sortedFacilities.length);

    return (
        <div className="max-w-[1440px] mx-auto">
            {/* Thông báo kết quả thao tác */}
            {feedback && (
                <div
                    className={`mb-4 px-4 py-3 rounded-2xl border text-xs font-semibold flex items-center justify-between ${
                        feedback.type === 'success'
                            ? 'bg-[#E8F5E9] border-[#146C43]/20 text-[#146C43]'
                            : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                >
                    <span>{feedback.text}</span>
                    <button
                        type="button"
                        onClick={() => setFeedback(null)}
                        className="font-bold hover:underline ml-4"
                    >
                        Đóng
                    </button>
                </div>
            )}

            {/* 1. Thanh Tabs Trạng thái & Bộ lọc Khu vực / Bộ môn */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                {/* Nhóm Tabs bên trái */}
                <div className="bg-white p-1.5 rounded-2xl border border-gray-200/70 inline-flex flex-wrap items-center gap-1 shadow-2xs">
                    <button
                        onClick={() => {
                            setActiveTab('pending');
                            setSelectedFacility(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                            activeTab === 'pending'
                                ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Chờ phê duyệt</span>
                        <span className="bg-[#146C43] text-white text-[10px] px-2 py-0.5 rounded-full">
                            {summary.pendingCount}
                        </span>
                    </button>

                    <button
                        onClick={() => {
                            setActiveTab('approved');
                            setSelectedFacility(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                            activeTab === 'approved'
                                ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30 font-bold'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Đã phê duyệt</span>
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {summary.approvedCount}
                        </span>
                    </button>

                    <button
                        onClick={() => {
                            setActiveTab('rejected');
                            setSelectedFacility(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                            activeTab === 'rejected'
                                ? 'bg-red-50 text-red-600 border border-red-200 font-bold'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <XCircle className="w-4 h-4" />
                        <span>Đã từ chối</span>
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {summary.rejectedCount}
                        </span>
                    </button>

                    <button
                        onClick={() => {
                            setActiveTab('suspended');
                            setSelectedFacility(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition ${
                            activeTab === 'suspended'
                                ? 'bg-gray-100 text-gray-800 border border-gray-300 font-bold'
                                : 'text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <PauseCircle className="w-4 h-4" />
                        <span>Tạm ngưng</span>
                        <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            {summary.suspendedCount}
                        </span>
                    </button>
                </div>

                {/* Nhóm Dropdown lọc bên phải */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {showSearchInput && (
                        <input
                            type="text"
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                            placeholder="Tìm mã sân, tên sân, chủ sân..."
                            className="bg-white border border-gray-200/80 rounded-xl px-3.5 py-2 text-xs text-gray-700 focus:outline-none focus:border-[#146C43] w-56"
                        />
                    )}

                    <button
                        type="button"
                        onClick={() => setShowSearchInput((v) => !v)}
                        title="Tìm kiếm hồ sơ"
                        className={`p-2.5 border rounded-xl transition ${
                            showSearchInput || searchKeyword
                                ? 'bg-[#E8F5E9] border-[#146C43]/30 text-[#146C43]'
                                : 'bg-white border-gray-200/80 text-gray-600 hover:bg-gray-50'
                        }`}
                    >
                        <Search className="w-4 h-4" />
                    </button>

                    <div className="relative">
                        <MapPin className="w-3.5 h-3.5 text-[#146C43] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <select
                            value={selectedCity}
                            onChange={(e) => setSelectedCity(e.target.value)}
                            className="bg-white border border-gray-200/80 rounded-xl pl-9 pr-8 py-2.5 text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#146C43] cursor-pointer"
                        >
                            <option value="ALL">Tất cả khu vực</option>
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
                            <option value="Tennis">Tennis</option>
                        </select>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            fetchSummary();
                            fetchFacilities();
                        }}
                        title="Làm mới danh sách"
                        className="p-2.5 bg-white border border-gray-200/80 rounded-xl text-gray-600 hover:bg-gray-50 transition"
                    >
                        <RotateCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {/* 2. Bố cục chính: Bảng danh sách (Trái) + Right bar chi tiết (Chỉ hiện khi click item) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Cột Bảng Danh Sách */}
                <div
                    className={`bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden transition-all duration-300 ${
                        selectedFacility ? 'lg:col-span-7' : 'lg:col-span-12'
                    }`}
                >
                    {/* Header Bảng */}
                    <div className="px-6 py-5 flex flex-wrap items-center justify-between gap-2 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                            <h2 className="text-lg font-extrabold text-gray-900">
                                Danh sách hồ sơ cơ sở sân
                            </h2>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-bold px-2.5 py-0.5 rounded-full">
                                {sortedFacilities.length} hồ sơ
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSortDesc((v) => !v)}
                            className="text-xs font-semibold text-gray-500 hover:text-gray-800 flex items-center gap-1.5"
                        >
                            <span>
                                Sắp xếp: {sortDesc ? 'Mới nhất trước' : 'Cũ nhất trước'}
                            </span>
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
                                    <th className="py-3.5 px-4">Giờ mở cửa</th>
                                    <th className="py-3.5 px-5">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-xs">
                                {loading && pagedFacilities.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-gray-400">
                                            <div className="flex flex-col items-center gap-2">
                                                <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
                                                <span>Đang tải danh sách cơ sở sân...</span>
                                            </div>
                                        </td>
                                    </tr>
                                ) : pagedFacilities.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-12 text-center text-gray-400">
                                            Không có hồ sơ nào phù hợp với bộ lọc hiện tại.
                                        </td>
                                    </tr>
                                ) : (
                                    pagedFacilities.map((item) => {
                                        const isSelected = selectedFacility?.id === item.id;
                                        const badgeCls =
                                            STATUS_BADGE_MAP[item.status] ||
                                            'bg-gray-100 text-gray-600';
                                        const dotCls =
                                            STATUS_DOT_MAP[item.status] || 'bg-gray-400';

                                        return (
                                            <tr
                                                key={item.id}
                                                onClick={() => setSelectedFacility(item)}
                                                className={`cursor-pointer transition-colors ${
                                                    isSelected
                                                        ? 'bg-[#F0F9F4]'
                                                        : 'hover:bg-gray-50/90'
                                                }`}
                                            >
                                                <td className="py-5 px-5 font-extrabold align-top">
                                                    <span
                                                        className={
                                                            isSelected
                                                                ? 'text-[#146C43]'
                                                                : 'text-gray-600'
                                                        }
                                                    >
                                                        {item.code}
                                                    </span>
                                                </td>

                                                <td className="py-5 px-4 align-top">
                                                    <p className="text-sm font-bold text-gray-900 leading-snug">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-[11px] font-semibold text-[#146C43] mt-1">
                                                        {item.sportSummary}
                                                    </p>
                                                </td>

                                                <td className="py-5 px-4 align-top">
                                                    <p className="font-bold text-gray-800">
                                                        {item.ownerName}
                                                    </p>
                                                    <p className="text-[11px] text-gray-400 mt-0.5">
                                                        {item.ownerPhone}
                                                    </p>
                                                </td>

                                                <td className="py-5 px-4 align-top text-gray-600 font-medium">
                                                    <div className="flex items-start gap-1">
                                                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0 mt-0.5" />
                                                        <span>{item.districtCity}</span>
                                                    </div>
                                                </td>

                                                <td className="py-5 px-4 align-top text-gray-600 font-medium">
                                                    <p>{item.openHours}</p>
                                                    <p className="text-gray-400 text-[11px]">
                                                        {item.courtCount} sân con
                                                    </p>
                                                </td>

                                                <td className="py-5 px-5 align-top">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap ${badgeCls}`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${dotCls}`}
                                                        ></span>
                                                        {item.statusLabel}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Footer Phân trang */}
                    <div className="px-6 py-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                        <p>
                            Hiển thị{' '}
                            <strong className="text-gray-800">
                                {startIdx} - {endIdx}
                            </strong>{' '}
                            trên tổng số{' '}
                            <strong className="text-gray-800">
                                {sortedFacilities.length}
                            </strong>{' '}
                            hồ sơ
                        </p>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={safePage <= 1}
                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                className="w-8 h-8 rounded-lg bg-[#146C43] text-white font-bold"
                            >
                                {safePage}
                            </button>
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() =>
                                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                                }
                                className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                            >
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
                            submitting={submitting}
                            onClose={() => setSelectedFacility(null)}
                            onApprove={handleApprove}
                            onReject={handleReject}
                            onSuspend={handleSuspend}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomePageAdmin;
