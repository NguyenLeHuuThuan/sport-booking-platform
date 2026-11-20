import { useState } from 'react';
import { CalendarCog, CircleCheck, Activity, Wrench, TriangleAlert, Plus, LockOpen, CalendarClock } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import StatCardStaff from '../components/StatCardStaff';
import ModalStaff from '../components/ModalStaff';
import { BTN, CARD, INPUT, LABEL, chipClass, segmentClass } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import {
    BLOCK_TYPE,
    BLOCK_TYPE_LABEL,
    BOOKING_STATUS,
    HINT_TONE,
    SLOT_STATUS,
    TIME_SLOTS,
    formatSlotLabel,
    formatSlotRange,
    formatTimeAgo,
    getBookingEnd,
    getBookingStart,
    getCurrentSlotIndex,
    getTimingHint,
    resolveCell,
    toDateKey,
} from '../services/scheduleServiceStaff';
import { INCIDENT_SEVERITY, INCIDENT_STATUS } from '../services/operationsServiceStaff';

const LIVE_STATUS = {
    playing: { label: 'Đang sử dụng', badge: 'bg-emerald-50 text-emerald-700', bar: 'bg-[#146C43]' },
    waiting: { label: 'Chờ khách nhận sân', badge: 'bg-amber-50 text-amber-700', bar: 'bg-amber-400' },
    maintenance: { label: 'Đang bảo trì', badge: 'bg-red-50 text-red-600', bar: 'bg-red-500' },
    locked: { label: 'Khóa nội bộ', badge: 'bg-red-50 text-red-600', bar: 'bg-red-500' },
    hold: { label: 'Đang giữ chỗ', badge: 'bg-slate-100 text-slate-700', bar: 'bg-slate-400' },
    ready: { label: 'Sẵn sàng', badge: 'bg-sky-50 text-sky-700', bar: 'bg-sky-400' },
    closed: { label: 'Ngoài giờ hoạt động', badge: 'bg-gray-100 text-gray-500', bar: 'bg-gray-300' },
};

// Mỗi sân thuộc đúng 1 nhóm nên tổng 3 nhóm luôn bằng tổng số sân
const FILTER_GROUPS = {
    ready: ['ready', 'closed'],
    playing: ['playing', 'waiting', 'hold'],
    blocked: ['maintenance', 'locked'],
};

const FILTERS = [
    { key: 'all', label: 'Tất cả' },
    { key: 'ready', label: 'Sẵn sàng' },
    { key: 'playing', label: 'Có khách / Giữ chỗ' },
    { key: 'blocked', label: 'Bảo trì / Khóa' },
];

const SEVERITY_OPTIONS = ['thap', 'trung_binh', 'cao'];

// Tình trạng của sân ngay tại khung giờ hiện tại
const getLiveState = (court, { todayKey, currentIndex, bookings, blocks, now }) => {
    if (currentIndex < 0) return { key: 'closed' };
    const cell = resolveCell(court, currentIndex, todayKey, bookings, blocks, now);
    switch (cell.status) {
        case SLOT_STATUS.DANG_SU_DUNG:
            return { key: 'playing', booking: cell.booking };
        case SLOT_STATUS.DAT_TRUOC:
            return { key: 'waiting', booking: cell.booking };
        case SLOT_STATUS.BAO_TRI:
            return { key: 'maintenance', block: cell.block };
        case SLOT_STATUS.KHOA:
            return { key: 'locked', block: cell.block };
        case SLOT_STATUS.GIU_TAM:
            return { key: 'hold', block: cell.block };
        default:
            return { key: 'ready' };
    }
};

const CourtCard = ({ court, live, nextBooking, openIncidents, now, onBlock, onReopen, onReport }) => {
    const meta = LIVE_STATUS[live.key];
    const { booking, block } = live;
    const hint = booking ? getTimingHint(booking, now) : null;

    let progress = null;
    if (live.key === 'playing') {
        const start = getBookingStart(booking).getTime();
        const end = getBookingEnd(booking).getTime();
        progress = Math.min(100, Math.max(0, ((now.getTime() - start) / (end - start)) * 100));
    }
    const isBlocked = live.key === 'maintenance' || live.key === 'locked';

    return (
        <article className={`${CARD} p-4 flex flex-col gap-3`}>
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-gray-900 truncate">{court.name}</p>
                    <p className="text-xs text-gray-500 truncate">{court.description}</p>
                </div>
                <span className={`shrink-0 text-[11px] font-semibold px-2 py-1 rounded-full ${meta.badge}`}>{meta.label}</span>
            </div>

            {booking && (
                <div className="rounded-xl bg-[#F3F6FA] p-3">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-gray-900 truncate">{booking.customer}</p>
                        <span className="text-[11px] text-gray-500 shrink-0">{booking.code}</span>
                    </div>
                    <p className={`text-xs mt-0.5 ${HINT_TONE[hint.tone]}`}>
                        {formatSlotRange(booking.slotIndexes)} · {hint.text}
                    </p>
                    {progress !== null && (
                        <div className="mt-2 h-1.5 rounded-full bg-white overflow-hidden">
                            <div className={`h-full rounded-full ${meta.bar}`} style={{ width: `${progress}%` }} />
                        </div>
                    )}
                </div>
            )}

            {block && (
                <div className={`rounded-xl p-3 text-xs ${live.key === 'hold' ? 'bg-slate-50 text-slate-700' : 'bg-red-50 text-red-700'}`}>
                    <p className="font-semibold">
                        {BLOCK_TYPE_LABEL[block.type]} · {formatSlotRange(block.slotIndexes)}
                    </p>
                    <p className="mt-0.5">{block.note}</p>
                </div>
            )}

            {!booking && !block && (
                <div className="rounded-xl border border-dashed border-gray-200 p-3 text-xs text-gray-500">
                    {live.key === 'closed' ? 'Cụm sân hoạt động từ 06:00 đến 24:00.' : 'Sân đang trống, có thể nhận khách vãng lai.'}
                </div>
            )}

            <div className="space-y-1.5 text-xs">
                <p className="flex items-center gap-1.5 text-gray-600">
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    {nextBooking ? (
                        <span className="truncate">
                            Tiếp theo: <b className="text-gray-800">{TIME_SLOTS[nextBooking.slotIndexes[0]].start}</b> · {nextBooking.customer}
                        </span>
                    ) : (
                        'Không còn lịch đặt hôm nay'
                    )}
                </p>
                {openIncidents > 0 && (
                    <p className="flex items-center gap-1.5 text-amber-700">
                        <TriangleAlert className="w-3.5 h-3.5 shrink-0" /> {openIncidents} sự cố chưa xử lý xong
                    </p>
                )}
            </div>

            <div className="mt-auto flex gap-2 pt-1">
                {isBlocked ? (
                    <button type="button" className={`${BTN.soft} flex-1 px-2`} onClick={onReopen}>
                        <LockOpen className="w-4 h-4" /> Mở lại sân
                    </button>
                ) : (
                    <button type="button" className={`${BTN.soft} flex-1 px-2`} onClick={onBlock}>
                        <Wrench className="w-4 h-4" /> Bảo trì / Khóa
                    </button>
                )}
                <button type="button" className={`${BTN.secondary} flex-1 px-2`} onClick={onReport}>
                    <TriangleAlert className="w-4 h-4" /> Báo sự cố
                </button>
            </div>
        </article>
    );
};

const BlockCourtModal = ({ court, cells, onClose, onSubmit }) => {
    const [type, setType] = useState(BLOCK_TYPE.BAO_TRI);
    const [slots, setSlots] = useState([]);
    const [note, setNote] = useState('');
    const [error, setError] = useState('');

    const freeIndexes = cells.map((cell, i) => (cell.status === SLOT_STATUS.TRONG ? i : -1)).filter((i) => i >= 0);
    const toggle = (i) => setSlots((list) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i]));

    const submit = () => {
        if (slots.length === 0) {
            setError('Chọn ít nhất 1 khung giờ.');
            return;
        }
        if (!note.trim()) {
            setError('Nhập lý do để cả ca cùng nắm được.');
            return;
        }
        onSubmit({ type, slotIndexes: slots, note: note.trim() });
    };

    return (
        <ModalStaff
            title={`Bảo trì / Khóa · ${court.name}`}
            subtitle={<span className="text-xs text-gray-500">Áp dụng cho các khung giờ còn trống trong hôm nay</span>}
            onClose={onClose}
            width="max-w-lg"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        Xác nhận
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div>
                    <p className={LABEL}>Loại</p>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                        <button type="button" className={segmentClass(type === BLOCK_TYPE.BAO_TRI)} onClick={() => setType(BLOCK_TYPE.BAO_TRI)}>
                            Bảo trì sân
                        </button>
                        <button type="button" className={segmentClass(type === BLOCK_TYPE.KHOA)} onClick={() => setType(BLOCK_TYPE.KHOA)}>
                            Khóa nội bộ
                        </button>
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <p className="text-xs font-semibold text-gray-700">Khung giờ</p>
                        {freeIndexes.length > 0 && (
                            <button type="button" onClick={() => setSlots(freeIndexes)} className="text-[11px] font-semibold text-[#146C43] hover:underline">
                                Chọn tất cả khung trống
                            </button>
                        )}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        {TIME_SLOTS.map((slot, i) => {
                            const free = cells[i].status === SLOT_STATUS.TRONG;
                            const active = slots.includes(i);
                            return (
                                <button
                                    key={slot.id}
                                    type="button"
                                    disabled={!free}
                                    onClick={() => toggle(i)}
                                    className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${active
                                        ? 'border-red-500 bg-red-50 text-red-700'
                                        : free
                                            ? 'border-gray-200 text-gray-700 hover:border-gray-300'
                                            : 'border-transparent bg-gray-50 text-gray-300 cursor-not-allowed'
                                        }`}
                                >
                                    {formatSlotLabel(slot)}
                                </button>
                            );
                        })}
                    </div>
                    {freeIndexes.length === 0 && <p className="text-xs text-gray-500 mt-2">Hôm nay sân không còn khung trống để khóa.</p>}
                </div>

                <div>
                    <label htmlFor="block-note" className={LABEL}>
                        Lý do
                    </label>
                    <input
                        id="block-note"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Ví dụ: Thay lưới, vệ sinh mặt sân..."
                        className={INPUT}
                    />
                </div>
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
            </div>
        </ModalStaff>
    );
};

const IncidentModal = ({ courts, defaultCourtId, onClose, onSubmit }) => {
    const [courtId, setCourtId] = useState(defaultCourtId || courts[0].id);
    const [title, setTitle] = useState('');
    const [severity, setSeverity] = useState('trung_binh');
    const [error, setError] = useState('');

    const submit = () => {
        if (!title.trim()) {
            setError('Mô tả ngắn gọn sự cố để kỹ thuật nắm được.');
            return;
        }
        onSubmit({ courtId, title: title.trim(), severity });
    };

    return (
        <ModalStaff
            title="Báo sự cố sân"
            subtitle={<span className="text-xs text-gray-500">Sự cố được gửi tới bộ phận kỹ thuật và hiện trong nhật ký ca</span>}
            onClose={onClose}
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        Gửi báo cáo
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div>
                    <label htmlFor="incident-court" className={LABEL}>
                        Sân gặp sự cố
                    </label>
                    <select id="incident-court" value={courtId} onChange={(e) => setCourtId(e.target.value)} className={INPUT}>
                        {courts.map((c) => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="incident-title" className={LABEL}>
                        Mô tả
                    </label>
                    <input
                        id="incident-title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Ví dụ: Bóng đèn góc trái bị cháy"
                        className={INPUT}
                    />
                </div>
                <div>
                    <p className={LABEL}>Mức độ</p>
                    <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#EEF2F7]">
                        {SEVERITY_OPTIONS.map((key) => (
                            <button key={key} type="button" className={segmentClass(severity === key)} onClick={() => setSeverity(key)}>
                                {INCIDENT_SEVERITY[key].label}
                            </button>
                        ))}
                    </div>
                </div>
                {error && <p className="text-xs font-medium text-red-600">{error}</p>}
            </div>
        </ModalStaff>
    );
};

const CourtStatusPageStaff = () => {
    const { courts, bookings, blocks, incidents, addBlock, releaseBlockSlot, reportIncident, updateIncidentStatus, pushToast } =
        useStaffData();
    const now = useNow(30000);
    const [filter, setFilter] = useState('all');
    const [blockCourtId, setBlockCourtId] = useState(null);
    const [incidentCourtId, setIncidentCourtId] = useState(null); // '' = mở form không chọn sẵn sân

    const todayKey = toDateKey(now);
    const currentIndex = getCurrentSlotIndex(now);
    const context = { todayKey, currentIndex, bookings, blocks, now };
    const courtName = (id) => courts.find((c) => c.id === id)?.name ?? id;

    const rows = courts.map((court) => {
        const nextBooking =
            bookings
                .filter(
                    (b) =>
                        b.courtId === court.id &&
                        b.dateKey === todayKey &&
                        b.status === BOOKING_STATUS.CHO_NHAN_SAN &&
                        getBookingStart(b) > now
                )
                .sort((a, b) => getBookingStart(a) - getBookingStart(b))[0] ?? null;
        return {
            court,
            live: getLiveState(court, context),
            nextBooking,
            openIncidents: incidents.filter((i) => i.courtId === court.id && i.status !== 'da_xong').length,
        };
    });

    const countOf = (key) => rows.filter((r) => FILTER_GROUPS[key].includes(r.live.key)).length;
    const counts = { all: rows.length, ready: countOf('ready'), playing: countOf('playing'), blocked: countOf('blocked') };
    const visible = filter === 'all' ? rows : rows.filter((r) => FILTER_GROUPS[filter].includes(r.live.key));
    const openIncidentCount = incidents.filter((i) => i.status !== 'da_xong').length;
    const sortedIncidents = [...incidents].sort(
        (a, b) => Number(a.status === 'da_xong') - Number(b.status === 'da_xong') || b.at - a.at
    );

    const blockCourt = courts.find((c) => c.id === blockCourtId) ?? null;
    const blockCells = blockCourt ? TIME_SLOTS.map((_, i) => resolveCell(blockCourt, i, todayKey, bookings, blocks, now)) : [];

    return (
        <div className="space-y-4">
            <PageHeaderStaff icon={CalendarCog} title="Quản lý trạng thái sân" description="Theo dõi tình trạng từng sân theo thời gian thực, bảo trì và báo sự cố.">
                <button type="button" className={BTN.primary} onClick={() => setIncidentCourtId('')}>
                    <Plus className="w-4 h-4" /> Báo sự cố
                </button>
            </PageHeaderStaff>

            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                <StatCardStaff icon={CircleCheck} label="Sẵn sàng đón khách" value={counts.ready} hint="Sân trống ở khung hiện tại" tone="blue" />
                <StatCardStaff icon={Activity} label="Có khách / Giữ chỗ" value={counts.playing} hint="Đang chơi, chờ nhận sân hoặc giữ chỗ" tone="green" />
                <StatCardStaff icon={Wrench} label="Bảo trì / Khóa" value={counts.blocked} hint="Không nhận khách lúc này" tone="red" />
                <StatCardStaff icon={TriangleAlert} label="Sự cố chưa xử lý" value={openIncidentCount} hint="Cần theo dõi trong ca" tone="amber" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_360px] gap-4 items-start">
                <div className="space-y-4 min-w-0">
                    <div className="flex flex-wrap gap-2">
                        {FILTERS.map((f) => (
                            <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                                {f.label}
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${filter === f.key ? 'bg-white text-[#146C43]' : 'text-gray-500'}`}>
                                    {counts[f.key]}
                                </span>
                            </button>
                        ))}
                    </div>

                    <div className="grid sm:grid-cols-2 2xl:grid-cols-3 gap-4">
                        {visible.map(({ court, live, nextBooking, openIncidents }) => (
                            <CourtCard
                                key={court.id}
                                court={court}
                                live={live}
                                nextBooking={nextBooking}
                                openIncidents={openIncidents}
                                now={now}
                                onBlock={() => setBlockCourtId(court.id)}
                                onReport={() => setIncidentCourtId(court.id)}
                                onReopen={() => {
                                    releaseBlockSlot(live.block, currentIndex);
                                    pushToast(`Đã mở lại ${court.name}`);
                                }}
                            />
                        ))}
                    </div>
                    {visible.length === 0 && (
                        <div className={`${CARD} py-10 text-center text-sm text-gray-500`}>Không có sân nào ở trạng thái này.</div>
                    )}
                </div>

                <aside className={`${CARD} p-4 xl:sticky xl:top-20`}>
                    <div className="flex items-center justify-between gap-3 mb-3">
                        <div>
                            <p className="text-[15px] font-semibold text-gray-900">Nhật ký sự cố</p>
                            <p className="text-xs text-gray-500">{openIncidentCount} sự cố đang mở</p>
                        </div>
                        <button type="button" className={BTN.soft} onClick={() => setIncidentCourtId('')}>
                            <Plus className="w-4 h-4" /> Báo mới
                        </button>
                    </div>
                    <ul className="space-y-2 max-h-[calc(100vh-14rem)] overflow-y-auto pr-1">
                        {sortedIncidents.map((item) => (
                            <li key={item.id} className={`rounded-xl border p-3 ${item.status === 'da_xong' ? 'border-gray-100 opacity-70' : 'border-gray-200'}`}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${INCIDENT_SEVERITY[item.severity].badge}`}>
                                        {INCIDENT_SEVERITY[item.severity].label}
                                    </span>
                                    <span className={`text-[11px] font-semibold ${INCIDENT_STATUS[item.status].cls}`}>{INCIDENT_STATUS[item.status].label}</span>
                                </div>
                                <p className="text-sm font-semibold text-gray-900 mt-2">{item.title}</p>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {courtName(item.courtId)} · {item.reportedBy} · {formatTimeAgo(item.at, now)}
                                </p>
                                {item.status !== 'da_xong' && (
                                    <div className="flex gap-2 mt-2.5">
                                        {item.status === 'moi' && (
                                            <button
                                                type="button"
                                                className="text-xs font-semibold text-amber-700 hover:underline"
                                                onClick={() => updateIncidentStatus(item.id, 'dang_xu_ly')}
                                            >
                                                Tiếp nhận xử lý
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            className="text-xs font-semibold text-[#146C43] hover:underline"
                                            onClick={() => {
                                                updateIncidentStatus(item.id, 'da_xong');
                                                pushToast(`Đã đóng sự cố ${item.id}`);
                                            }}
                                        >
                                            Đánh dấu đã xử lý
                                        </button>
                                    </div>
                                )}
                            </li>
                        ))}
                    </ul>
                </aside>
            </div>

            {blockCourt && (
                <BlockCourtModal
                    court={blockCourt}
                    cells={blockCells}
                    onClose={() => setBlockCourtId(null)}
                    onSubmit={({ type, slotIndexes, note }) => {
                        addBlock({ courtId: blockCourt.id, dateKey: todayKey, slotIndexes, type, note });
                        pushToast(`${BLOCK_TYPE_LABEL[type]} ${blockCourt.name} · ${slotIndexes.length} khung giờ`);
                        setBlockCourtId(null);
                    }}
                />
            )}

            {incidentCourtId !== null && (
                <IncidentModal
                    courts={courts}
                    defaultCourtId={incidentCourtId}
                    onClose={() => setIncidentCourtId(null)}
                    onSubmit={(data) => {
                        reportIncident(data);
                        pushToast(`Đã báo sự cố ${courtName(data.courtId)}`);
                        setIncidentCourtId(null);
                    }}
                />
            )}
        </div>
    );
};

export default CourtStatusPageStaff;
