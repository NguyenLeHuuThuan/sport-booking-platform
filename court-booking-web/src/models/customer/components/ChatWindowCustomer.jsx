import React, { useState, useRef, useEffect } from 'react';
import {
    Phone,
    Info,
    Send,
    Image as ImageIcon,
    CalendarPlus,
    Smile,
    CheckCheck,
} from 'lucide-react';

const QUICK_REPLIES = [
    'Sân còn trống khung 19h - 21h tối nay không ạ?',
    'Bên mình đánh 4 người, trình độ trung bình khá nhé!',
    'Cho mình xin vị trí Google Maps của sân với ạ.',
    'Ok chốt kèo nhé bạn!',
];

const ChatWindowCustomer = ({
    conversation,
    onSendMessage,
    showInfoPanel,
    onToggleInfoPanel,
}) => {
    const [inputText, setInputText] = useState('');
    const messagesEndRef = useRef(null);

    // Tự động cuộn xuống cuối khi có tin nhắn mới
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [conversation?.messages]);

    if (!conversation) {
        return (
            <div className="flex-1 flex items-center justify-center bg-[#F8FAFC] text-sm text-gray-400">
                Chọn một cuộc trò chuyện để bắt đầu nhắn tin
            </div>
        );
    }

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;
        onSendMessage(conversation.id, inputText.trim());
        setInputText('');
    };

    return (
        <div className="flex-1 flex flex-col bg-[#F8FAFC] h-full min-w-0">
            {/* 1. Header Khung Chat */}
            <div className="h-18 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="relative shrink-0">
                        <img
                            src={conversation.avatar}
                            alt={conversation.name}
                            className="w-10 h-10 rounded-full object-cover"
                        />
                        {conversation.isOnline && (
                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                        )}
                    </div>
                    <div className="min-w-0">
                        <h3 className="text-sm font-bold text-gray-900 truncate">
                            {conversation.name}
                        </h3>
                        <p className="text-[11px] text-gray-500 flex items-center gap-1.5">
                            <span
                                className={`w-1.5 h-1.5 rounded-full ${conversation.isOnline ? 'bg-green-500' : 'bg-gray-400'
                                    }`}
                            ></span>
                            <span>
                                {conversation.isOnline ? 'Đang hoạt động' : 'Hoạt động 25 phút trước'}
                            </span>
                            <span>•</span>
                            <span className="text-[#146C43] font-medium truncate">
                                {conversation.subtitle}
                            </span>
                        </p>
                    </div>
                </div>

                {/* Các nút thao tác góc phải */}
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        onClick={() => alert(`Gọi điện tới: ${conversation.phone}`)}
                        title="Gọi điện thoại"
                        className="p-2.5 text-gray-600 hover:text-[#146C43] hover:bg-[#E8F5E9] rounded-xl transition"
                    >
                        <Phone className="w-4 h-4" />
                    </button>
                    <button
                        onClick={onToggleInfoPanel}
                        title="Thông tin kèo & Sân"
                        className={`p-2.5 rounded-xl transition ${showInfoPanel
                                ? 'bg-[#E8F5E9] text-[#146C43]'
                                : 'text-gray-600 hover:bg-gray-100'
                            }`}
                    >
                        <Info className="w-4 h-4" />
                    </button>
                </div>
            </div>

            {/* 2. Thanh ghim ngữ cảnh đặt sân / kèo cầu lông */}
            {conversation.pinnedContext && (
                <div className="bg-[#EEF6F1] border-b border-[#146C43]/15 px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 shrink-0">
                    <div className="flex items-center gap-2.5 text-xs">
                        <span className="bg-[#146C43] text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                            {conversation.pinnedContext.tag}
                        </span>
                        <span className="font-bold text-gray-800">
                            {conversation.pinnedContext.title}
                        </span>
                        <span className="text-gray-500 hidden sm:inline">
                            • {conversation.pinnedContext.time}
                        </span>
                    </div>
                    <span className="text-xs font-extrabold text-[#146C43]">
                        {conversation.pinnedContext.price}
                    </span>
                </div>
            )}

            {/* 3. Danh sách tin nhắn */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div className="text-center">
                    <span className="bg-gray-200/70 text-gray-500 text-[10px] font-semibold px-3 py-1 rounded-full">
                        Hôm nay
                    </span>
                </div>

                {conversation.messages.map((msg) => {
                    const isMe = msg.sender === 'me';
                    return (
                        <div
                            key={msg.id}
                            className={`flex items-end gap-2.5 ${isMe ? 'justify-end' : 'justify-start'
                                }`}
                        >
                            {!isMe && (
                                <img
                                    src={conversation.avatar}
                                    alt="Avatar"
                                    className="w-7 h-7 rounded-full object-cover shrink-0 mb-1"
                                />
                            )}

                            <div
                                className={`max-w-[75%] sm:max-w-[65%] rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] leading-relaxed shadow-2xs ${isMe
                                        ? 'bg-[#146C43] text-white rounded-br-sm'
                                        : 'bg-white text-gray-800 border border-gray-100 rounded-bl-sm'
                                    }`}
                            >
                                <p>{msg.text}</p>
                                <div
                                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${isMe ? 'text-green-200' : 'text-gray-400'
                                        }`}
                                >
                                    <span>{msg.time}</span>
                                    {isMe && <CheckCheck className="w-3 h-3" />}
                                </div>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* 4. Gợi ý tin nhắn nhanh (Quick Replies) */}
            <div className="px-4 pt-2 pb-1.5 bg-white border-t border-gray-100 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                {QUICK_REPLIES.map((text, idx) => (
                    <button
                        key={idx}
                        type="button"
                        onClick={() => onSendMessage(conversation.id, text)}
                        className="bg-[#F8FAFC] hover:bg-[#E8F5E9] hover:text-[#146C43] text-gray-600 border border-gray-200/80 text-[11px] font-medium px-3 py-1.5 rounded-full whitespace-nowrap transition shrink-0"
                    >
                        {text}
                    </button>
                ))}
            </div>

            {/* 5. Thanh nhập tin nhắn dưới cùng */}
            <form
                onSubmit={handleSubmit}
                className="p-3.5 bg-white flex items-center gap-2.5 shrink-0"
            >
                <button
                    type="button"
                    title="Gửi hình ảnh"
                    className="p-2 text-gray-400 hover:text-[#146C43] hover:bg-gray-100 rounded-xl transition"
                >
                    <ImageIcon className="w-5 h-5" />
                </button>

                <button
                    type="button"
                    onClick={() =>
                        onSendMessage(
                            conversation.id,
                            '🏸 Mình gửi lời mời ghép sân cầu lông vào tối mai lúc 19:00 nhé!'
                        )
                    }
                    title="Gửi thẻ mời đánh cầu"
                    className="p-2 text-gray-400 hover:text-[#146C43] hover:bg-gray-100 rounded-xl transition"
                >
                    <CalendarPlus className="w-5 h-5" />
                </button>

                <div className="flex-1 relative">
                    <input
                        type="text"
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        placeholder="Nhập tin nhắn trao đổi lịch sân..."
                        className="w-full bg-[#F8FAFC] border border-gray-200/80 rounded-xl pl-4 pr-10 py-2.5 text-xs sm:text-sm focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                    <Smile className="w-4 h-4 text-gray-400 absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer hover:text-gray-600" />
                </div>

                <button
                    type="submit"
                    className="bg-[#146C43] hover:bg-[#0f5333] text-white p-2.5 px-4 rounded-xl flex items-center gap-1.5 text-xs font-semibold transition shadow-xs shrink-0"
                >
                    <span className="hidden sm:inline">Gửi</span>
                    <Send className="w-4 h-4" />
                </button>
            </form>
        </div>
    );
};

export default ChatWindowCustomer;