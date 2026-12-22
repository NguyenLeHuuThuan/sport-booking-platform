import { useMemo } from 'react';
import { Zap, ArrowRight } from 'lucide-react';

const PERIOD_TABS = ['Ngày', 'Tuần', 'Tháng', 'Năm'];

// Hàm nội suy tạo đường cong mượt (smooth bezier) cho SVG
const buildSmoothPath = (points) => {
    if (points.length === 0) return '';
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i];
        const p1 = points[i + 1];
        const cx = (p0.x + p1.x) / 2;
        d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
};

const DashboardChartAdmin = ({
    selectedPeriod,
    onPeriodChange,
    chartData = [],
    peakHour = { timeRange: '17:30 - 21:00', percentage: 0 },
    year = new Date().getFullYear(),
}) => {
    const svgWidth = 600;
    const svgHeight = 215;
    const padX = 16;
    const padTop = 20;
    const padBottom = 10;

    const { bookingPath, bookingAreaPath, accountPath, bookingPoints, labels } = useMemo(() => {
        const safeData = chartData.length > 0
            ? chartData
            : Array.from({ length: 12 }, (_, i) => ({ label: `T${i + 1}`, bookings: 0, newAccounts: 0 }));

        const maxVal = Math.max(
            1,
            ...safeData.map((d) => Math.max(d.bookings || 0, d.newAccounts || 0))
        );

        const stepX = safeData.length > 1
            ? (svgWidth - padX * 2) / (safeData.length - 1)
            : 0;

        const mapPoint = (val, idx) => ({
            x: padX + idx * stepX,
            y: svgHeight - padBottom - ((val || 0) / maxVal) * (svgHeight - padTop - padBottom),
        });

        const bPoints = safeData.map((d, i) => mapPoint(d.bookings, i));
        const aPoints = safeData.map((d, i) => mapPoint(d.newAccounts, i));

        const bPath = buildSmoothPath(bPoints);
        const aPath = buildSmoothPath(aPoints);

        const bArea = bPoints.length > 0
            ? `${bPath} L ${bPoints[bPoints.length - 1].x} ${svgHeight} L ${bPoints[0].x} ${svgHeight} Z`
            : '';

        return {
            bookingPath: bPath,
            bookingAreaPath: bArea,
            accountPath: aPath,
            bookingPoints: bPoints,
            labels: safeData.map((d) => d.label),
        };
    }, [chartData]);

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between h-full">
            <div>
                {/* Header Tiêu đề + Bộ chuyển chu kỳ */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                            Lưu lượng Đặt sân & Đăng ký mới ({year})
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            So sánh lượt hoàn tất đơn đặt và tài khoản mở mới theo từng chu kỳ
                        </p>
                    </div>

                    <div className="bg-[#F2F6FA] p-1 rounded-xl inline-flex items-center gap-1">
                        {PERIOD_TABS.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => onPeriodChange(tab)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${selectedPeriod === tab
                                        ? 'bg-[#146C43] text-white shadow-2xs'
                                        : 'text-gray-600 hover:text-gray-900'
                                    }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chú thích 2 đường biểu đồ */}
                <div className="flex flex-wrap items-center gap-6 text-xs mb-6">
                    <div className="flex items-center gap-2 font-bold text-gray-800">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#146C43]"></span>
                        <span>Lượt đặt sân (Bookings)</span>
                    </div>
                    <div className="flex items-center gap-2 font-medium text-gray-500">
                        <span className="w-2.5 h-2.5 rounded-full bg-slate-300"></span>
                        <span>Tài khoản đăng ký mới</span>
                    </div>
                </div>

                {/* Khu vực Đồ thị đường cong SVG */}
                <div className="relative w-full pt-2 pb-4">
                    <svg
                        viewBox={`0 0 ${svgWidth} 230`}
                        className="w-full h-56 overflow-visible"
                        preserveAspectRatio="none"
                    >
                        <defs>
                            <linearGradient id="bookingAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor="#146C43" stopOpacity="0.24" />
                                <stop offset="100%" stopColor="#146C43" stopOpacity="0.01" />
                            </linearGradient>
                        </defs>

                        {/* Vùng tô bóng gradient dưới đường Bookings */}
                        {bookingAreaPath && (
                            <path d={bookingAreaPath} fill="url(#bookingAreaGrad)" />
                        )}

                        {/* Đường phụ: Tài khoản đăng ký mới */}
                        {accountPath && (
                            <path
                                d={accountPath}
                                fill="none"
                                stroke="#64748B"
                                strokeWidth="2.2"
                                strokeLinecap="round"
                            />
                        )}

                        {/* Đường chính: Lượt đặt sân (Bookings) */}
                        {bookingPath && (
                            <path
                                d={bookingPath}
                                fill="none"
                                stroke="#146C43"
                                strokeWidth="3.2"
                                strokeLinecap="round"
                            />
                        )}

                        {/* Các điểm nhấn (Nodes) ở các tháng cuối */}
                        {bookingPoints.slice(-3).map((pt, idx) => (
                            <circle
                                key={idx}
                                cx={pt.x}
                                cy={pt.y}
                                r="4.5"
                                fill="#146C43"
                                stroke="#FFFFFF"
                                strokeWidth="2"
                            />
                        ))}
                    </svg>

                    {/* Trục hoành T1 -> T12 */}
                    <div
                        className="grid text-center mt-2"
                        style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}
                    >
                        {labels.map((m, idx) => (
                            <span
                                key={m}
                                className={`text-[11px] font-bold ${idx >= labels.length - 2 ? 'text-[#146C43]' : 'text-gray-400'
                                    }`}
                            >
                                {m}
                            </span>
                        ))}
                    </div>
                </div>
            </div>

            {/* Footer Insight: Khung giờ vàng tải cao nhất */}
            <div className="bg-[#EEF3FA] rounded-2xl p-4 mt-4">
                <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-white text-[#146C43] flex items-center justify-center shrink-0 shadow-2xs">
                        <Zap className="w-4 h-4" />
                    </div>
                    <div>
                        <p className="text-xs font-extrabold text-gray-900">
                            Khung giờ vàng tải cao nhất: {peakHour.timeRange}
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                            Chiếm {peakHour.percentage}% tổng số booking đặt qua ứng dụng
                        </p>
                        <button
                            type="button"
                            className="text-xs font-bold text-[#146C43] hover:underline inline-flex items-center gap-1 mt-2"
                        >
                            <span>Xem biểu đồ chuyên sâu</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardChartAdmin;