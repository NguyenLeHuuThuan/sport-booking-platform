import { useNavigate } from 'react-router-dom';
import { AlertCircle, MapPin, ArrowRight } from 'lucide-react';

const DashboardUrgentTasksAdmin = ({ pendingFacilities = [], pendingTotal, violationCount = 0 }) => {
    const navigate = useNavigate();
    const displayTotal = pendingTotal ?? pendingFacilities.length;

    return (
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between h-full">
            <div>
                {/* Header Việc cần làm gấp */}
                <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <h3 className="text-lg font-extrabold text-gray-900">
                            Việc cần làm gấp
                        </h3>
                    </div>
                    <span className="bg-red-50 text-red-600 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">
                        {displayTotal} cơ sở mới
                    </span>
                </div>

                <p className="text-xs text-gray-500 leading-relaxed mb-5">
                    Danh sách sân thể thao đang đợi kiểm định thực địa & cấp phép hoạt động
                </p>

                {/* Danh sách các cơ sở chờ duyệt */}
                <div className="space-y-3 mb-6">
                    {pendingFacilities.length === 0 ? (
                        <div className="bg-[#F4F7FB] rounded-2xl p-6 text-center text-xs text-gray-500">
                            Hiện không có cơ sở nào đang chờ duyệt.
                        </div>
                    ) : (
                        pendingFacilities.map((item) => (
                            <div
                                key={item.id}
                                className="bg-[#F4F7FB] hover:bg-[#EDF3FA] rounded-2xl p-3.5 flex items-center justify-between gap-3 transition"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="w-10 h-10 rounded-xl bg-white text-[#146C43] flex items-center justify-center text-base shrink-0 shadow-2xs">
                                        {item.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-xs sm:text-sm font-bold text-gray-900 truncate">
                                            {item.name}
                                        </h4>
                                        <p className="text-[11px] text-gray-500 flex items-start gap-1 mt-0.5 line-clamp-2">
                                            <MapPin className="w-3 h-3 text-gray-400 shrink-0 mt-0.5" />
                                            <span>{item.locationInfo}</span>
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => navigate('/admin')}
                                    className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center gap-1 transition shrink-0 shadow-2xs"
                                >
                                    <span>Duyệt</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Thẻ cảnh báo vi phạm ở dưới cùng */}
            <div className="bg-[#FDECEA] border border-red-200/60 rounded-2xl p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#C0392B] text-white flex items-center justify-center shrink-0">
                        <AlertCircle className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <h4 className="text-xs sm:text-sm font-extrabold text-[#A93226]">
                            {violationCount} phản ánh vi phạm mới
                        </h4>
                        <p className="text-[11px] text-[#922B21] leading-snug mt-0.5">
                            Spam quảng cáo & hành vi gian lận giờ chơi
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => navigate('/admin/community')}
                    className="bg-[#1E293B] hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition shrink-0 leading-tight text-center"
                >
                    Xử lý
                </button>
            </div>
        </div>
    );
};

export default DashboardUrgentTasksAdmin;