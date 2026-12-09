import { useState } from 'react';
import {
    AlertTriangle,
    Flag,
    Image as ImageIcon,
    MessageSquareOff,
    Ban,
    Trash2,
    CheckCircle2,
    Eye,
    X,
} from 'lucide-react';

const CommunityReportCardAdmin = ({ report, onAction }) => {
    const [previewImage, setPreviewImage] = useState(null);

    const isHighSeverity = report.severity === 'high';

    return (
        <>
            <div className="bg-white rounded-3xl border border-gray-200/70 shadow-2xs hover:shadow-sm transition-all p-5 sm:p-6">
                {/* 1. HEADER THẺ: Mức độ cảnh báo + Người báo cáo vs Đối tượng bị tố cáo */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                    {/* Bên trái: Badge mức độ + Thời gian + Chủ đề */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <span
                            className={`text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wide flex items-center gap-1.5 ${isHighSeverity
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-indigo-100 text-indigo-700'
                                }`}
                        >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {report.severityLabel}
                        </span>

                        <span className="text-xs text-gray-400 font-medium">
                            • {report.timeAgo}
                        </span>

                        <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-semibold px-2.5 py-0.5 rounded-lg">
                            {report.topicTag}
                        </span>
                    </div>

                    {/* Bên phải: Tóm tắt Người báo cáo -> Bị tố cáo */}
                    <div className="flex flex-wrap items-center gap-2 text-xs bg-[#F8FAFC] px-3.5 py-2 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-[#E8F5E9] text-[#146C43] font-bold text-[10px] flex items-center justify-center">
                                {report.reporterInitials}
                            </span>
                            <span className="font-bold text-gray-800">{report.reporterName}</span>
                            <span className="text-gray-400">({report.reporterTrust})</span>
                        </div>

                        <span className="text-gray-300 font-bold">→</span>

                        <div className="flex items-center gap-1.5">
                            <Flag className="w-3.5 h-3.5 text-red-500" />
                            <span className="text-gray-500">Bị tố cáo:</span>
                            <span className="font-bold text-red-600">{report.accusedName}</span>
                            <span className="bg-gray-200/70 text-gray-600 text-[10px] font-bold px-1.5 py-0.5 rounded">
                                {report.accusedId}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. THÂN THẺ: Nội dung trích dẫn & Mô tả (8/12) + Bằng chứng đính kèm (4/12) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 py-4 items-stretch">
                    {/* Cột trái: Nội dung vi phạm + Lý do báo cáo */}
                    <div className="lg:col-span-8 flex flex-col justify-between bg-[#F4F7FB] rounded-2xl p-4 sm:p-5 space-y-3.5">
                        <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                                    Nội dung bị báo cáo ({report.postCode})
                                </span>
                                <span className="bg-white text-gray-700 border border-gray-200/80 text-[11px] font-bold px-2.5 py-0.5 rounded-md">
                                    {report.reasonCategory}
                                </span>
                            </div>

                            <blockquote className="bg-white rounded-xl p-3.5 border-l-4 border-red-400 text-xs sm:text-sm italic text-gray-800 leading-relaxed shadow-2xs">
                                “{report.quotedContent}”
                            </blockquote>
                        </div>

                        <div className="text-xs text-gray-600 leading-relaxed pt-1">
                            <strong className="text-gray-900">Mô tả từ người báo cáo: </strong>
                            {report.reporterNote}
                        </div>
                    </div>

                    {/* Cột phải: Bằng chứng hình ảnh hoặc Nhật ký lịch sử */}
                    <div className="lg:col-span-4 bg-[#F8FAFC] border border-gray-100 rounded-2xl p-4 flex flex-col justify-between">
                        {report.evidences && report.evidences.length > 0 ? (
                            <div>
                                <p className="text-[11px] font-bold text-gray-500 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                                    <ImageIcon className="w-3.5 h-3.5 text-[#146C43]" />
                                    <span>Bằng chứng đính kèm ({report.evidences.length})</span>
                                </p>

                                <div className="grid grid-cols-2 gap-2.5">
                                    {report.evidences.map((imgUrl, idx) => (
                                        <div
                                            key={idx}
                                            onClick={() => setPreviewImage(imgUrl)}
                                            className="relative h-24 rounded-xl overflow-hidden border border-gray-200 cursor-pointer group"
                                        >
                                            <img
                                                src={imgUrl}
                                                alt={`Bằng chứng ${idx + 1}`}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                            <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                                                <Eye className="w-4 h-4" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-center py-4 px-2">
                                <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2">
                                    <MessageSquareOff className="w-5 h-5" />
                                </div>
                                <p className="text-xs font-bold text-gray-800">
                                    {report.historyLogTitle || 'Nhật ký vi phạm'}
                                </p>
                                <p className="text-[11px] text-gray-500 mt-0.5">
                                    {report.historyLogSub || 'Chưa có hình ảnh đính kèm'}
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* 3. FOOTER THẺ: Hàng nút xử lý ngang gọn gàng */}
                <div className="pt-3.5 border-t border-gray-100 flex flex-wrap items-center justify-end gap-2.5">
                    <button
                        type="button"
                        onClick={() => onAction(report.id, 'ignore')}
                        className="bg-gray-100 hover:bg-gray-200/80 text-gray-700 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
                    >
                        <CheckCircle2 className="w-3.5 h-3.5 text-gray-500" />
                        <span>Bỏ qua báo cáo (Giữ bài)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onAction(report.id, 'delete')}
                        className="bg-[#E3EBF6] hover:bg-indigo-100 text-indigo-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
                    >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Xóa bài & Cảnh cáo</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => onAction(report.id, 'ban')}
                        className="bg-[#C0392B] hover:bg-[#a93226] text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition shadow-2xs"
                    >
                        <Ban className="w-3.5 h-3.5" />
                        <span>Cấm đăng bài 7 ngày</span>
                    </button>
                </div>
            </div>

            {/* Modal phóng to ảnh bằng chứng khi click */}
            {previewImage && (
                <div
                    onClick={() => setPreviewImage(null)}
                    className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="relative max-w-2xl w-full bg-white rounded-2xl p-2 shadow-2xl"
                    >
                        <button
                            onClick={() => setPreviewImage(null)}
                            className="absolute -top-3 -right-3 w-8 h-8 bg-gray-900 text-white rounded-full flex items-center justify-center shadow-md"
                        >
                            <X className="w-4 h-4" />
                        </button>
                        <img
                            src={previewImage}
                            alt="Phóng to bằng chứng"
                            className="w-full max-h-[80vh] object-contain rounded-xl"
                        />
                    </div>
                </div>
            )}
        </>
    );
};

export default CommunityReportCardAdmin;