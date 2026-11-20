import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, Search, SendHorizontal, Headset, CircleCheck, ShieldCheck, MessagesSquare, Lightbulb } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import ModalOwner from '../components/ModalOwner';
import { BTN, CARD, INPUT, LABEL, segmentClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { ADMIN_AGENT, TICKET_CATEGORIES, TICKET_PRIORITY, TICKET_STATUS } from '../services/engagementServiceOwner';
import { formatDateTime, formatTime, formatTimeAgo, getInitials, matchesKeyword } from '../services/formatServiceOwner';

const lastMessageOf = (ticket) => ticket.messages[ticket.messages.length - 1];

const NewTicketModal = ({ onClose, onSubmit }) => {
    const [form, setForm] = useState({ topic: '', category: 'khac', priority: 'trung_binh', text: '' });
    const [error, setError] = useState('');
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    const submit = () => {
        let message = '';
        if (form.topic.trim().length < 5) message = 'Chủ đề cần ít nhất 5 ký tự.';
        else if (form.text.trim().length < 10) message = 'Mô tả chi tiết hơn để Admin hỗ trợ nhanh (ít nhất 10 ký tự).';
        setError(message);
        if (message) return;
        onSubmit({ ...form, topic: form.topic.trim(), text: form.text.trim() });
    };

    return (
        <ModalOwner
            title="Tạo yêu cầu hỗ trợ"
            subtitle="Admin SportSlot sẽ phản hồi trong vòng 2 giờ làm việc"
            onClose={onClose}
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        Gửi yêu cầu
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div>
                    <label htmlFor="ticket-topic" className={LABEL}>
                        Chủ đề
                    </label>
                    <input id="ticket-topic" value={form.topic} onChange={(e) => update('topic', e.target.value)} placeholder="VD: Đối soát doanh thu tuần này" className={INPUT} />
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                        <label htmlFor="ticket-category" className={LABEL}>
                            Phân loại
                        </label>
                        <select id="ticket-category" value={form.category} onChange={(e) => update('category', e.target.value)} className={INPUT}>
                            {Object.entries(TICKET_CATEGORIES).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <p className={LABEL}>Mức độ</p>
                        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F1F4F8] p-1">
                            {Object.entries(TICKET_PRIORITY).map(([key, p]) => (
                                <button key={key} type="button" onClick={() => update('priority', key)} className={segmentClass(form.priority === key)}>
                                    {p.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
                <div>
                    <label htmlFor="ticket-text" className={LABEL}>
                        Nội dung
                    </label>
                    <textarea
                        id="ticket-text"
                        rows={4}
                        value={form.text}
                        onChange={(e) => update('text', e.target.value)}
                        placeholder="Mô tả vấn đề, kèm mã đơn / mã sân nếu có..."
                        className={`${INPUT} resize-none`}
                    />
                </div>
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
            </div>
        </ModalOwner>
    );
};

const AdminChatPageOwner = () => {
    const location = useLocation();
    const { tickets, owner, sendTicketMessage, readTicket, resolveTicket, createTicket, pushToast } = useOwnerData();
    const now = useNowOwner(30000);
    const [selectedId, setSelectedId] = useState(() => location.state?.ticketId ?? null);
    const [query, setQuery] = useState('');
    const [draft, setDraft] = useState('');
    const [creating, setCreating] = useState(false);
    const messagesRef = useRef(null);

    const selected = tickets.find((t) => t.id === selectedId) ?? null;
    const messageCount = selected ? selected.messages.length : 0;
    const unreadTotal = tickets.reduce((s, t) => s + t.unread, 0);

    // Tự cuộn xuống tin nhắn mới nhất
    useEffect(() => {
        const el = messagesRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [selectedId, messageCount]);

    const list = tickets
        .filter((t) => matchesKeyword([t.id, t.topic, lastMessageOf(t).text], query))
        .sort((a, b) => lastMessageOf(b).at - lastMessageOf(a).at);

    const openTicket = (id) => {
        setSelectedId(id);
        readTicket(id);
        setDraft('');
    };

    const send = (e) => {
        e.preventDefault();
        const text = draft.trim();
        if (!text || !selected) return;
        sendTicketMessage(selected.id, text, true);
        setDraft('');
    };

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Trò chuyện với Admin" description="Gửi báo cáo, đối soát doanh thu và nhận hỗ trợ vận hành từ đội ngũ SportSlot.">
                {unreadTotal > 0 && <span className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600">{unreadTotal} tin chưa đọc</span>}
                <button type="button" className={BTN.primary} onClick={() => setCreating(true)}>
                    <Plus className="h-4 w-4" /> Tạo yêu cầu mới
                </button>
            </PageHeaderOwner>

            <div className={`${CARD} grid h-[calc(100vh-15rem)] min-h-[520px] grid-cols-1 overflow-hidden lg:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[300px_minmax(0,1fr)_300px]`}>
                {/* Danh sách yêu cầu */}
                <div className="flex min-h-0 flex-col border-r border-gray-100">
                    <div className="border-b border-gray-100 p-3">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
                            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm mã, chủ đề..." className={`${INPUT} pl-9`} />
                        </div>
                    </div>
                    <ul className="flex-1 overflow-y-auto">
                        {list.map((t) => {
                            const last = lastMessageOf(t);
                            const active = t.id === selectedId;
                            return (
                                <li key={t.id}>
                                    <button
                                        type="button"
                                        onClick={() => openTicket(t.id)}
                                        className={`w-full border-l-2 px-3 py-3 text-left transition ${active ? 'border-[#146C43] bg-[#F3FAF6]' : 'border-transparent hover:bg-gray-50'}`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] font-bold text-[#146C43]">{t.id}</span>
                                            <span className="text-[11px] text-gray-400">{formatTimeAgo(last.at, now)}</span>
                                        </div>
                                        <p className={`mt-0.5 truncate text-sm ${t.unread ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}`}>{t.topic}</p>
                                        <p className="truncate text-xs text-gray-500">
                                            {last.from === 'owner' ? 'Bạn: ' : 'Admin: '}
                                            {last.text}
                                        </p>
                                        <div className="mt-1.5 flex items-center gap-1.5">
                                            <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TICKET_STATUS[t.status].badge}`}>{TICKET_STATUS[t.status].label}</span>
                                            <span className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${TICKET_PRIORITY[t.priority].badge}`}>{TICKET_PRIORITY[t.priority].label}</span>
                                            {t.unread > 0 && (
                                                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1.5 text-[10px] font-bold text-white">{t.unread}</span>
                                            )}
                                        </div>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>

                {/* Khung chat */}
                <div className="flex min-h-0 min-w-0 flex-col">
                    {selected ? (
                        <>
                            <div className="flex items-center justify-between gap-3 border-b border-gray-100 px-4 py-3">
                                <div className="min-w-0">
                                    <p className="truncate text-sm font-semibold text-gray-900">{selected.topic}</p>
                                    <p className="text-xs text-gray-500">
                                        {selected.id} · {TICKET_CATEGORIES[selected.category]}
                                    </p>
                                </div>
                                {selected.status !== 'da_giai_quyet' ? (
                                    <button
                                        type="button"
                                        className={BTN.secondary}
                                        onClick={() => {
                                            resolveTicket(selected.id);
                                            pushToast(`Đã đóng yêu cầu ${selected.id}`);
                                        }}
                                    >
                                        <CircleCheck className="h-4 w-4" /> Đã giải quyết
                                    </button>
                                ) : (
                                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${TICKET_STATUS.da_giai_quyet.badge}`}>Đã giải quyết</span>
                                )}
                            </div>

                            <div ref={messagesRef} className="flex-1 space-y-3 overflow-y-auto bg-[#FAFBFC] px-4 py-4">
                                {selected.messages.map((m) =>
                                    m.from === 'admin' ? (
                                        <div key={m.id} className="flex items-end gap-2">
                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-semibold text-sky-700">
                                                {getInitials(ADMIN_AGENT.name)}
                                            </span>
                                            <div className="max-w-[75%] rounded-2xl rounded-bl-md border border-gray-100 bg-white px-3.5 py-2 text-sm leading-relaxed text-gray-800">
                                                <p className="text-[11px] font-semibold text-sky-700">{ADMIN_AGENT.name}</p>
                                                <p className="whitespace-pre-line">{m.text}</p>
                                                <p className="mt-1 text-[10px] text-gray-400">{formatTime(m.at)}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        <div key={m.id} className="flex justify-end">
                                            <div className="max-w-[75%] rounded-2xl rounded-br-md bg-[#146C43] px-3.5 py-2 text-sm leading-relaxed text-white">
                                                <p className="whitespace-pre-line">{m.text}</p>
                                                <p className="mt-1 text-right text-[10px] text-white/70">{formatTime(m.at)}</p>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>

                            <form onSubmit={send} className="flex items-end gap-2 border-t border-gray-100 p-3">
                                <textarea
                                    rows={2}
                                    value={draft}
                                    onChange={(e) => setDraft(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' && !e.shiftKey) send(e);
                                    }}
                                    placeholder={
                                        selected.status === 'da_giai_quyet'
                                            ? 'Nhắn tiếp để mở lại yêu cầu này...'
                                            : 'Nhập tin nhắn cho Admin... (Enter để gửi, Shift + Enter xuống dòng)'
                                    }
                                    className={`${INPUT} resize-none`}
                                />
                                <button type="submit" disabled={!draft.trim()} aria-label="Gửi" className={`${BTN.primary} h-11 w-11 shrink-0 px-0`}>
                                    <SendHorizontal className="h-4 w-4" />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F3EC] text-[#146C43]">
                                <MessagesSquare className="h-8 w-8" />
                            </div>
                            <p className="mt-4 text-sm font-semibold text-gray-900">Chọn một yêu cầu để xem trao đổi</p>
                            <p className="mt-1 text-xs text-gray-500">Hoặc tạo yêu cầu mới để liên hệ đội ngũ Admin SportSlot.</p>
                        </div>
                    )}
                </div>

                {/* Thông tin yêu cầu */}
                <div className="hidden min-h-0 flex-col overflow-y-auto border-l border-gray-100 2xl:flex">
                    {selected ? (
                        <div className="space-y-4 p-4">
                            <div className="rounded-xl bg-[#F7F9FB] p-3">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-100 text-sky-700">
                                        <Headset className="h-5 w-5" />
                                    </span>
                                    <div>
                                        <p className="text-sm font-semibold text-gray-900">{ADMIN_AGENT.name}</p>
                                        <p className="flex items-center gap-1 text-[11px] text-gray-500">
                                            <ShieldCheck className="h-3 w-3" /> {ADMIN_AGENT.role}
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <dl className="space-y-2.5 text-sm">
                                {[
                                    ['Mã yêu cầu', selected.id],
                                    ['Phân loại', TICKET_CATEGORIES[selected.category]],
                                    ['Tạo lúc', formatDateTime(selected.createdAt)],
                                    ['Người gửi', owner.name],
                                    ['Cam kết phản hồi', 'Trong 2 giờ làm việc'],
                                ].map(([label, value]) => (
                                    <div key={label} className="flex justify-between gap-3">
                                        <dt className="text-gray-500">{label}</dt>
                                        <dd className="text-right font-medium text-gray-900">{value}</dd>
                                    </div>
                                ))}
                                <div className="flex justify-between gap-3">
                                    <dt className="text-gray-500">Mức độ</dt>
                                    <dd>
                                        <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${TICKET_PRIORITY[selected.priority].badge}`}>{TICKET_PRIORITY[selected.priority].label}</span>
                                    </dd>
                                </div>
                            </dl>
                            <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-xs leading-relaxed text-amber-800">
                                <Lightbulb className="h-4 w-4 shrink-0" />
                                Ghi kèm mã đơn (#BK-...) hoặc mã sân để Admin tra cứu và xử lý nhanh hơn.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-1 items-center justify-center p-6 text-center text-xs text-gray-400">Thông tin yêu cầu sẽ hiện ở đây.</div>
                    )}
                </div>
            </div>

            {creating && (
                <NewTicketModal
                    onClose={() => setCreating(false)}
                    onSubmit={(data) => {
                        const id = createTicket({ ...data, viewing: true });
                        setSelectedId(id);
                        setCreating(false);
                        pushToast(`Đã gửi yêu cầu ${id} tới Admin`);
                    }}
                />
            )}
        </div>
    );
};

export default AdminChatPageOwner;
