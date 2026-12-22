import { useState, useRef, useEffect } from 'react';
import {
    Building2,
    FileText,
    Download,
    Send,
    Paperclip,
    Image as ImageIcon,
    CheckCircle2,
    ExternalLink,
    ShieldCheck,
    Loader2,
    X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const B2B_QUICK_REPLIES = [
    'Đã tiếp nhận hồ sơ kiểm định, đội kỹ thuật sẽ duyệt trong 30 phút.',
    'Vui lòng bổ sung thêm ảnh giấy phép PCCC của cụm sân giúp Admin nhé.',
    'Đã kích hoạt hiển thị các sân mới lên hệ thống đặt lịch!',
];

const isImageAttachment = (value) =>
    /\.(png|jpe?g|webp|gif)$/i.test((value || '').trim());

const isPdfAttachment = (value) => /\.pdf$/i.test((value || '').trim());

const isHttpUrl = (value) => /^https?:\/\//i.test((value || '').trim());

const AdminChatWindowAdmin = ({
    thread,
    messages = [],
    loadingMessages = false,
    sending = false,
    onSendMessage,
}) => {
    const [inputText, setInputText] = useState('');
    const [attachmentInput, setAttachmentInput] = useState('');
    const [showAttachmentBar, setShowAttachmentBar] = useState(false);
    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages.length, thread?.id]);

    if (!thread) {
        return (
            <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] text-sm text-gray-400">
                Chọn một chủ sân bên trái để bắt đầu hỗ trợ
            </div>
        );
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (sending) return;
        const trimmedText = inputText.trim();
        const trimmedAttachment = attachmentInput.trim();
        if (!trimmedText && !trimmedAttachment) return;

        onSendMessage(thread.id, trimmedText, trimmedAttachment || null);
        setInputText('');
        setAttachmentInput('');
        setShowAttachmentBar(false);
    };

    const handleQuickReply = (text) => {
        if (sending) return;
        onSendMessage(thread.id, text, null);
    };

    return (
        <div className="flex-1 flex flex-col bg-[#F8FAFC] h-full min-w-0">
            {/* 1. Header Thông Tin Chủ Sân */}
            <div className="bg-white border-b border-gray-100 px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3.5 min-w-0">
                    <div className="relative shrink-0">
                        <div className="w-11 h-11 rounded-2xl bg-[#146C43] text-white flex items-center justify-center font-extrabold text-sm shadow-2xs">
                            {thread.initials}
                        </div>
                        {thread.isOnline && (
                            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                        )}
                    </div>

                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h3 className="text-sm sm:text-base font-extrabold text-gray-900 truncate">
                                {thread.ownerName}
                            </h3>
                            <span className="bg-[#EEF3FA] text-gray-600 text-[10px] font-bold px-2 py-0.5 rounded-md">
                                {thread.ownerCode}
                            </span>
                        </div>
                        <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-0.5 truncate">
                            <Building2 className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                            <span className="font-medium text-gray-700 truncate">
                                {thread.facilityName} ({thread.location})
                            </span>
                        </p>
                    </div>
                </div>

                {/* Nút mở nhanh hồ sơ phê duyệt của chủ sân này */}
                <button
                    type="button"
                    onClick={() => navigate('/admin')}
                    className="bg-[#E8F5E9] hover:bg-[#d8efe0] text-[#146C43] text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1.5 transition shrink-0"
                >
                    <span>Xem hồ sơ sân</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                </button>
            </div>

            {/* 2. Luồng Tin Nhắn */}
            <div className="flex-1 overflow-y-auto p-6 space-y-5">
                {loadingMessages && messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-[#146C43]" />
                        <span className="text-xs">Đang tải lịch sử trò chuyện...</span>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 px-6">
                        <p className="text-sm font-semibold text-gray-500">
                            Chưa có tin nhắn nào với {thread.ownerName}
                        </p>
                        <p className="text-xs mt-1">
                            Hãy gửi lời chào hoặc chọn mẫu phản hồi nhanh bên dưới để bắt đầu hỗ trợ.
                        </p>
                    </div>
                ) : (
                    messages.map((msg) => {
                        const isAdmin = msg.sender === 'admin';
                        const attachment = msg.attachment;

                        return (
                            <div
                                key={msg.id}
                                className={`flex items-start gap-3 ${
                                    isAdmin ? 'justify-end' : 'justify-start'
                                }`}
                            >
                                {/* Avatar bên trái (Chủ sân) */}
                                {!isAdmin && (
                                    <div className="w-8 h-8 rounded-full bg-[#E8F5E9] text-[#146C43] font-bold text-xs flex items-center justify-center shrink-0 mt-1">
                                        {thread.initials}
                                    </div>
                                )}

                                {/* Khối nội dung tin nhắn */}
                                <div
                                    className={`max-w-[82%] sm:max-w-[70%] space-y-2 ${
                                        isAdmin ? 'items-end flex flex-col' : ''
                                    }`}
                                >
                                    {/* Dòng tên người gửi + giờ */}
                                    <div
                                        className={`flex items-center gap-2 text-[11px] ${
                                            isAdmin ? 'justify-end' : ''
                                        }`}
                                    >
                                        {isAdmin ? (
                                            <>
                                                <span className="text-gray-400">{msg.time}</span>
                                                <span className="font-bold text-[#146C43]">
                                                    {msg.senderName || 'Ban Quản Trị SportSlot'}
                                                </span>
                                            </>
                                        ) : (
                                            <>
                                                <span className="font-bold text-gray-800">
                                                    {msg.senderName || thread.ownerName}
                                                </span>
                                                <span className="text-gray-400">{msg.time}</span>
                                            </>
                                        )}
                                    </div>

                                    {/* Bong bóng văn bản */}
                                    {msg.text && (
                                        <div
                                            className={`rounded-2xl px-4 py-3 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${
                                                isAdmin
                                                    ? 'bg-[#146C43] text-white rounded-tr-sm'
                                                    : 'bg-white text-gray-800 border border-gray-100 rounded-tl-sm'
                                            }`}
                                        >
                                            {msg.text}
                                        </div>
                                    )}

                                    {/* Đính kèm File / Hình ảnh */}
                                    {attachment && isImageAttachment(attachment) && isHttpUrl(attachment) && (
                                        <div className="relative h-40 w-64 rounded-2xl overflow-hidden border border-gray-200/80">
                                            <img
                                                src={attachment}
                                                alt="Hình ảnh đính kèm"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                    )}

                                    {attachment && (!isImageAttachment(attachment) || !isHttpUrl(attachment)) && (
                                        <div className="bg-white border border-gray-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-4 shadow-2xs w-full sm:w-96">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div
                                                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                                                        isPdfAttachment(attachment)
                                                            ? 'bg-red-50 text-red-600'
                                                            : 'bg-emerald-50 text-[#146C43]'
                                                    }`}
                                                >
                                                    <FileText className="w-5 h-5" />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-gray-900 truncate">
                                                        {attachment}
                                                    </p>
                                                    <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                                                        <span>Tệp đính kèm</span>
                                                        <span>•</span>
                                                        <span className="text-[#146C43] font-semibold flex items-center gap-0.5">
                                                            <ShieldCheck className="w-3 h-3" />
                                                            An toàn
                                                        </span>
                                                    </p>
                                                </div>
                                            </div>

                                            {isHttpUrl(attachment) ? (
                                                <a
                                                    href={attachment}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    title="Mở tài liệu"
                                                    className="p-2 bg-[#F4F7FB] hover:bg-gray-200/70 text-gray-700 rounded-xl transition shrink-0"
                                                >
                                                    <Download className="w-4 h-4" />
                                                </a>
                                            ) : (
                                                <span className="text-[10px] font-semibold text-gray-400 shrink-0">
                                                    Đã lưu
                                                </span>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Avatar bên phải (Admin Root) */}
                                {isAdmin && (
                                    <div className="w-8 h-8 rounded-full bg-[#146C43] text-white flex items-center justify-center shrink-0 mt-1 shadow-2xs">
                                        <CheckCircle2 className="w-4 h-4" />
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* 3. Thanh Trả Lời Nhanh B2B */}
            <div className="px-5 pt-2.5 pb-1.5 bg-white border-t border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                {B2B_QUICK_REPLIES.map((text, idx) => (
                    <button
                        key={idx}
                        type="button"
                        disabled={sending}
                        onClick={() => handleQuickReply(text)}
                        className="bg-[#F4F7FB] hover:bg-[#E8F5E9] hover:text-[#146C43] text-gray-600 border border-gray-200/70 text-[11px] font-medium px-3 py-1.5 rounded-full whitespace-nowrap transition shrink-0 disabled:opacity-50"
                    >
                        {text}
                    </button>
                ))}
            </div>

            {/* Thanh nhập đính kèm (tùy chọn) */}
            {showAttachmentBar && (
                <div className="px-4 pt-2 bg-white flex items-center gap-2">
                    <input
                        type="text"
                        value={attachmentInput}
                        onChange={(e) => setAttachmentInput(e.target.value)}
                        placeholder="Nhập tên tệp hoặc đường dẫn (VD: bien_ban_tham_dinh.pdf hoặc https://...)"
                        className="flex-1 bg-[#F4F7FB] border border-gray-200/80 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#146C43]"
                    />
                    <button
                        type="button"
                        onClick={() => {
                            setAttachmentInput('');
                            setShowAttachmentBar(false);
                        }}
                        className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
                        title="Đóng đính kèm"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* 4. Ô Soạn Tin Nhắn Dưới Cùng */}
            <form
                onSubmit={handleSubmit}
                className="p-4 bg-white flex items-center gap-2.5 shrink-0"
            >
                <button
                    type="button"
                    onClick={() => setShowAttachmentBar((v) => !v)}
                    title="Đính kèm tài liệu / biên bản"
                    className={`p-2.5 rounded-xl transition ${
                        showAttachmentBar
                            ? 'text-[#146C43] bg-[#E8F5E9]'
                            : 'text-gray-400 hover:text-[#146C43] hover:bg-gray-100'
                    }`}
                >
                    <Paperclip className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() => setShowAttachmentBar((v) => !v)}
                    title="Gửi hình ảnh"
                    className="p-2.5 text-gray-400 hover:text-[#146C43] hover:bg-gray-100 rounded-xl transition"
                >
                    <ImageIcon className="w-5 h-5" />
                </button>

                <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Nhập phản hồi hỗ trợ kỹ thuật hoặc thông báo duyệt sân cho Chủ sân..."
                    className="flex-1 bg-[#F4F7FB] border border-gray-200/80 rounded-xl px-4 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                />

                <button
                    type="submit"
                    disabled={sending || (!inputText.trim() && !attachmentInput.trim())}
                    className="bg-[#146C43] hover:bg-[#0f5333] disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-bold transition shadow-xs shrink-0"
                >
                    <span>{sending ? 'Đang gửi...' : 'Gửi phản hồi'}</span>
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
};

export default AdminChatWindowAdmin;
