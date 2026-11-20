import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Headset, Search, SendHorizontal, Phone, CirclePlus, MessagesSquare, Zap } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import PhoneRevealStaff from '../components/PhoneRevealStaff';
import BookingStatusBadgeStaff from '../components/BookingStatusBadgeStaff';
import { BTN, CARD, INPUT } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import {
    formatShortDate,
    formatSlotRange,
    formatTime,
    formatTimeAgo,
    getBookingStart,
    getInitials,
    maskPhone,
    matchesKeyword,
} from '../services/scheduleServiceStaff';
import { QUICK_REPLIES, SUPPORT_TOPICS } from '../services/supportServiceStaff';

const TABS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'unread', label: 'Chưa đọc' },
    { key: 'request', label: 'Đổi giờ / Hoàn tiền' },
];

const lastMessageOf = (conversation) => conversation.messages[conversation.messages.length - 1];

const matchTab = (conversation, tab) => {
    if (tab === 'unread') return conversation.unread > 0;
    if (tab === 'request') return conversation.topic === 'doi_gio' || conversation.topic === 'hoan_tien';
    return true;
};

const SupportPageStaff = () => {
    const navigate = useNavigate();
    const { courts, bookings, conversations, sendMessage, readConversation } = useStaffData();
    const now = useNow(30000);
    const [selectedId, setSelectedId] = useState(null);
    const [tab, setTab] = useState('all');
    const [query, setQuery] = useState('');
    const [draft, setDraft] = useState('');
    const messagesRef = useRef(null);

    const selected = conversations.find((c) => c.id === selectedId) ?? null;
    const messageCount = selected ? selected.messages.length : 0;
    const courtName = (id) => courts.find((c) => c.id === id)?.name ?? id;

    // Tự cuộn xuống tin nhắn mới nhất
    useEffect(() => {
        const el = messagesRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [selectedId, messageCount]);

    const list = conversations
        .filter((c) => matchTab(c, tab))
        .filter((c) => !query.trim() || matchesKeyword([c.customer, c.phone, lastMessageOf(c).text], query))
        .sort((a, b) => lastMessageOf(b).at - lastMessageOf(a).at);
    const unreadTotal = conversations.filter((c) => c.unread > 0).length;

    const customerBookings = selected
        ? bookings.filter((b) => b.phone === selected.phone).sort((a, b) => getBookingStart(b) - getBookingStart(a))
        : [];

    const openConversation = (id) => {
        setSelectedId(id);
        readConversation(id);
        setDraft('');
    };

    const handleSend = (e) => {
        e.preventDefault();
        const text = draft.trim();
        if (!text || !selected) return;
        sendMessage(selected.id, text);
        setDraft('');
    };

    const createBookingFor = (conversation) =>
        navigate(STAFF_PATHS.createBooking, { state: { phone: conversation.phone, customer: conversation.customer } });

    return (
        <div className="space-y-4">
            <PageHeaderStaff icon={Headset} title="Hỗ trợ khách hàng" description="Trả lời tin nhắn từ App, Website và Hotline trong cùng một nơi.">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-[#E8F3EC] text-[#146C43]">
                    {unreadTotal} cuộc trò chuyện chờ phản hồi
                </span>
            </PageHeaderStaff>

            <div
                className={`${CARD} grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[300px_minmax(0,1fr)_300px] h-[calc(100vh-16rem)] min-h-[520px] overflow-hidden`}
            >
                {/* Danh sách hội thoại */}
                <div className="border-r border-gray-100 flex flex-col min-h-0">
                    <div className="p-3 space-y-2 border-b border-gray-100">
                        <div className="relative">
                            <Search className="w-4 h-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2" />
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Tìm tên, số điện thoại..."
                                className={`${INPUT} pl-9`}
                            />
                        </div>
                        <div className="flex gap-1">
                            {TABS.map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setTab(t.key)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${tab === t.key ? 'bg-[#146C43] text-white' : 'text-gray-600 hover:bg-gray-100'
                                        }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    <ul className="flex-1 overflow-y-auto">
                        {list.map((c) => {
                            const last = lastMessageOf(c);
                            const topic = SUPPORT_TOPICS[c.topic];
                            const active = c.id === selectedId;
                            return (
                                <li key={c.id}>
                                    <button
                                        type="button"
                                        onClick={() => openConversation(c.id)}
                                        className={`w-full text-left px-3 py-3 flex gap-3 border-l-2 transition ${active ? 'bg-[#F3FAF6] border-[#146C43]' : 'border-transparent hover:bg-gray-50'
                                            }`}
                                    >
                                        <div className="w-10 h-10 rounded-full bg-[#E8F3EC] text-[#146C43] text-sm font-semibold flex items-center justify-center shrink-0">
                                            {getInitials(c.customer)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className={`text-sm truncate ${c.unread > 0 ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}`}>
                                                    {c.customer}
                                                </p>
                                                <span className="text-[11px] text-gray-400 shrink-0">{formatTimeAgo(last.at, now)}</span>
                                            </div>
                                            <p className={`text-xs truncate mt-0.5 ${c.unread > 0 ? 'text-gray-800' : 'text-gray-500'}`}>
                                                {last.from === 'staff' ? 'Bạn: ' : ''}
                                                {last.text}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-1.5">
                                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${topic.badge}`}>{topic.label}</span>
                                                <span className="text-[10px] text-gray-400">{c.channel}</span>
                                                {c.unread > 0 && (
                                                    <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-[#146C43] text-white text-[10px] font-bold flex items-center justify-center">
                                                        {c.unread}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                        {list.length === 0 && <li className="px-4 py-10 text-center text-xs text-gray-500">Không có cuộc trò chuyện nào.</li>}
                    </ul>
                </div>

                {/* Khung chat */}
                <div className="flex flex-col min-h-0 min-w-0">
                    {selected ? (
                        <>
                            <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-full bg-[#146C43] text-white text-sm font-semibold flex items-center justify-center shrink-0">
                                        {getInitials(selected.customer)}
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-semibold text-gray-900 truncate">{selected.customer}</p>
                                            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${SUPPORT_TOPICS[selected.topic].badge}`}>
                                                {SUPPORT_TOPICS[selected.topic].label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500">
                                            {selected.channel} · {maskPhone(selected.phone)}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex gap-2 2xl:hidden">
                                    <a href={`tel:${selected.phone}`} className={`${BTN.secondary} px-3`} title="Gọi cho khách">
                                        <Phone className="w-4 h-4" />
                                    </a>
                                    <button type="button" className={BTN.primary} onClick={() => createBookingFor(selected)}>
                                        <CirclePlus className="w-4 h-4" /> Tạo đơn
                                    </button>
                                </div>
                            </div>

                            <div ref={messagesRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#FAFBFC]">
                                {selected.messages.map((m) => (
                                    <div key={m.id} className={`flex ${m.from === 'staff' ? 'justify-end' : 'justify-start'}`}>
                                        <div
                                            className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.from === 'staff'
                                                ? 'bg-[#146C43] text-white rounded-br-md'
                                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-md'
                                                }`}
                                        >
                                            <p className="whitespace-pre-line">{m.text}</p>
                                            <p className={`text-[10px] mt-1 ${m.from === 'staff' ? 'text-white/70 text-right' : 'text-gray-400'}`}>
                                                {formatTime(m.at)}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="px-3 pt-2.5 flex items-center gap-2 overflow-x-auto">
                                <span className="flex items-center gap-1 text-[11px] font-semibold text-gray-500 shrink-0">
                                    <Zap className="w-3.5 h-3.5 text-amber-500" /> Trả lời nhanh
                                </span>
                                {QUICK_REPLIES.map((text) => (
                                    <button
                                        key={text}
                                        type="button"
                                        onClick={() => setDraft(text)}
                                        title={text}
                                        className="shrink-0 max-w-56 truncate px-2.5 py-1 rounded-full border border-gray-200 text-[11px] text-gray-700 hover:border-[#146C43]/50 hover:text-[#146C43] transition"
                                    >
                                        {text}
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={handleSend} className="p-3 flex items-end gap-2">
                                <textarea
                                    rows={2}
                                    value={draft}
                                    onChange={(e) => setDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) handleSend(e);
                                    }}
                                    placeholder="Nhập tin nhắn... (Enter để gửi, Shift + Enter để xuống dòng)"
                                    className={`${INPUT} resize-none`}
                                />
                                <button type="submit" disabled={!draft.trim()} className={`${BTN.primary} h-11 w-11 px-0 shrink-0`} aria-label="Gửi">
                                    <SendHorizontal className="w-4 h-4" />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-center px-6">
                            <div className="w-16 h-16 rounded-2xl bg-[#E8F3EC] text-[#146C43] flex items-center justify-center">
                                <MessagesSquare className="w-8 h-8" />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-gray-900">Chọn một cuộc trò chuyện</p>
                            <p className="mt-1 text-xs text-gray-500">Đang có {unreadTotal} khách chờ phản hồi, ưu tiên các yêu cầu đổi giờ.</p>
                        </div>
                    )}
                </div>

                {/* Hồ sơ khách hàng */}
                <div className="hidden 2xl:flex flex-col border-l border-gray-100 min-h-0 overflow-y-auto">
                    {selected ? (
                        <div className="p-4 space-y-4">
                            <div className="text-center">
                                <div className="w-14 h-14 mx-auto rounded-full bg-[#146C43] text-white text-lg font-semibold flex items-center justify-center">
                                    {getInitials(selected.customer)}
                                </div>
                                <p className="mt-2 text-sm font-semibold text-gray-900">{selected.customer}</p>
                                <PhoneRevealStaff phone={selected.phone} className="text-xs text-gray-600" />
                                <p className="text-[11px] text-gray-400 mt-1">Liên hệ qua {selected.channel}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <a href={`tel:${selected.phone}`} className={`${BTN.secondary} px-2`}>
                                    <Phone className="w-4 h-4" /> Gọi
                                </a>
                                <button type="button" className={`${BTN.primary} px-2`} onClick={() => createBookingFor(selected)}>
                                    <CirclePlus className="w-4 h-4" /> Tạo đơn
                                </button>
                            </div>
                            <div>
                                <p className="text-xs font-semibold text-gray-700 mb-2">Lịch đặt của khách ({customerBookings.length})</p>
                                {customerBookings.length === 0 ? (
                                    <p className="text-xs text-gray-500 rounded-xl border border-dashed border-gray-200 p-3">Khách chưa có đơn đặt sân nào.</p>
                                ) : (
                                    <ul className="space-y-2">
                                        {customerBookings.slice(0, 5).map((b) => (
                                            <li key={b.id}>
                                                <button
                                                    type="button"
                                                    onClick={() => navigate(STAFF_PATHS.checkin, { state: { bookingId: b.id } })}
                                                    className="w-full text-left rounded-xl border border-gray-100 p-3 hover:border-[#146C43]/40 transition"
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-semibold text-gray-900">{b.code}</span>
                                                        <BookingStatusBadgeStaff status={b.status} />
                                                    </div>
                                                    <p className="text-xs text-gray-600 mt-1">{courtName(b.courtId)}</p>
                                                    <p className="text-[11px] text-gray-500">
                                                        {formatSlotRange(b.slotIndexes)} · {formatShortDate(b.dateKey)}
                                                    </p>
                                                </button>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="flex-1 flex items-center justify-center p-6 text-center text-xs text-gray-400">
                            Thông tin khách hàng sẽ hiện ở đây.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SupportPageStaff;
