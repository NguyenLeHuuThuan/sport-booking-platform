import React, { useState } from 'react';
import { Zap, ArrowRight } from 'lucide-react';

const PERIOD_TABS = ['Ngày', 'Tuần', 'Tháng', 'Năm'];

const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];

const DashboardChartAdmin = () => {
    const [selectedPeriod, setSelectedPeriod] = useState('Tháng');

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between h-full">
            <div>
                {/* Header Tiêu đề + Bộ chuyển chu kỳ */}
                <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div>
                        <h3 className="text-lg font-extrabold text-gray-900 leading-snug">
                            Lưu lượng Đặt sân & Đăng ký mới (2024)
                        </h3>
                        <p className="text-xs text-gray-500 mt-1">
                            So sánh lượt hoàn tất đơn đặt và tài khoản mở mới theo từng chu kỳ
                        </p>
                    </div>

                    <div className="bg-[#F2F6FA] p-1 rounded-xl inline-flex items-center gap-1">
                        {PERIOD_TABS.map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setSelectedPeriod(tab)}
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
                        viewBox="0 0 600 230"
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
                        <path
                            d="M 10 175 C 60 155, 95 110, 145 110 C 195 110, 220 155, 265 150 C 310 145, 345 45, 395 45 C 445 45, 465 105, 505 105 C 540 105, 560 22, 578 22 C 588 22, 593 48, 596 65 L 596 215 L 10 215 Z"
                            fill="url(#bookingAreaGrad)"
                        />

                        {/* Đường phụ: Tài khoản đăng ký mới */}
                        <path
                            d="M 10 192 C 55 175, 95 175, 145 182 C 195 188, 225 152, 275 152 C 325 152, 355 166, 405 160 C 455 154, 515 112, 596 105"
                            fill="none"
                            stroke="#64748B"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                        />

                        {/* Đường chính: Lượt đặt sân (Bookings) */}
                        <path
                            d="M 10 175 C 60 155, 95 110, 145 110 C 195 110, 220 155, 265 150 C 310 145, 345 45, 395 45 C 445 45, 465 105, 505 105 C 540 105, 560 22, 578 22 C 588 22, 593 48, 596 65"
                            fill="none"
                            stroke="#146C43"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                        />

                        {/* Các điểm nhấn (Nodes) ở T9, T11, T12 */}
                        <circle
                            cx="442"
                            cy="75"
                            r="4.5"
                            fill="#146C43"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                        />
                        <circle
                            cx="548"
                            cy="64"
                            r="4.5"
                            fill="#146C43"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                        />
                        <circle
                            cx="596"
                            cy="65"
                            r="4.5"
                            fill="#146C43"
                            stroke="#FFFFFF"
                            strokeWidth="2"
                        />
                    </svg>

                    {/* Trục hoành T1 -> T12 */}
                    <div className="grid grid-cols-12 text-center mt-2">
                        {MONTHS.map((m) => (
                            <span
                                key={m}
                                className={`text-[11px] font-bold ${m === 'T11' || m === 'T12'
                                        ? 'text-[#146C43]'
                                        : 'text-gray-400'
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
                            Khung giờ vàng tải cao nhất: 17:30 - 21:00
                        </p>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                            Chiếm 68.4% tổng số booking đặt qua ứng dụng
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