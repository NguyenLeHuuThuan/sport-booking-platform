import { CARD } from './uiOwner';
import { LIVE_ORDER, getLiveState } from '../services/dashboardServiceOwner';
import { COURT_TYPE_BY_KEY } from '../services/courtServiceOwner';
import { formatTime } from '../services/formatServiceOwner';

const PLAY_VERB = { bong_da: 'Đang đá', pickleball: 'Đang đấu', cau_long: 'Đang đánh' };

const STATE_STYLE = {
    playing: { tile: 'bg-[#E6F4EA]', name: 'text-[#146C43]', title: 'text-[#146C43]', dot: 'bg-[#146C43]', legend: 'Đang thi đấu' },
    upcoming: { tile: 'bg-[#E8EEF7]', name: 'text-[#2B4C7E]', title: 'text-[#1E3A5F]', dot: 'bg-[#5B8FD9]', legend: 'Chuẩn bị nhận sân' },
    free: { tile: 'bg-[#F1F4F8]', name: 'text-gray-500', title: 'text-gray-500', dot: 'bg-gray-400', legend: 'Trống' },
    paused: { tile: 'bg-amber-50', name: 'text-amber-700', title: 'text-amber-800', dot: 'bg-amber-500', legend: 'Tạm ngưng' },
};

// Tình trạng các sân ngay lúc này (dải cuối trang Tổng quan)
const LiveCourtStatusOwner = ({ courts, now }) => {
    const ordered = LIVE_ORDER.map((id) => courts.find((c) => c.id === id)).filter(Boolean);
    const activeCourts = (ordered.length > 0 ? ordered : courts.slice(0, 6));
    const tiles = activeCourts
        .filter((court) => court && court.status !== 'cho_duyet')
        .map((court) => {
            const sport = COURT_TYPE_BY_KEY[court.type]?.sport || 'bong_da';
            if (court.status === 'tam_ngung') return { court, state: 'paused', title: 'Tạm ngưng', detail: court.pauseNote ?? 'Đang bảo trì' };
            const live = getLiveState(court.id, now);
            if (live.state === 'playing') return { court, state: 'playing', title: PLAY_VERB[sport], detail: `Hết: ${formatTime(live.time)}` };
            if (live.state === 'upcoming') return { court, state: 'upcoming', title: 'Sắp vào', detail: `Check-in: ${formatTime(live.time)}` };
            return { court, state: 'free', title: 'Sân trống', detail: 'Nhận khách ngay' };
        });

    const counts = tiles.reduce((acc, t) => ({ ...acc, [t.state]: (acc[t.state] ?? 0) + 1 }), {});

    return (
        <section className={`${CARD} p-5`}>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                {Object.entries(STATE_STYLE)
                    .filter(([state]) => counts[state])
                    .map(([state, style]) => (
                        <span key={state} className="flex items-center gap-2 text-xs font-semibold text-gray-800">
                            <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                            {style.legend} ({counts[state]})
                        </span>
                    ))}
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {tiles.map(({ court, state, title, detail }) => {
                    const style = STATE_STYLE[state];
                    return (
                        <div key={court.id} className={`rounded-xl px-3 py-2.5 ${style.tile}`}>
                            <p className={`text-[11px] font-semibold ${style.name}`}>{court.name}</p>
                            <p className={`mt-1 text-[15px] font-bold ${style.title}`}>{title}</p>
                            <p className={`text-[11px] ${state === 'free' ? 'font-semibold text-[#146C43]' : 'text-gray-600'}`}>{detail}</p>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default LiveCourtStatusOwner;
