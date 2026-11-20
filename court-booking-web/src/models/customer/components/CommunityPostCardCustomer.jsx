import { useState } from 'react';
import {
    MessageSquare,
    ShieldCheck,
    Send,
    CheckCircle2,
    Clock,
} from 'lucide-react';

const CommunityPostCardCustomer = ({ post }) => {
    const [hasRequested, setHasRequested] = useState(false);
    const [replyText, setReplyText] = useState('');
    const [comments, setComments] = useState(post.comments || []);

    // Xử lý gửi bình luận mới
    const handleAddComment = (e) => {
        e.preventDefault();
        if (!replyText.trim()) return;

        const newComment = {
            id: Date.now(),
            author: 'Nguyễn Văn Minh',
            badge: 'Thành viên Vàng',
            isOwner: false,
            time: 'Vừa xong',
            avatar:
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=100&q=80',
            content: replyText.trim(),
            replies: [],
        };

        setComments([newComment, ...comments]);
        setReplyText('');
    };

    return (
        <article className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-7">
            {/* 1. Header người đăng kèo */}
            <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex items-center gap-3">
                    <img
                        src={post.authorAvatar}
                        alt={post.authorName}
                        className="w-11 h-11 rounded-full object-cover border border-gray-200"
                    />
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-gray-900">{post.authorName}</h3>
                            <span className="bg-[#E8F5E9] text-[#146C43] text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                                {post.sportTag}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3" />
                            <span>{post.postedAt}</span>
                            <span>•</span>
                            <span className="text-gray-500 font-medium">{post.matchSchedule}</span>
                        </p>
                    </div>
                </div>

                <span className="bg-amber-50 text-amber-700 border border-amber-200/70 text-[11px] font-bold px-3 py-1 rounded-full shrink-0">
                    {post.statusLabel}
                </span>
            </div>

            {/* 2. Khối nội dung chi tiết kèo đấu */}
            <div className="bg-[#F4F7FB] rounded-2xl p-4 sm:p-5 text-xs sm:text-[13px] text-gray-700 leading-relaxed space-y-2 mb-5">
                <p>
                    <strong className="text-gray-900">Trình độ mong muốn:</strong>{' '}
                    {post.desiredLevel}
                </p>
                <p>
                    <strong className="text-gray-900">Tinh thần:</strong> {post.spirit}
                </p>
                <p>
                    <strong className="text-gray-900">Trang phục:</strong> {post.uniform}
                </p>
                <p className="text-gray-600 pt-1">{post.depositNote}</p>
            </div>

            {/* 3. Banner Ảnh sân đã xác thực */}
            <div className="relative h-52 sm:h-60 rounded-2xl overflow-hidden mb-5 group">
                <img
                    src={post.stadiumImage}
                    alt={post.stadiumName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent"></div>

                {/* Thông tin xác thực góc dưới bên trái */}
                <div className="absolute bottom-3.5 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                    <div className="text-white">
                        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-bold">
                            <ShieldCheck className="w-4 h-4 text-green-400 shrink-0" />
                            <span>{post.stadiumVerifiedTitle}</span>
                        </div>
                        <p className="text-[11px] text-gray-200 mt-0.5">
                            {post.stadiumAmenities}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => alert(`Mở bản đồ: ${post.stadiumName}`)}
                        className="bg-white/95 hover:bg-white text-gray-800 text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-sm transition self-start sm:self-auto shrink-0"
                    >
                        <span>Xem bản đồ sân</span>
                    </button>
                </div>
            </div>

            {/* 4. Bộ đếm bình luận & 2 Nút hành động chính */}
            <div className="pb-5 border-b border-gray-100">
                <div className="flex items-center gap-2 text-xs font-medium text-gray-600 mb-3.5">
                    <MessageSquare className="w-4 h-4 text-gray-500" />
                    <span>{comments.length} Bình luận trao đổi</span>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    <button
                        type="button"
                        onClick={() => alert(`Mở khung chat với ${post.authorName}`)}
                        className="bg-[#EEF3FA] hover:bg-indigo-100/80 text-gray-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-2 transition"
                    >
                        <MessageSquare className="w-4 h-4 text-gray-700" />
                        <span>Nhắn Đội Trưởng</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => setHasRequested(!hasRequested)}
                        className={`text-xs font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition shadow-xs ${hasRequested
                                ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30'
                                : 'bg-[#146C43] hover:bg-[#0f5333] text-white'
                            }`}
                    >
                        {hasRequested ? (
                            <>
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Đã gửi yêu cầu nhận kèo</span>
                            </>
                        ) : (
                            <>
                                <span>⚽</span>
                                <span>Yêu Cầu Tham Gia / Nhận Kèo</span>
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* 5. Khu vực Trao đổi từ các đội trưởng */}
            <div className="pt-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-gray-900">
                            Trao đổi từ các đội trưởng
                        </h4>
                        <span className="bg-[#EEF2F6] text-gray-600 text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
                            {comments.length} phản hồi
                        </span>
                    </div>
                    <span className="text-xs font-semibold text-gray-500">
                        Sắp xếp: Mới nhất
                    </span>
                </div>

                {/* Ô nhập bình luận nhanh */}
                <form onSubmit={handleAddComment} className="flex items-center gap-2.5 mb-4">
                    <input
                        type="text"
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Viết bình luận trao đổi kèo hoặc hỏi thêm thông tin sân..."
                        className="flex-1 bg-[#F8FAFC] border border-gray-200/80 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                    <button
                        type="submit"
                        className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shrink-0"
                    >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi</span>
                    </button>
                </form>

                {/* Danh sách các thẻ bình luận */}
                <div className="space-y-3">
                    {comments.map((comment) => (
                        <div key={comment.id} className="space-y-2.5">
                            {/* Bình luận cấp 1 */}
                            <div className="bg-[#F8FAFC] rounded-2xl p-4">
                                <div className="flex items-start justify-between gap-2 mb-1.5">
                                    <div className="flex items-center gap-2.5">
                                        <img
                                            src={comment.avatar}
                                            alt={comment.author}
                                            className="w-8 h-8 rounded-full object-cover"
                                        />
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="text-xs font-bold text-gray-900">
                                                {comment.author}
                                            </span>
                                            <span className="bg-[#E6ECF5] text-gray-600 text-[10px] font-semibold px-2 py-0.5 rounded-md">
                                                {comment.badge}
                                            </span>
                                        </div>
                                    </div>
                                    <span className="text-[11px] text-gray-400 shrink-0">
                                        {comment.time}
                                    </span>
                                </div>

                                <div className="pl-10">
                                    <p className="text-xs text-gray-700 leading-relaxed mb-1.5">
                                        {comment.content}
                                    </p>
                                    <button
                                        type="button"
                                        className="text-[11px] font-bold text-[#146C43] hover:underline"
                                    >
                                        Trả lời
                                    </button>
                                </div>
                            </div>

                            {/* Phản hồi lồng nhau của Chủ bài đăng (nếu có) */}
                            {comment.replies &&
                                comment.replies.map((reply) => (
                                    <div
                                        key={reply.id}
                                        className="ml-8 sm:ml-10 bg-[#ECF9F1] border border-[#146C43]/15 rounded-2xl p-4"
                                    >
                                        <div className="flex items-start justify-between gap-2 mb-1.5">
                                            <div className="flex items-center gap-2.5">
                                                <img
                                                    src={reply.avatar}
                                                    alt={reply.author}
                                                    className="w-8 h-8 rounded-full object-cover"
                                                />
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <span className="text-xs font-bold text-[#146C43]">
                                                        {reply.author}
                                                    </span>
                                                    <span className="bg-[#146C43] text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                                                        Chủ bài đăng
                                                    </span>
                                                </div>
                                            </div>
                                            <span className="text-[11px] text-gray-400 shrink-0">
                                                {reply.time}
                                            </span>
                                        </div>
                                        <p className="pl-10 text-xs text-gray-700 leading-relaxed">
                                            {reply.content}
                                        </p>
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>
            </div>
        </article>
    );
};

export default CommunityPostCardCustomer;