import { useState } from 'react';
import { Users, Table2, ChartColumn, Volleyball, CircleDot, Feather, Star } from 'lucide-react';
import { CARD } from './uiOwner';
import { CHART_SERIES, CHART_VIEWS, getChartData } from '../services/dashboardServiceOwner';
import { formatMillions } from '../services/formatServiceOwner';

const SPORT_ICON = { bong_da: Volleyball, pickleball: CircleDot, cau_long: Feather };

// Mốc chia trục tung "đẹp" (0, 10tr, 20tr...)
const niceTicks = (max) => {
    if (max <= 0) return { top: 1, ticks: [0, 1] };
    const rough = max / 4;
    const pow = 10 ** Math.floor(Math.log10(rough));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= rough);
    const top = Math.ceil(max / step) * step;
    const ticks = [];
    for (let v = 0; v <= top + step / 1000; v += step) ticks.push(Number(v.toFixed(4)));
    return { top, ticks };
};

const tickLabel = (value) => (value === 0 ? '0' : formatMillions(value));

// Bảng giá trị khi rê chuột / focus vào một cột
const ChartTooltip = ({ bucket, align }) => {
    const position = align === 'left' ? 'left-0' : align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2';
    return (
        <div className={`pointer-events-none absolute bottom-full mb-2 ${position} z-10 w-48 rounded-xl bg-gray-900 px-3 py-2.5 text-white shadow-lg`}>
            <p className="text-[11px] text-white/70">
                {bucket.label} {bucket.sub}
                {bucket.isFuture && ' · dự kiến'}
            </p>
            {CHART_SERIES.map((series) => (
                <div key={series.key} className="mt-1.5 flex items-center gap-2">
                    <span className="h-0.5 w-3 rounded-full" style={{ backgroundColor: series.color }} />
                    <span className="text-sm font-semibold">{formatMillions(bucket[series.key])}</span>
                    <span className="text-[11px] text-white/70">{series.label}</span>
                </div>
            ))}
            <div className="mt-1.5 flex items-center gap-2 border-t border-white/10 pt-1.5">
                <Users className="h-3 w-3 text-white/70" />
                <span className="text-sm font-semibold">{bucket.bookings}</span>
                <span className="text-[11px] text-white/70">lượt đặt</span>
            </div>
        </div>
    );
};

const RevenueChartOwner = ({ now }) => {
    const [view, setView] = useState('month');
    const [showTable, setShowTable] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);

    const data = getChartData(view, now);
    const { buckets, totals, peak, sports } = data;
    const maxValue = Math.max(...buckets.flatMap((b) => [b.rent, b.service]));
    const { top, ticks } = niceTicks(maxValue);
    const hasFuture = buckets.some((b) => b.isFuture);
    const columns = { gridTemplateColumns: `repeat(${buckets.length}, minmax(0, 1fr))` };

    const changeView = (key) => {
        setView(key);
        setActiveIndex(null);
    };

    return (
        <section className={`${CARD} p-5 min-w-0`}>
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <h2 className="text-[17px] font-bold text-gray-900">Phân tích Doanh thu &amp; Lượt đặt sân</h2>
                    <p className="text-xs text-gray-500 mt-1 max-w-md">
                        Tương quan giữa tiền thuê sân thực tế và doanh số dịch vụ tiện ích đi kèm
                    </p>
                </div>
                <div className="flex items-center gap-1 rounded-xl bg-[#F1F4F8] p-1">
                    {CHART_VIEWS.map((v) => {
                        const active = v.key === view;
                        return (
                            <button
                                key={v.key}
                                type="button"
                                onClick={() => changeView(v.key)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-semibold leading-tight transition ${active ? 'bg-white text-[#146C43] shadow-sm' : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {v.label}
                                {active && <span className="block text-[10px] font-semibold">{data.periodLabel.replace(`${v.label} `, '')}</span>}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chú giải */}
            <div className="mt-4 rounded-xl bg-[#F7F9FB] px-4 py-3">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-gray-800">
                    {CHART_SERIES.map((series) => (
                        <span key={series.key} className="flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: series.color }} />
                            {series.label} ({formatMillions(totals[series.key])})
                        </span>
                    ))}
                    <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-gray-500" />
                        Số lượt đặt ({totals.bookings} lượt)
                    </span>
                    <button
                        type="button"
                        onClick={() => setShowTable((v) => !v)}
                        className="ml-auto flex items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-semibold text-gray-600 hover:bg-white hover:text-gray-900"
                    >
                        {showTable ? <ChartColumn className="h-3.5 w-3.5" /> : <Table2 className="h-3.5 w-3.5" />}
                        {showTable ? 'Xem biểu đồ' : 'Xem bảng số liệu'}
                    </button>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#E3F1E8] px-2 py-1 text-[11px] font-semibold text-[#146C43]">
                        Đỉnh doanh thu: {peak.name} ({formatMillions(peak.revenue)})
                    </span>
                    {hasFuture && <span className="text-[11px] text-gray-500">Cột nhạt: doanh thu dự kiến từ đơn đã đặt trước</span>}
                </div>
            </div>

            {showTable ? (
                <div className="mt-5 overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-left text-xs text-gray-500">
                                <th className="py-2 pr-3 font-semibold">Mốc</th>
                                {CHART_SERIES.map((s) => (
                                    <th key={s.key} className="py-2 px-3 font-semibold text-right">{s.label}</th>
                                ))}
                                <th className="py-2 px-3 font-semibold text-right">Tổng</th>
                                <th className="py-2 pl-3 font-semibold text-right">Lượt đặt</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 tabular-nums">
                            {buckets.map((b) => (
                                <tr key={b.key} className={b.isFuture ? 'text-gray-400' : 'text-gray-800'}>
                                    <td className="py-2 pr-3">
                                        {b.label} {b.sub}
                                        {b.isCurrent && <span className="ml-1 text-[#146C43]">★</span>}
                                        {b.isFuture && <span className="ml-1 text-[11px]">(dự kiến)</span>}
                                    </td>
                                    {CHART_SERIES.map((s) => (
                                        <td key={s.key} className="py-2 px-3 text-right">{formatMillions(b[s.key])}</td>
                                    ))}
                                    <td className="py-2 px-3 text-right font-semibold">{formatMillions(b.revenue)}</td>
                                    <td className="py-2 pl-3 text-right">{b.bookings}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="mt-6">
                    <div className="flex">
                        {/* Trục tung */}
                        <div className="relative h-56 w-12 shrink-0">
                            {ticks.map((t) => (
                                <span
                                    key={t}
                                    className="absolute right-2 translate-y-1/2 text-[11px] text-gray-500 tabular-nums"
                                    style={{ bottom: `${(t / top) * 100}%` }}
                                >
                                    {tickLabel(t)}
                                </span>
                            ))}
                        </div>

                        {/* Vùng vẽ */}
                        <div className="relative h-56 flex-1">
                            {ticks.map((t) => (
                                <div
                                    key={t}
                                    className={`absolute left-0 right-0 h-px ${t === 0 ? 'bg-gray-300' : 'bg-gray-100'}`}
                                    style={{ bottom: `${(t / top) * 100}%` }}
                                />
                            ))}
                            <div className="absolute inset-0 grid" style={columns}>
                                {buckets.map((b, i) => {
                                    const align = i === 0 ? 'left' : i === buckets.length - 1 ? 'right' : 'center';
                                    return (
                                        <div
                                            key={b.key}
                                            role="button"
                                            tabIndex={0}
                                            aria-label={`${b.label} ${b.sub}: thuê sân ${formatMillions(b.rent)}, nước và phụ kiện ${formatMillions(b.service)}, ${b.bookings} lượt đặt`}
                                            onMouseEnter={() => setActiveIndex(i)}
                                            onMouseLeave={() => setActiveIndex(null)}
                                            onFocus={() => setActiveIndex(i)}
                                            onBlur={() => setActiveIndex(null)}
                                            className={`relative flex h-full items-end justify-center gap-[2px] rounded-md outline-none transition ${activeIndex === i ? 'bg-gray-50' : ''}`}
                                        >
                                            {CHART_SERIES.map((series) => (
                                                <div
                                                    key={series.key}
                                                    className="w-[min(24px,30%)] rounded-t-[4px] transition-[height] duration-300"
                                                    style={{
                                                        height: `${(b[series.key] / top) * 100}%`,
                                                        backgroundColor: series.color,
                                                        opacity: b.isFuture ? 0.35 : 1,
                                                    }}
                                                />
                                            ))}
                                            {activeIndex === i && <ChartTooltip bucket={b} align={align} />}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Nhãn trục hoành + số lượt đặt (thay cho trục thứ hai) */}
                    <div className="flex">
                        <div className="w-12 shrink-0" />
                        <div className="grid flex-1 pt-2" style={columns}>
                            {buckets.map((b) => (
                                <div key={b.key} className="px-0.5 text-center leading-tight">
                                    <p className={`text-[11.5px] ${b.isCurrent ? 'font-semibold text-[#146C43]' : b.isFuture ? 'text-gray-400' : 'font-medium text-gray-700'}`}>
                                        {b.label}
                                    </p>
                                    {b.sub && <p className={`text-[10.5px] ${b.isCurrent ? 'text-[#146C43]' : 'text-gray-400'}`}>{b.sub}</p>}
                                    <p className="mt-1 text-[10.5px] text-gray-500 tabular-nums">
                                        {b.isCurrent && <Star className="mr-0.5 inline h-2.5 w-2.5 fill-[#146C43] text-[#146C43]" />}
                                        {b.bookings} lượt
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Tỉ trọng theo môn */}
            <div className="mt-5 grid grid-cols-1 gap-3 rounded-xl bg-[#F7F9FB] px-4 py-3 sm:grid-cols-3">
                {sports.map((s) => {
                    const Icon = SPORT_ICON[s.key];
                    return (
                        <div key={s.key} className="flex items-center gap-2.5">
                            <Icon className="h-5 w-5 text-[#146C43]" />
                            <div className="leading-tight">
                                <p className="text-[11px] font-medium text-gray-600">{s.label}</p>
                                <p className="text-[15px] font-bold text-gray-900">
                                    {formatMillions(s.value, 'M')} ({s.percent}%)
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
};

export default RevenueChartOwner;
