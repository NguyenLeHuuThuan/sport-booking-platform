import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MessageSquare,
    ShieldCheck,
    Clock,
    MapPin,
    Users,
    ChevronDown,
    ChevronUp,
    Send,
    Trash2,
    LogIn,
} from 'lucide-react';
import {
    addCommunityComment,
    deleteCommunityComment,
} from '../services/communityService';

const DEFAULT_AVATAR =
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';
const DEFAULT_STADIUM_IMAGE =
    'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=1000&q=80';

// Kiểm tra đường dẫn ảnh hợp lệ; nếu CSDL chỉ lưu tên file thì dùng ảnh mặc định
const resolveImageUrl = (url, fallback) => {
    if (!url) return fallback;
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:') || url.startsWith('/')) {
        return url;
    }
    return fallback;
};

// Định dạng thời gian hiển thị cho bài đăng và bình luận
const formatDateTime = (isoTime) => {
    if (!isoTime) return '';
    const date = new Date(isoTime);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

// Màu badge trạng thái bình luận / yêu cầu tham gia
const getCommentStatusStyle = (status) => {
    switch (status) {
        case 'Đã chấp nhận':
            return 'bg-[#E8F5E9] text-[#146C43] border-[#146C43]/20';
        case 'Từ chối':
            return 'bg-red-50 text-red-600 border-red-200';
        default:
            return 'bg-amber-50 text-amber-700 border-amber-200';
    }
};

const CommunityPostCardCustomer = ({
    post,
    currentMaKH = '',
    onCommentAdded,
    onCommentDeleted,
}) => {
    const navigate = useNavigate();
    const [showComments, setShowComments] = useState(true);
    const [commentText, setCommentText] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const comments = Array.isArray(post.comments) ? post.comments : [];

    // Gửi bình luận mới lên Backend và cập nhật giao diện
    const handleSendComment = async (e) => {
        e.preventDefault();
        if (!currentMaKH) {
            alert('Vui lòng đăng nhập bằng tài khoản khách hàng để bình luận.');
            return;
        }
        const cleanText = commentText.trim();
        if (!cleanText || submitting) return;

        setSubmitting(true);
        try {
            const savedComment = await addCommunityComment({
                maBaiDang: post.id,
                maKhachHang: currentMaKH,
                noiDung: cleanText,
            });
            onCommentAdded?.(post.id, savedComment);
            setCommentText('');
            setShowComments(true);
        } catch (error) {
            alert(error.message || 'Không thể gửi bình luận.');
        } finally {
            setSubmitting(false);
        }
    };

    // Xóa bình luận của chính khách hàng đang đăng nhập
    const handleDeleteComment = async (commentId) => {
        if (!currentMaKH || deletingId) return;
        if (!window.confirm('Bạn có chắc muốn xóa bình luận này?')) return;

        setDeletingId(commentId);
        try {
            await deleteCommunityComment(commentId, currentMaKH);
            onCommentDeleted?.(post.id, commentId);
        } catch (error) {
            alert(error.message || 'Không thể xóa bình luận.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <article className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-7">
            {/* 1. Header người đăng bài */}
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                    <img
                        src={resolveImageUrl(post.authorAvatar, DEFAULT_AVATAR)}
                        alt={post.authorName}
                        className="w-11 h-11 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-gray-900">{post.authorName}</h3>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                                {post.sportTag}
                            </span>
                            {post.postType && (
                                <span className="bg-gray-100 text-gray-600 text-[11px] font-medium px-2.5 py-0.5 rounded-full">
                                    {post.postType}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-400 flex flex-wrap items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{formatDateTime(post.postedAt)}</span>
                            {post.matchSchedule && (
                                <>
                                    <span>•</span>
                                    <span className="text-gray-500 font-medium">{post.matchSchedule}</span>
                                </>
                            )}
                        </p>
                    </div>
                </div>

                <span
                    className={`text-[11px] font-bold px-3 py-1 rounded-full shrink-0 border ${
                        post.statusLabel === 'Đã đủ người'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200/70'
                    }`}
                >
                    {post.statusLabel}
                </span>
            </div>

            {/* 2. Tiêu đề & Khối thông tin kèo đấu */}
            {post.title && (
                <h2 className="text-base sm:text-lg font-bold text-gray-900 mb-3">
                    {post.title}
                </h2>
            )}

            <div className="bg-[#F4F7FB] rounded-2xl p-4 sm:p-5 text-xs sm:text-[13px] text-gray-700 leading-relaxed space-y-2 mb-5">
                {post.content && <p className="text-gray-800">{post.content}</p>}
                {post.desiredLevel && (
                    <p>
                        <strong className="text-gray-900">Trình độ mong muốn:</strong>{' '}
                        {post.desiredLevel}
                    </p>
                )}
                <div className="flex flex-wrap gap-x-6 gap-y-1 pt-1 text-gray-600">
                    {post.playersNeeded != null && (
                        <span className="inline-flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-[#146C43]" />
                            Cần tuyển: <strong className="text-gray-900">{post.playersNeeded} người</strong>
                        </span>
                    )}
                    {post.costShare && (
                        <span>
                            <strong className="text-gray-900">Chi phí:</strong> {post.costShare}
                        </span>
                    )}
                </div>
            </div>

            {/* 3. Thông tin sân gắn với bài đăng (nếu có) */}
            {(post.stadiumName || post.stadiumImage) && (
                <div className="relative h-48 sm:h-56 rounded-2xl overflow-hidden mb-5">
                    <img
                        src={resolveImageUrl(post.stadiumImage, DEFAULT_STADIUM_IMAGE)}
                        alt={post.stadiumName || post.title}
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                    <div className="absolute bottom-3.5 left-4 right-4 text-white">
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                            <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
                            <span>{post.stadiumName || 'Thông tin sân thi đấu'}</span>
                        </div>
                        {post.stadiumAddress && (
                            <p className="text-[11px] text-gray-200 mt-0.5 flex items-center gap-1">
                                <MapPin className="w-3 h-3 shrink-0" />
                                <span>{post.stadiumAddress}</span>
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* 4. Khu vực Bình luận & Trao đổi */}
            <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <MessageSquare className="w-4 h-4 text-[#146C43]" />
                        <h4 className="text-sm font-bold text-gray-900">
                            Bình luận & Trao đổi
                        </h4>
                        <span className="bg-[#EEF2F6] text-gray-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                            {comments.length}
                        </span>
                    </div>

                    {comments.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setShowComments((prev) => !prev)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-[#146C43] cursor-pointer"
                        >
                            <span>{showComments ? 'Thu gọn' : 'Xem bình luận'}</span>
                            {showComments ? (
                                <ChevronUp className="w-4 h-4" />
                            ) : (
                                <ChevronDown className="w-4 h-4" />
                            )}
                        </button>
                    )}
                </div>

                {/* Form gửi bình luận (yêu cầu đăng nhập tài khoản khách hàng) */}
                {currentMaKH ? (
                    <form onSubmit={handleSendComment} className="flex items-center gap-2.5 mb-4">
                        <input
                            type="text"
                            maxLength={255}
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Viết bình luận trao đổi kèo hoặc hỏi thêm thông tin sân..."
                            className="flex-1 bg-[#F8FAFC] border border-gray-200/80 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                        />
                        <button
                            type="submit"
                            disabled={submitting || !commentText.trim()}
                            className="bg-[#146C43] hover:bg-[#0f5333] disabled:opacity-50 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0 cursor-pointer"
                        >
                            <Send className="w-3.5 h-3.5" />
                            <span>{submitting ? 'Đang gửi...' : 'Gửi'}</span>
                        </button>
                    </form>
                ) : (
                    <div className="mb-4 bg-[#F8FAFC] border border-gray-200/70 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3">
                        <span className="text-xs text-gray-500">
                            Đăng nhập bằng tài khoản khách hàng để gửi bình luận.
                        </span>
                        <button
                            type="button"
                            onClick={() => navigate('/login')}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#146C43] hover:underline shrink-0 cursor-pointer"
                        >
                            <LogIn className="w-3.5 h-3.5" />
                            <span>Đăng nhập</span>
                        </button>
                    </div>
                )}

                {/* 5. Danh sách bình luận */}
                {showComments && (
                    <div className="space-y-3">
                        {comments.length === 0 ? (
                            <div className="bg-[#F8FAFC] rounded-2xl p-4 text-center text-xs text-gray-400">
                                Chưa có bình luận nào cho bài đăng này.
                            </div>
                        ) : (
                            comments.map((comment) => {
                                const isOwnComment =
                                    Boolean(currentMaKH) && comment.maKhachHang === currentMaKH;

                                return (
                                    <div
                                        key={comment.id}
                                        className="bg-[#F8FAFC] border border-gray-100 rounded-2xl p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2 mb-2">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <img
                                                    src={resolveImageUrl(comment.avatar, DEFAULT_AVATAR)}
                                                    alt={comment.author}
                                                    className="w-8 h-8 rounded-full object-cover border border-gray-200 shrink-0"
                                                />
                                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                                    <span className="text-xs font-bold text-gray-900">
                                                        {comment.author}
                                                    </span>
                                                    {comment.badge && (
                                                        <span className="bg-[#E6ECF5] text-gray-600 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                                                            {comment.badge}
                                                        </span>
                                                    )}
                                                    {comment.status && (
                                                        <span
                                                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${getCommentStatusStyle(
                                                                comment.status
                                                            )}`}
                                                        >
                                                            {comment.status}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-2 shrink-0">
                                                <span className="text-[11px] text-gray-400">
                                                    {formatDateTime(comment.time)}
                                                </span>
                                                {isOwnComment && (
                                                    <button
                                                        type="button"
                                                        disabled={deletingId === comment.id}
                                                        onClick={() => handleDeleteComment(comment.id)}
                                                        title="Xóa bình luận"
                                                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer disabled:opacity-50"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <p className="pl-10 text-xs sm:text-[13px] text-gray-700 leading-relaxed">
                                            {comment.content}
                                        </p>
                                    </div>
                                );
                            })
                        )}
                    </div>
                )}
            </div>
        </article>
    );
};

export default CommunityPostCardCustomer;
