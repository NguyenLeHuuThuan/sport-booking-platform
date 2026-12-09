import { useEffect, useState } from 'react';
import { CalendarCog, CircleCheck, Activity, Wrench, TriangleAlert, Plus, LockOpen, CalendarClock, Info } from 'lucide-react';
import PageHeaderStaff from '../components/PageHeaderStaff';
import StatCardStaff from '../components/StatCardStaff';
import ModalStaff from '../components/ModalStaff';
import { BTN, CARD, INPUT, LABEL, chipClass, segmentClass } from '../components/uiStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import {
    BOOKING_STATUS,
    HINT_TONE,
    displayTime,
    formatBookingTime,
    formatTimeAgo,
    getBookingEnd,
    getBookingStart,
    getTimingHint,
    toDateKey,
    toMinutes,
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
const RELOAD_INTERVAL_MS = 30000;

// Cơ sở có đang mở cửa vào thời điểm `now` không
const isOpenNow = (court, now) => {
    if (!court.openTime || !court.closeTime) return true;
    const minutes = now.getHours() * 60 + now.getMinutes();
    return minutes >= toMinutes(court.openTime) && minutes < toMinutes(court.closeTime);
};

// Tình trạng của sân ngay lúc này: theo trạng thái sân trong CSDL và các đơn hôm nay
const getLiveState = (court, { todayKey, bookings, now }) => {
    if (court.status === 'Bảo trì') return { key: 'maintenance', block: { note: 'Sân đang bảo trì, tạm ngừng nhận đặt' } };
    const today = bookings.filter((b) => b.courtId === court.id && b.dateKey === todayKey);
    const playing = today.find((b) => b.status === BOOKING_STATUS.DANG_SU_DUNG);
    if (playing || court.status === 'Đang sử dụng') return { key: 'playing', booking: playing };
    const waiting = today.find(
        (b) => b.status === BOOKING_STATUS.CHO_NHAN_SAN && getBookingStart(b) <= now && getBookingEnd(b) > now
    );
    if (waiting) return { key: 'waiting', booking: waiting };
    return { key: isOpenNow(court, now) ? 'ready' : 'closed' };
};

const CourtCard = ({ court, live, nextBooking, openIncidents, now, busy, onBlock, onReopen, onReport }) => {
    const meta = LIVE_STATUS[live.key];
    const { booking, block } = live;
    const hint = booking ? getTimingHint(booking, now) : null;

    let progress = null;
    if (live.key === 'playing' && booking) {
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
                        {formatBookingTime(booking)} · {hint.text}
                    </p>
                    {progress !== null && (
                        <div className="mt-2 h-1.5 rounded-full bg-white overflow-hidden">
                            <div className={`h-full rounded-full ${meta.bar}`} style={{ width: `${progress}%` }} />
                        </div>
                    )}
                </div>
            )}

            {block && (
                <div className="rounded-xl p-3 text-xs bg-red-50 text-red-700">
                    <p className="font-semibold">Bảo trì · Cả ngày, đến khi mở lại</p>
                    <p className="mt-0.5">{block.note}</p>
                </div>
            )}

            {!booking && !block && (
                <div className="rounded-xl border border-dashed border-gray-200 p-3 text-xs text-gray-500">
                    {live.key === 'closed' && `Cơ sở mở cửa từ ${court.openTime} đến ${displayTime(court.closeTime)}.`}
                    {live.key === 'ready' && 'Sân đang trống, có thể nhận khách vãng lai.'}
                    {live.key === 'playing' && 'Sân đang được đánh dấu "Đang sử dụng" nhưng không có đơn nào đang nhận sân hôm nay.'}
                </div>
            )}

            <div className="space-y-1.5 text-xs">
                <p className="flex items-center gap-1.5 text-gray-600">
                    <CalendarClock className="w-3.5 h-3.5 shrink-0" />
                    {nextBooking ? (
                        <span className="truncate">
                            Tiếp theo: <b className="text-gray-800">{nextBooking.startTime}</b> · {nextBooking.customer}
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
                    <button type="button" className={`${BTN.soft} flex-1 px-2`} disabled={busy} onClick={onReopen}>
                        <LockOpen className="w-4 h-4" /> Mở lại sân
                    </button>
                ) : (
                    <button type="button" className={`${BTN.soft} flex-1 px-2`} disabled={busy} onClick={onBlock}>
                        <Wrench className="w-4 h-4" /> Chuyển bảo trì
                    </button>
                )}
                <button type="button" className={`${BTN.secondary} flex-1 px-2`} onClick={onReport}>
                    <TriangleAlert className="w-4 h-4" /> Báo sự cố
                </button>
            </div>
        </article>
    );
};

// Chuyển cả sân sang "Bảo trì": sân ngừng nhận đặt cho đến khi mở lại
const MaintenanceModal = ({ court, nextBooking, busy, error, onClose, onSubmit }) => {
    const [note, setNote] = useState('');

    return (
        <ModalStaff
            title={`Chuyển bảo trì · ${court.name}`}
            subtitle={<span className="text-xs text-gray-500">Sân sẽ không nhận đặt và không check-in được cho đến khi mở lại</span>}
            onClose={onClose}
            width="max-w-lg"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.dangerSolid} disabled={busy} onClick={() => onSubmit(note.trim())}>
                        {busy ? 'Đang lưu...' : 'Xác nhận bảo trì'}
                    </button>
                </>
            }
        >
            <div className="space-y-4">
                <div className="flex items-start gap-2 rounded-xl bg-sky-50 px-3 py-2.5 text-xs leading-relaxed text-sky-800">
                    <Info className="w-4 h-4 shrink-0 mt-px" />
                    <span>
                        Không chuyển được khi sân đang có khách, hoặc còn đơn chờ nhận sân trong hôm nay: hãy hủy hoặc xử lý các đơn đó trước.
                        {nextBooking && ` Đơn sắp tới hôm nay: ${nextBooking.code} lúc ${nextBooking.startTime}.`}
                    </span>
                </div>
                <div>
                    <label htmlFor="maintenance-note" className={LABEL}>
                        Lý do (ghi vào nhật ký ca)
                    </label>
                    <input
                        id="maintenance-note"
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
    const { courts, bookings, incidents, loadBookings, loadCourts, setCourtMaintenance, reportIncident, updateIncidentStatus, pushToast } =
        useStaffData();
    const now = useNow(30000);
    const [filter, setFilter] = useState('all');
    const [blockCourtId, setBlockCourtId] = useState(null);
    const [maintenanceError, setMaintenanceError] = useState('');
    const [busyCourtId, setBusyCourtId] = useState(null);
    const [incidentCourtId, setIncidentCourtId] = useState(null); // '' = mở form không chọn sẵn sân

    const todayKey = toDateKey(now);
    const context = { todayKey, bookings, now };

    // Tải trạng thái sân và đơn hôm nay, tự cập nhật định kỳ
    useEffect(() => {
        const load = () => Promise.all([loadCourts(), loadBookings(todayKey)]).catch((error) => pushToast(error.message, 'error'));
        load();
        const timer = setInterval(load, RELOAD_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [todayKey, loadCourts, loadBookings, pushToast]);

    // Bật / tắt bảo trì cho 1 sân; lỗi nghiệp vụ (409) hiện trong hộp thoại hoặc toast
    const changeMaintenance = async (court, maintenance, note = '') => {
        setBusyCourtId(court.id);
        setMaintenanceError('');
        try {
            await setCourtMaintenance(court.id, maintenance, note);
            pushToast(maintenance ? `Đã chuyển ${court.name} sang bảo trì` : `Đã mở lại ${court.name}`);
            setBlockCourtId(null);
        } catch (error) {
            if (maintenance) setMaintenanceError(error.message);
            else pushToast(error.message, 'error');
        } finally {
            setBusyCourtId(null);
        }
    };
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
    const blockRow = rows.find((r) => r.court.id === blockCourtId);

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
                                busy={busyCourtId === court.id}
                                onBlock={() => {
                                    setMaintenanceError('');
                                    setBlockCourtId(court.id);
                                }}
                                onReport={() => setIncidentCourtId(court.id)}
                                onReopen={() => changeMaintenance(court, false)}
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
                            <p className="text-[11px] text-amber-700 mt-0.5">Lưu tạm trên trình duyệt (CSDL chưa có bảng sự cố)</p>
                        </div>
                        <button type="button" className={BTN.soft} onClick={() => setIncidentCourtId('')}>
                            <Plus className="w-4 h-4" /> Báo mới
                        </button>
                    </div>
                    {sortedIncidents.length === 0 && <p className="text-sm text-gray-500">Chưa có sự cố nào trong phiên làm việc này.</p>}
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
                <MaintenanceModal
                    court={blockCourt}
                    nextBooking={blockRow?.nextBooking}
                    busy={busyCourtId === blockCourt.id}
                    error={maintenanceError}
                    onClose={() => setBlockCourtId(null)}
                    onSubmit={(note) => changeMaintenance(blockCourt, true, note)}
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
