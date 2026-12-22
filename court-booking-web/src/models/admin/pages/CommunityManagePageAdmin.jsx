import { useState } from 'react';
import {
    AlertCircle,
    FileText,
    ArrowUpDown,
    Search,
    CheckCircle2,
} from 'lucide-react';
import CommunityReportCardAdmin from '../components/CommunityReportCardAdmin';

const REASON_FILTERS = [
    'Tất cả lý do',
    'Lừa đảo cọc ảo',
    'Ngôn từ xúc phạm',
    'Spam quảng cáo',
];

const CommunityManagePageAdmin = () => {
    const [activeMainTab, setActiveMainTab] = useState('reports'); // 'reports' | 'posts'
    const [selectedReason, setSelectedReason] = useState('Tất cả lý do');
    const [reports, setReports] = useState([]);

    // Lọc theo lý do
    const filteredReports =
        selectedReason === 'Tất cả lý do'
            ? reports
            : reports.filter((r) => r.reasonCategory === selectedReason);

    // Xử lý hành động của Admin
    const handleReportAction = (reportId, actionType) => {
        const actionMessages = {
            ignore: 'Đã bỏ qua báo cáo và giữ nguyên bài viết.',
            delete: 'Đã xóa bài viết vi phạm và gửi cảnh cáo tới tài khoản.',
            ban: 'Đã xóa bài viết và khóa quyền đăng bài 7 ngày!',
        };
        alert(actionMessages[actionType]);
        setReports((prev) => prev.filter((item) => item.id !== reportId));
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* 1. Hai Tab lớn chuyển đổi chế độ quản lý */}
            <div className="bg-white p-1.5 rounded-2xl border border-gray-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 shadow-2xs">
                <button
                    onClick={() => setActiveMainTab('reports')}
                    className={`py-3 px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition ${activeMainTab === 'reports'
                            ? 'bg-[#146C43] text-white shadow-xs'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <AlertCircle className="w-4 h-4" />
                    <span>Báo cáo Vi phạm</span>
                    <span
                        className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full ${activeMainTab === 'reports'
                                ? 'bg-red-500 text-white'
                                : 'bg-red-100 text-red-600'
                            }`}
                    >
                        {reports.length} Mới
                    </span>
                </button>

                <button
                    onClick={() => setActiveMainTab('posts')}
                    className={`py-3 px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition ${activeMainTab === 'posts'
                            ? 'bg-[#146C43] text-white shadow-xs'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                >
                    <FileText className="w-4 h-4" />
                    <span>Quản lý Bài đăng</span>
                    <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${activeMainTab === 'posts'
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EEF2F6] text-gray-600'
                            }`}
                    >
                        1,420
                    </span>
                </button>
            </div>

            {/* 2. Thanh lọc lý do & Sắp xếp */}
            {activeMainTab === 'reports' ? (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <div className="flex flex-wrap items-center gap-2">
                            {REASON_FILTERS.map((reason) => (
                                <button
                                    key={reason}
                                    onClick={() => setSelectedReason(reason)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition ${selectedReason === reason
                                            ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                            : 'bg-white text-gray-600 border border-gray-200/70 hover:bg-gray-50'
                                        }`}
                                >
                                    {reason}
                                </button>
                            ))}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <span>Sắp xếp theo:</span>
                            <div className="bg-white border border-gray-200/80 rounded-xl px-3.5 py-2 flex items-center gap-1.5 font-bold text-gray-800">
                                <select className="bg-transparent focus:outline-none cursor-pointer">
                                    <option>Mức độ nghiêm trọng</option>
                                    <option>Mới nhất trước</option>
                                    <option>Nhiều người tố cáo nhất</option>
                                </select>
                                <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                            </div>
                        </div>
                    </div>

                    {/* 3. Danh sách thẻ báo cáo vi phạm */}
                    <div className="space-y-5">
                        {filteredReports.length > 0 ? (
                            filteredReports.map((report) => (
                                <CommunityReportCardAdmin
                                    key={report.id}
                                    report={report}
                                    onAction={handleReportAction}
                                />
                            ))
                        ) : (
                            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center">
                                <CheckCircle2 className="w-12 h-12 text-[#146C43] mx-auto mb-3 opacity-80" />
                                <h3 className="text-base font-bold text-gray-900">
                                    Không còn báo cáo vi phạm nào cần xử lý!
                                </h3>
                                <p className="text-xs text-gray-500 mt-1">
                                    Tất cả các phản ánh từ cộng đồng trong mục này đã được giải quyết.
                                </p>
                            </div>
                        )}
                    </div>
                </>
            ) : (
                /* Nội dung Tab Quản lý Bài đăng */
                <div className="bg-white rounded-3xl border border-gray-100 p-8 text-center">
                    <div className="max-w-md mx-auto">
                        <Search className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                        <h3 className="text-base font-bold text-gray-900">
                            Kho lưu trữ 1,420 bài đăng cộng đồng
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            Khu vực này dùng để tra cứu, ghim thông báo giải đấu hoặc ẩn các bài tìm kèo đã hết hạn.
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommunityManagePageAdmin;