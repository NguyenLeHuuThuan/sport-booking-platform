import { useState } from 'react';
import {
    Building2,
    Search,
    ShieldCheck,
    Clock,
    CheckCircle2,
    PlusSquare,
    Percent,
    Loader2,
} from 'lucide-react';

const AdminChatSidebarAdmin = ({
    threads,
    selectedId,
    loading = false,
    onSelectThread,
}) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('all');

    const urgentCount = threads.filter((t) => t.filterGroup === 'urgent').length;
    const pendingCount = threads.filter((t) => t.filterGroup === 'pending').length;

    const filterTabs = [
        { key: 'all', label: 'Tất cả', count: threads.length },
        { key: 'urgent', label: 'Hỗ trợ khẩn', count: urgentCount, isUrgent: true },
        { key: 'pending', label: 'Chờ duyệt', count: pendingCount },
    ];

    const filteredThreads = threads.filter((item) => {
        const keyword = searchQuery.toLowerCase();
        const matchSearch =
            (item.facilityName || '').toLowerCase().includes(keyword) ||
            (item.ownerName || '').toLowerCase().includes(keyword) ||
            (item.ownerCode || '').toLowerCase().includes(keyword);

        const matchFilter =
            activeFilter === 'all' || item.filterGroup === activeFilter;

        return matchSearch && matchFilter;
    });

    // Render icon nhỏ cho từng loại tag trạng thái
    const renderTagIcon = (tagType) => {
        switch (tagType) {
            case 'pending':
                return <Clock className="w-3 h-3" />;
            case 'approved':
                return <CheckCircle2 className="w-3 h-3 text-[#146C43]" />;
            case 'slot':
                return <PlusSquare className="w-3 h-3 text-gray-500" />;
            case 'fee':
                return <Percent className="w-3 h-3 text-gray-500" />;
            default:
                return null;
        }
    };

    return (
        <div className="w-full md:w-88 lg:w-96 bg-white border-r border-gray-100 flex flex-col h-full shrink-0">
            {/* 1. Header Kênh Hỗ Trợ Chủ Sân */}
            <div className="p-5 border-b border-gray-100">
                <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2">
                        <Building2 className="w-5 h-5 text-[#146C43]" />
                        <h2 className="text-base sm:text-lg font-extrabold text-gray-900 tracking-tight">
                            Kênh Hỗ Trợ Chủ Sân
                        </h2>
                    </div>
                    <span className="bg-[#E8F5E9] text-[#146C43] text-[10px] font-extrabold px-2.5 py-1 rounded-full">
                        B2B Priority
                    </span>
                </div>

                {/* Ô tìm kiếm */}
                <div className="relative mb-3.5">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Tìm theo tên sân, Tên chủ, #OWN ID..."
                        className="w-full bg-[#F4F7FB] border border-gray-200/70 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-[#146C43] focus:bg-white transition"
                    />
                </div>

                {/* Tabs lọc */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {filterTabs.map((tab) => {
                        const isActive = activeFilter === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveFilter(tab.key)}
                                className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition shrink-0 ${isActive
                                        ? 'bg-[#146C43] text-white'
                                        : 'bg-[#F4F7FB] text-gray-600 hover:bg-gray-200/70'
                                    }`}
                            >
                                {tab.isUrgent && !isActive && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                )}
                                <span>
                                    {tab.label}
                                    {tab.count !== undefined ? ` (${tab.count})` : ''}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* 2. Danh sách các chủ sân */}
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {loading && threads.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-gray-400 gap-2">
                        <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
                        <span className="text-xs">Đang tải danh sách chủ sân...</span>
                    </div>
                ) : filteredThreads.length === 0 ? (
                    <div className="text-center py-12 px-4 text-xs text-gray-400">
                        Không tìm thấy hội thoại phù hợp.
                    </div>
                ) : (
                    filteredThreads.map((item) => {
                    const isSelected = item.id === selectedId;
                    return (
                        <div
                            key={item.id}
                            onClick={() => onSelectThread(item)}
                            className={`p-3.5 rounded-2xl cursor-pointer transition-all border ${isSelected
                                    ? 'bg-[#ECF7F1] border-[#146C43]/30 shadow-2xs'
                                    : 'bg-white hover:bg-gray-50/90 border-transparent'
                                }`}
                        >
                            {/* Hàng trên: Avatar chữ cái + Tên cụm sân + Thời gian */}
                            <div className="flex items-start gap-3 mb-2">
                                <div className="relative shrink-0">
                                    <div
                                        className={`w-11 h-11 rounded-2xl flex items-center justify-center font-extrabold text-sm ${isSelected
                                                ? 'bg-[#95D5B2] text-[#081C15]'
                                                : 'bg-[#E2E8F0] text-gray-700'
                                            }`}
                                    >
                                        {item.initials}
                                    </div>
                                    {item.isOnline && (
                                        <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></span>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-1">
                                        <div className="flex items-center gap-1 min-w-0">
                                            <h3 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                                {item.facilityName}
                                            </h3>
                                            {item.verified && (
                                                <ShieldCheck className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                            )}
                                        </div>
                                        <span
                                            className={`text-[10px] font-semibold shrink-0 ${isSelected ? 'text-[#146C43]' : 'text-gray-400'
                                                }`}
                                        >
                                            {item.lastTime}
                                        </span>
                                    </div>

                                    <p className="text-[11px] text-gray-500 truncate mt-0.5">
                                        Chủ sân: <strong className="text-gray-700">{item.ownerName}</strong> ({item.ownerCode})
                                    </p>
                                </div>
                            </div>

                            {/* Trích đoạn tin nhắn cuối */}
                            <p
                                className={`text-xs line-clamp-2 leading-relaxed mb-2.5 ${item.unreadCount > 0
                                        ? 'font-semibold text-gray-800'
                                        : 'text-gray-500'
                                    }`}
                            >
                                “{item.lastMessage}”
                            </p>

                            {/* Footer thẻ: Badge phân loại yêu cầu + Số tin chưa đọc */}
                            <div className="flex items-center justify-between gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-1 rounded-lg ${item.tagType === 'pending'
                                            ? 'bg-[#146C43] text-white'
                                            : 'bg-[#F1F5F9] text-gray-600'
                                        }`}
                                >
                                    {renderTagIcon(item.tagType)}
                                    <span>{item.tagLabel}</span>
                                </span>

                                {item.secondaryTag && (
                                    <span className="text-[10px] font-semibold text-gray-400">
                                        {item.secondaryTag}
                                    </span>
                                )}

                                {item.unreadCount > 0 && (
                                    <span className="w-5 h-5 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                                        {item.unreadCount}
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })
                )}
            </div>
        </div>
    );
};

export default AdminChatSidebarAdmin;