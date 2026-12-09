import { useState } from 'react';
import { Search, ShieldCheck } from 'lucide-react';

const DEFAULT_AVATAR =
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80';

const ChatSidebarCustomer = ({
    conversations = [],
    selectedId,
    loading = false,
    onSelectConversation,
}) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all'); // 'all' | 'owner' | 'player'

    // Lọc hội thoại theo từ khóa & phân loại (an toàn khi trường từ BE có thể null)
    const filteredList = conversations.filter((conv) => {
        const keyword = searchTerm.toLowerCase();
        const matchSearch =
            (conv.name || '').toLowerCase().includes(keyword) ||
            (conv.lastMessage || '').toLowerCase().includes(keyword);
        const matchType = filterType === 'all' || conv.role === filterType;
        return matchSearch && matchType;
    });

    return (
        <div className="w-full md:w-80 lg:w-88 bg-white border-r border-gray-100 flex flex-col h-full shrink-0">
            {/* Header & Ô tìm kiếm */}
            <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-extrabold text-gray-900 tracking-tight">
                        Tin nhắn
                    </h2>
                    <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-bold px-2.5 py-0.5 rounded-full">
                        {conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0)} mới
                    </span>
                </div>

                {/* Thanh tìm kiếm */}
                <div className="relative mb-3.5">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Tìm chủ sân, bạn giao lưu..."
                        className="w-full bg-[#F8FAFC] border border-gray-200/80 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                </div>

                {/* Tabs lọc nhanh */}
                <div className="flex items-center gap-1.5">
                    {[
                        { key: 'all', label: 'Tất cả' },
                        { key: 'owner', label: 'Chủ sân' },
                        { key: 'player', label: 'Bạn giao lưu' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => setFilterType(tab.key)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${filterType === tab.key
                                ? 'bg-[#146C43] text-white'
                                : 'bg-[#F8FAFC] text-gray-600 hover:bg-gray-100'
                                }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Danh sách hội thoại */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1">
                {filteredList.map((conv) => {
                    const isSelected = conv.id === selectedId;
                    return (
                        <div
                            key={conv.id}
                            onClick={() => onSelectConversation(conv)}
                            className={`flex items-center gap-3 p-3 rounded-2xl cursor-pointer transition-all ${isSelected
                                ? 'bg-[#E8F5E9]/80 border border-[#146C43]/20'
                                : 'hover:bg-gray-50 border border-transparent'
                                }`}
                        >
                            {/* Avatar + Chấm trạng thái Online */}
                            <div className="relative shrink-0">
                                <img
                                    src={conv.avatar || DEFAULT_AVATAR}
                                    alt={conv.name || 'Người dùng'}
                                    className="w-12 h-12 rounded-full object-cover border border-gray-200"
                                />
                                {conv.isOnline && (
                                    <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></span>
                                )}
                            </div>

                            {/* Nội dung tóm tắt */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-1 mb-0.5">
                                    <div className="flex items-center gap-1 min-w-0">
                                        <h3 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                            {conv.name}
                                        </h3>
                                        {conv.role === 'owner' && (
                                            <ShieldCheck
                                                title="Chủ sân xác thực"
                                                className="w-3.5 h-3.5 text-[#146C43] shrink-0"
                                            />
                                        )}
                                    </div>
                                    <span className="text-[10px] text-gray-400 shrink-0">
                                        {conv.lastTime}
                                    </span>
                                </div>

                                {/* Tag phụ (VD: Quản lý sân / Trình độ) */}
                                <p className="text-[10px] font-semibold text-[#146C43] mb-0.5 truncate">
                                    {conv.subtitle}
                                </p>

                                {/* Tin nhắn cuối & Badge chưa đọc */}
                                <div className="flex items-center justify-between gap-2">
                                    <p
                                        className={`text-xs truncate ${conv.unreadCount > 0
                                            ? 'font-bold text-gray-900'
                                            : 'text-gray-500'
                                            }`}
                                    >
                                        {conv.lastMessage}
                                    </p>
                                    {conv.unreadCount > 0 && (
                                        <span className="w-5 h-5 bg-[#146C43] text-white text-[10px] font-bold rounded-full flex items-center justify-center shrink-0">
                                            {conv.unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}

                {loading && (
                    <p className="text-center text-xs text-gray-400 py-8">
                        Đang tải cuộc trò chuyện...
                    </p>
                )}

                {!loading && filteredList.length === 0 && (
                    <p className="text-center text-xs text-gray-400 py-8">
                        {conversations.length === 0
                            ? 'Chưa có cuộc trò chuyện nào.'
                            : 'Không tìm thấy cuộc trò chuyện nào.'}
                    </p>
                )}
            </div>
        </div>
    );
};

export default ChatSidebarCustomer;
