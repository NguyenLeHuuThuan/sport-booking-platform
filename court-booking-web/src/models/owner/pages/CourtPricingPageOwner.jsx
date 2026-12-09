import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Pencil, PauseCircle, PlayCircle, Headset, Volleyball, CircleDot, Feather, CircleCheck, Hourglass, Gauge } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import StatTileOwner from '../components/StatTileOwner';
import CourtFormModalOwner from '../components/CourtFormModalOwner';
import ConfirmModalOwner from '../components/ConfirmModalOwner';
import PriceTableOwner from '../components/PriceTableOwner';
import { BTN, CARD, INPUT, LABEL, chipClass, countBadgeClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { OWNER_PATHS } from '../routes/ownerPaths';
import { COURT_STATUS, COURT_TYPES, COURT_TYPE_BY_KEY } from '../services/courtServiceOwner';
import { formatDateTime, formatMillions } from '../services/formatServiceOwner';

const TABS = [
    { key: 'courts', label: 'Danh sách sân' },
    { key: 'pricing', label: 'Bảng giá & Giờ mở cửa' },
];

const SPORT_STYLE = {
    bong_da: { cover: 'from-[#146C43] to-[#0B3D26]', icon: Volleyball },
    pickleball: { cover: 'from-[#1D4ED8] to-[#0E7490]', icon: CircleDot },
    cau_long: { cover: 'from-[#B45309] to-[#78350F]', icon: Feather },
};

const CourtCard = ({ court, onEdit, onPause, onReopen, onOpenTicket }) => {
    const type = COURT_TYPE_BY_KEY[court.type];
    const style = SPORT_STYLE[type.sport];
    const status = COURT_STATUS[court.status];
    const Icon = style.icon;
    const pending = court.status === 'cho_duyet';

    return (
        <article className={`${CARD} flex flex-col overflow-hidden`}>
            <div className={`relative h-24 bg-linear-to-br ${style.cover} p-4 text-white`}>
                <Icon className="absolute bottom-2 right-4 h-14 w-14 opacity-20" />
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-white/70">{type.label}</p>
                <p className="text-lg font-bold">{court.name}</p>
                <span className={`absolute right-3 top-3 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${status.badge}`}>{status.label}</span>
            </div>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="text-xs text-gray-600 line-clamp-2">
                    {[court.surface, `${court.capacity} người`, court.description].filter(Boolean).join(' · ')}
                </p>
                <div className="flex flex-wrap gap-1">
                    {court.amenities.slice(0, 3).map((a) => (
                        <span key={a} className="rounded-md bg-[#F1F4F8] px-2 py-0.5 text-[10.5px] font-medium text-gray-600">
                            {a}
                        </span>
                    ))}
                    {court.amenities.length > 3 && (
                        <span className="rounded-md bg-[#F1F4F8] px-2 py-0.5 text-[10.5px] font-medium text-gray-500">+{court.amenities.length - 3}</span>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F7F9FB] p-2.5 text-center">
                    <div>
                        <p className="text-[10.5px] text-gray-500">Đánh giá</p>
                        <p className="text-sm font-semibold text-gray-900">{court.rating ? `${court.rating}★` : 'Chưa có'}</p>
                    </div>
                    <div>
                        <p className="text-[10.5px] text-gray-500">Lấp đầy</p>
                        <p className="text-sm font-semibold text-gray-900">{pending ? 'Chưa có' : `${court.occupancy}%`}</p>
                    </div>
                    <div>
                        <p className="text-[10.5px] text-gray-500">Doanh thu</p>
                        <p className="text-sm font-semibold text-gray-900">{pending ? 'Chưa có' : formatMillions(court.revenue)}</p>
                    </div>
                </div>

                {pending && (
                    <p className="rounded-lg bg-sky-50 px-3 py-2 text-[11px] text-sky-800">
                        Gửi duyệt lúc {formatDateTime(court.submittedAt)} · Hồ sơ {court.ticketId}
                    </p>
                )}
                {court.status === 'tam_ngung' && (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800">{court.pauseNote}</p>
                )}

                <div className="mt-auto flex gap-2">
                    {pending ? (
                        <button type="button" className={`${BTN.soft} flex-1 px-2`} onClick={onOpenTicket}>
                            <Headset className="h-4 w-4" /> Trao đổi với Admin
                        </button>
                    ) : (
                        <>
                            <button type="button" className={`${BTN.secondary} flex-1 px-2`} onClick={onEdit}>
                                <Pencil className="h-4 w-4" /> Chỉnh sửa
                            </button>
                            {court.status === 'tam_ngung' ? (
                                <button type="button" className={`${BTN.soft} flex-1 px-2`} onClick={onReopen}>
                                    <PlayCircle className="h-4 w-4" /> Mở lại
                                </button>
                            ) : (
                                <button type="button" className={`${BTN.secondary} flex-1 px-2`} onClick={onPause}>
                                    <PauseCircle className="h-4 w-4" /> Tạm ngưng
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </article>
    );
};

const CourtPricingPageOwner = () => {
    const navigate = useNavigate();
    const { courts, registerCourt, updateCourt, readTicket, pushToast } = useOwnerData();
    const [tab, setTab] = useState('courts');
    const [typeFilter, setTypeFilter] = useState('all');
    const [formCourt, setFormCourt] = useState(null); // 'new' | court
    const [pauseCourt, setPauseCourt] = useState(null);
    const [pauseNote, setPauseNote] = useState('');

    const active = courts.filter((c) => c.status === 'hoat_dong');
    const avgOccupancy = active.length ? Math.round(active.reduce((s, c) => s + c.occupancy, 0) / active.length) : 0;
    const typeCounts = Object.fromEntries([['all', courts.length], ...COURT_TYPES.map((t) => [t.key, courts.filter((c) => c.type === t.key).length])]);
    const visible = typeFilter === 'all' ? courts : courts.filter((c) => c.type === typeFilter);

    const handleSubmitCourt = (data) => {
        if (formCourt === 'new') {
            registerCourt(data);
            pushToast(`Đã gửi hồ sơ "${data.name}" cho Admin duyệt`);
        } else {
            updateCourt(formCourt.id, data);
            pushToast(`Đã cập nhật ${data.name}`);
        }
        setFormCourt(null);
    };

    const confirmPause = () => {
        updateCourt(pauseCourt.id, { status: 'tam_ngung', pauseNote: pauseNote.trim() || 'Tạm ngưng để bảo trì' });
        pushToast(`${pauseCourt.name} đã tạm ngưng nhận khách`, 'info');
        setPauseCourt(null);
        setPauseNote('');
    };

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Quản lý sân & Bảng giá" description="Thông tin từng sân, hồ sơ chờ duyệt và bảng giá theo khung giờ.">
                <button type="button" className={BTN.primary} onClick={() => setFormCourt('new')}>
                    <Plus className="h-4 w-4" /> Đăng ký sân mới
                </button>
            </PageHeaderOwner>

            <div className="flex gap-1 border-b border-gray-200">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        type="button"
                        onClick={() => setTab(t.key)}
                        className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-semibold transition ${tab === t.key ? 'border-[#146C43] text-[#146C43]' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'pricing' ? (
                <PriceTableOwner />
            ) : (
                <>
                    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                        <StatTileOwner icon={CircleCheck} label="Sân đang hoạt động" value={active.length} hint={`Trên tổng ${courts.length} sân`} />
                        <StatTileOwner icon={Hourglass} label="Chờ Admin duyệt" value={courts.filter((c) => c.status === 'cho_duyet').length} hint="Thường duyệt trong 24 - 48 giờ" tone="blue" />
                        <StatTileOwner icon={PauseCircle} label="Tạm ngưng" value={courts.filter((c) => c.status === 'tam_ngung').length} hint="Không nhận đơn mới" tone="amber" />
                        <StatTileOwner icon={Gauge} label="Lấp đầy trung bình" value={`${avgOccupancy}%`} hint="Các sân đang hoạt động, tháng này" tone="slate" />
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => setTypeFilter('all')} className={chipClass(typeFilter === 'all')}>
                            Tất cả <span className={countBadgeClass(typeFilter === 'all')}>{typeCounts.all}</span>
                        </button>
                        {COURT_TYPES.map((t) => (
                            <button key={t.key} type="button" onClick={() => setTypeFilter(t.key)} className={chipClass(typeFilter === t.key)}>
                                {t.label} <span className={countBadgeClass(typeFilter === t.key)}>{typeCounts[t.key]}</span>
                            </button>
                        ))}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {visible.map((court) => (
                            <CourtCard
                                key={court.id}
                                court={court}
                                onEdit={() => setFormCourt(court)}
                                onPause={() => setPauseCourt(court)}
                                onReopen={() => {
                                    updateCourt(court.id, { status: 'hoat_dong', pauseNote: '' });
                                    pushToast(`${court.name} đã mở lại`);
                                }}
                                onOpenTicket={() => {
                                    readTicket(court.ticketId);
                                    navigate(OWNER_PATHS.adminChat, { state: { ticketId: court.ticketId } });
                                }}
                            />
                        ))}
                    </div>
                </>
            )}

            {formCourt && <CourtFormModalOwner court={formCourt === 'new' ? null : formCourt} onClose={() => setFormCourt(null)} onSubmit={handleSubmitCourt} />}

            {pauseCourt && (
                <ConfirmModalOwner
                    title={`Tạm ngưng ${pauseCourt.name}?`}
                    message="Sân sẽ không nhận đơn đặt mới cho đến khi bạn mở lại. Các đơn đã đặt vẫn giữ nguyên."
                    confirmLabel="Tạm ngưng sân"
                    danger
                    onConfirm={confirmPause}
                    onClose={() => setPauseCourt(null)}
                >
                    <label htmlFor="pause-note" className={`${LABEL} mt-4`}>
                        Lý do (hiển thị cho nhân viên)
                    </label>
                    <input
                        id="pause-note"
                        value={pauseNote}
                        onChange={(e) => setPauseNote(e.target.value)}
                        placeholder="Ví dụ: Thay lưới, sơn lại vạch sân..."
                        className={INPUT}
                    />
                </ConfirmModalOwner>
            )}
        </div>
    );
};

export default CourtPricingPageOwner;
