import { useState, useEffect, useCallback } from 'react';
import {
    AlertCircle,
    FileText,
    Search,
    CheckCircle2,
    Lock,
    Unlock,
    Loader2,
} from 'lucide-react';
import CommunityReportCardAdmin from '../components/CommunityReportCardAdmin';
import {
    getCommunitySummary,
    getPendingReports,
    handleViolationReport,
    getCommunityPosts,
    updateCommunityPostStatus,
} from '../services/adminCommunityService';

const REASON_FILTERS = [
    'Tất cả lý do',
    'Lừa đảo cọc ảo',
    'Ngôn từ xúc phạm',
    'Spam quảng cáo',
];

const POST_STATUS_FILTERS = [
    'Tất cả',
    'Đang tìm đối',
    'Đã đủ người',
    'Đã hủy',
    'Bị khóa',
];

const CommunityManagePageAdmin = () => {
    const [activeMainTab, setActiveMainTab] = useState('reports'); // 'reports' | 'posts'

    // Summary badge
    const [summary, setSummary] = useState({
        pendingReportsCount: 0,
        totalPostsCount: 0,
    });

    // Tab báo cáo vi phạm
    const [selectedReason, setSelectedReason] = useState('Tất cả lý do');
    const [reports, setReports] = useState([]);
    const [loadingReports, setLoadingReports] = useState(false);
    const [handlingId, setHandlingId] = useState(null);

    // Tab quản lý bài đăng
    const [posts, setPosts] = useState([]);
    const [postStatusFilter, setPostStatusFilter] = useState('Tất cả');
    const [postKeyword, setPostKeyword] = useState('');
    const [loadingPosts, setLoadingPosts] = useState(false);

    // Lấy mã Admin đang đăng nhập (nếu bạn lưu trong localStorage)
    const getCurrentAdminId = () => {
        try {
            const user = JSON.parse(localStorage.getItem('user') || 'null');
            return user?.maTaiKhoan || 'ADMIN-001';
        } catch {
            return 'ADMIN-001';
        }
    };

    const fetchSummary = useCallback(async () => {
        try {
            const data = await getCommunitySummary();
            setSummary({
                pendingReportsCount: data.pendingReportsCount ?? 0,
                totalPostsCount: data.totalPostsCount ?? 0,
            });
        } catch (err) {
            console.error(err);
        }
    }, []);

    const fetchReports = useCallback(async (reasonLabel) => {
        setLoadingReports(true);
        try {
            const data = await getPendingReports(reasonLabel);
            setReports(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setReports([]);
        } finally {
            setLoadingReports(false);
        }
    }, []);

    const fetchPosts = useCallback(async (statusLabel, keyword) => {
        setLoadingPosts(true);
        try {
            const data = await getCommunityPosts(statusLabel, keyword);
            setPosts(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error(err);
            setPosts([]);
        } finally {
            setLoadingPosts(false);
        }
    }, []);

    // Load summary khi vào trang
    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    // Load báo cáo khi đổi tab hoặc đổi bộ lọc lý do
    useEffect(() => {
        if (activeMainTab === 'reports') {
            fetchReports(selectedReason);
        }
    }, [activeMainTab, selectedReason, fetchReports]);

    // Load bài đăng khi đổi tab hoặc đổi bộ lọc trạng thái
    useEffect(() => {
        if (activeMainTab === 'posts') {
            fetchPosts(postStatusFilter, postKeyword);
        }
    }, [activeMainTab, postStatusFilter, fetchPosts]);

    // Xử lý 3 hành động báo cáo vi phạm
    const handleReportAction = async (maBaoCao, hanhDong) => {
        setHandlingId(maBaoCao);
        try {
            await handleViolationReport(maBaoCao, getCurrentAdminId(), hanhDong);

            const actionMessages = {
                IGNORE: 'Đã bỏ qua báo cáo và giữ nguyên bài viết.',
                DELETE_AND_WARN:
                    'Đã khóa bài viết vi phạm và gửi cảnh cáo tới tài khoản.',
                BAN_7_DAYS: 'Đã khóa bài viết và cấm đăng bài 7 ngày!',
            };
            alert(actionMessages[hanhDong] || 'Xử lý thành công.');

            setReports((prev) =>
                prev.filter((item) => item.maBaoCao !== maBaoCao)
            );
            fetchSummary();
        } catch (err) {
            console.error(err);
            alert(err.message || 'Có lỗi xảy ra khi xử lý báo cáo.');
        } finally {
            setHandlingId(null);
        }
    };

    // Khóa / mở lại bài đăng ở tab Quản lý Bài đăng
    const handleTogglePostStatus = async (post) => {
        const trangThaiMoi =
            post.trangThai === 'Bị khóa' ? 'Đang tìm đối' : 'Bị khóa';
        try {
            await updateCommunityPostStatus(post.maBaiDang, trangThaiMoi);
            fetchPosts(postStatusFilter, postKeyword);
        } catch (err) {
            console.error(err);
            alert(err.message || 'Có lỗi xảy ra.');
        }
    };

    return (
        <div className="max-w-7xl mx-auto">
            {/* 1. Hai Tab lớn chuyển đổi chế độ quản lý */}
            <div className="bg-white p-1.5 rounded-2xl border border-gray-200/70 grid grid-cols-1 sm:grid-cols-2 gap-2 mb-6 shadow-2xs">
                <button
                    onClick={() => setActiveMainTab('reports')}
                    className={`py-3 px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition cursor-pointer ${activeMainTab === 'reports'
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
                        {summary.pendingReportsCount} Mới
                    </span>
                </button>

                <button
                    onClick={() => setActiveMainTab('posts')}
                    className={`py-3 px-5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2.5 transition cursor-pointer ${activeMainTab === 'posts'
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
                        {summary.totalPostsCount}
                    </span>
                </button>
            </div>

            {/* 2. Nội dung từng tab */}
            {activeMainTab === 'reports' ? (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <div className="flex flex-wrap items-center gap-2">
                            {REASON_FILTERS.map((reason) => (
                                <button
                                    key={reason}
                                    onClick={() => setSelectedReason(reason)}
                                    className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${selectedReason === reason
                                            ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                            : 'bg-white text-gray-600 border border-gray-200/70 hover:bg-gray-50'
                                        }`}
                                >
                                    {reason}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-5">
                        {loadingReports ? (
                            <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
                                Đang tải danh sách báo cáo vi phạm...
                            </div>
                        ) : reports.length > 0 ? (
                            reports.map((report) => (
                                <CommunityReportCardAdmin
                                    key={report.maBaoCao}
                                    report={report}
                                    onAction={handleReportAction}
                                    disabled={handlingId === report.maBaoCao}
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
                <div className="space-y-5">
                    {/* Thanh tìm kiếm & lọc trạng thái bài đăng */}
                    <div className="bg-white rounded-2xl border border-gray-200/70 p-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            {POST_STATUS_FILTERS.map((status) => (
                                <button
                                    key={status}
                                    onClick={() => setPostStatusFilter(status)}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${postStatusFilter === status
                                            ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                            : 'bg-gray-50 text-gray-600 border border-gray-200/70 hover:bg-gray-100'
                                        }`}
                                >
                                    {status}
                                </button>
                            ))}
                        </div>

                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                fetchPosts(postStatusFilter, postKeyword);
                            }}
                            className="flex items-center gap-2 w-full sm:w-auto"
                        >
                            <div className="relative flex-1 sm:w-64">
                                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    value={postKeyword}
                                    onChange={(e) => setPostKeyword(e.target.value)}
                                    placeholder="Tìm tiêu đề hoặc môn thể thao..."
                                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-[#146C43]"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-xl bg-[#146C43] text-white text-xs font-bold hover:bg-[#115c38] transition cursor-pointer"
                            >
                                Tìm
                            </button>
                        </form>
                    </div>

                    {/* Bảng danh sách bài đăng */}
                    <div className="bg-white rounded-3xl border border-gray-200/70 overflow-hidden">
                        {loadingPosts ? (
                            <div className="p-12 text-center text-gray-500 text-sm flex items-center justify-center gap-2">
                                <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
                                Đang tải danh sách bài đăng...
                            </div>
                        ) : posts.length === 0 ? (
                            <div className="p-12 text-center text-gray-500 text-sm">
                                Không tìm thấy bài đăng nào phù hợp.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-500 uppercase border-b border-gray-100">
                                            <th className="py-3.5 px-4 font-bold">Mã bài</th>
                                            <th className="py-3.5 px-4 font-bold">Tiêu đề</th>
                                            <th className="py-3.5 px-4 font-bold">Môn</th>
                                            <th className="py-3.5 px-4 font-bold">Người đăng</th>
                                            <th className="py-3.5 px-4 font-bold">Trạng thái</th>
                                            <th className="py-3.5 px-4 font-bold text-right">Thao tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {posts.map((post) => (
                                            <tr key={post.maBaiDang} className="hover:bg-gray-50/70">
                                                <td className="py-3.5 px-4 font-bold text-gray-700">
                                                    {post.maBaiDang}
                                                </td>
                                                <td className="py-3.5 px-4 font-semibold text-gray-900 max-w-xs truncate">
                                                    {post.tieuDe}
                                                </td>
                                                <td className="py-3.5 px-4 text-gray-600">
                                                    {post.monTheThao}
                                                </td>
                                                <td className="py-3.5 px-4 text-gray-600">
                                                    {post.tenDangNhapDang || 'Không rõ'}
                                                </td>
                                                <td className="py-3.5 px-4">
                                                    <span
                                                        className={`px-2.5 py-1 rounded-full font-bold text-[11px] ${post.trangThai === 'Bị khóa'
                                                                ? 'bg-red-50 text-red-600'
                                                                : 'bg-[#E8F5E9] text-[#146C43]'
                                                            }`}
                                                    >
                                                        {post.trangThai}
                                                    </span>
                                                </td>
                                                <td className="py-3.5 px-4 text-right">
                                                    <button
                                                        onClick={() => handleTogglePostStatus(post)}
                                                        className={`px-3 py-1.5 rounded-xl font-bold inline-flex items-center gap-1 transition cursor-pointer ${post.trangThai === 'Bị khóa'
                                                                ? 'bg-[#E8F5E9] text-[#146C43] hover:bg-[#d7eed9]'
                                                                : 'bg-red-50 text-red-600 hover:bg-red-100'
                                                            }`}
                                                    >
                                                        {post.trangThai === 'Bị khóa' ? (
                                                            <>
                                                                <Unlock className="w-3.5 h-3.5" />
                                                                Mở lại
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Lock className="w-3.5 h-3.5" />
                                                                Khóa bài
                                                            </>
                                                        )}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default CommunityManagePageAdmin;