import { useState, useEffect } from 'react';
import {
    X,
    Clock,
    Info,
    Phone,
    MapPin,
    Ban,
    CheckCircle2,
    FileText,
    MessageSquare,
    PauseCircle,
    AlertTriangle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const QUICK_REJECT_REASONS = [
    'Thiếu hoặc chưa rõ giấy phép kinh doanh / PCCC',
    'Thông tin giá sân hoặc giờ mở cửa chưa hợp lệ',
    'Địa chỉ cơ sở sân chưa khớp với hồ sơ đăng ký',
];

const formatCurrency = (val) => {
    if (val === null || val === undefined) return '0đ';
    return `${Number(val).toLocaleString('vi-VN')}đ`;
};

const ApprovalDetailDrawerAdmin = ({
    facility,
    submitting = false,
    onClose,
    onApprove,
    onReject,
    onSuspend,
}) => {
    const navigate = useNavigate();
    const [decisionMode, setDecisionMode] = useState(null); // null | 'reject' | 'suspend'
    const [reasonText, setReasonText] = useState('');
    const [reasonError, setReasonError] = useState('');

    useEffect(() => {
        setDecisionMode(null);
        setReasonText('');
        setReasonError('');
    }, [facility?.id]);

    if (!facility) return null;

    const handleConfirmDecision = () => {
        const trimmed = reasonText.trim();
        if (!trimmed) {
            setReasonError('Vui lòng nhập lý do để thông báo cho chủ sân.');
            return;
        }
        setReasonError('');
        if (decisionMode === 'reject') {
            onReject(facility, trimmed);
        } else if (decisionMode === 'suspend') {
            onSuspend(facility, trimmed);
        }
    };

    return (
        <aside className="bg-white rounded-3xl border border-gray-200/80 shadow-lg p-6 sticky top-24 flex flex-col justify-between animate-fadeIn">
            <div>
                {/* 1. Header Mã hồ sơ + Badge trạng thái + Nút Đóng (X) */}
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="bg-[#146C43] text-white text-[11px] font-bold px-2.5 py-1 rounded-lg">
                            {facility.code}
                        </span>
                        <span className="bg-[#EEF2F6] text-gray-600 text-[11px] font-semibold px-2.5 py-1 rounded-lg">
                            {facility.reviewStageText}
                        </span>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        title="Đóng chi tiết"
                        className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition shrink-0"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Tên cụm sân & Giờ hoạt động */}
                <h2 className="text-xl font-extrabold text-gray-900 tracking-tight mb-1">
                    {facility.name}
                </h2>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-gray-100">
                    <p className="text-xs text-gray-500 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gray-400" />
                        <span>Giờ mở cửa: {facility.openHours}</span>
                    </p>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/chat')}
                        className="text-xs font-bold text-[#146C43] hover:underline flex items-center gap-1"
                    >
                        <MessageSquare className="w-3.5 h-3.5" />
                        <span>Nhắn tin chủ sân</span>
                    </button>
                </div>

                {/* Lý do từ chối / tạm ngưng nếu có */}
                {facility.lyDoTuChoi && (
                    <div className="mt-4 bg-red-50 border border-red-100 rounded-2xl p-3.5 flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div className="text-xs text-red-700">
                            <p className="font-bold mb-0.5">
                                {facility.status === 'suspended'
                                    ? 'Lý do tạm ngưng:'
                                    : 'Lý do từ chối trước đó:'}
                            </p>
                            <p>{facility.lyDoTuChoi}</p>
                        </div>
                    </div>
                )}

                {/* 2. Tiêu đề nhóm Thông tin chung cơ sở */}
                <div className="flex items-center gap-2 mt-5 mb-3">
                    <Info className="w-4 h-4 text-[#146C43]" />
                    <h3 className="text-sm font-bold text-gray-900">
                        Thông tin chung cơ sở
                    </h3>
                </div>

                {/* 3. Khối nền xám chứa chi tiết chủ sở hữu, địa chỉ, bộ môn, giá */}
                <div className="bg-[#F2F6FA] rounded-2xl p-4 space-y-4">
                    {/* Chủ cơ sở & SĐT */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                                Chủ cơ sở
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-gray-900">
                                {facility.ownerName}
                            </p>
                            {facility.ownerEmail && (
                                <p className="text-[11px] text-gray-500 truncate">
                                    {facility.ownerEmail}
                                </p>
                            )}
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                                Số điện thoại liên hệ
                            </p>
                            <p className="text-xs sm:text-sm font-bold text-[#146C43] flex items-center gap-1.5">
                                <span>{facility.ownerPhone}</span>
                                <Phone className="w-3.5 h-3.5" />
                            </p>
                        </div>
                    </div>

                    {/* Địa chỉ hoạt động */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            Địa chỉ hoạt động
                        </p>
                        <p className="text-xs font-medium text-gray-700 leading-relaxed flex items-start gap-1.5">
                            <MapPin className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                            <span>{facility.fullAddress}</span>
                        </p>
                    </div>

                    {/* Giấy phép kinh doanh */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">
                            Giấy phép kinh doanh
                        </p>
                        <div className="bg-white rounded-xl px-3 py-2 border border-gray-200/60 flex items-center gap-2 text-xs">
                            <FileText className="w-4 h-4 text-[#146C43] shrink-0" />
                            <span className="font-semibold text-gray-800 truncate">
                                {facility.giayPhepKinhDoanh || 'Chưa tải lên giấy phép'}
                            </span>
                        </div>
                    </div>

                    {/* Loại hình thể thao đăng ký */}
                    <div>
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                            Loại hình thể thao đăng ký
                        </p>
                        <div className="flex flex-wrap gap-2">
                            {(facility.registeredSports || []).length > 0 ? (
                                facility.registeredSports.map((sport, idx) => (
                                    <span
                                        key={idx}
                                        className="bg-[#E3EBF3] text-gray-800 text-[11px] font-semibold px-3 py-1 rounded-lg flex items-center gap-1.5"
                                    >
                                        <span>{sport.icon}</span>
                                        <span>{sport.label}</span>
                                    </span>
                                ))
                            ) : (
                                <span className="text-xs text-gray-400">
                                    Chưa đăng ký sân con
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Thẻ trắng: Khung giá niêm yết & Số lượng sân */}
                    <div className="bg-white rounded-xl p-3.5 border border-gray-200/60 flex items-center justify-between gap-2">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                                Khung giá tham khảo
                            </p>
                            <p className="text-sm sm:text-base font-extrabold text-[#146C43]">
                                {facility.priceRange}{' '}
                                <span className="text-xs font-normal text-gray-400">
                                    / giờ
                                </span>
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-0.5">
                                Quy mô
                            </p>
                            <p className="text-xs font-bold text-gray-800">
                                {facility.courtCount} sân con
                            </p>
                        </div>
                    </div>

                    {/* Danh sách sân con */}
                    {(facility.courts || []).length > 0 && (
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                                Danh sách sân con ({facility.courts.length})
                            </p>
                            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                                {facility.courts.map((c) => (
                                    <div
                                        key={c.maSan}
                                        className="bg-white rounded-xl px-3 py-2 border border-gray-200/60 flex items-center justify-between text-xs"
                                    >
                                        <div className="min-w-0">
                                            <p className="font-bold text-gray-800 truncate">
                                                {c.tenSan}
                                            </p>
                                            <p className="text-[11px] text-gray-400 truncate">
                                                {c.monTheThao}
                                            </p>
                                        </div>
                                        <span className="font-bold text-[#146C43] shrink-0 ml-2">
                                            {formatCurrency(c.giaThueThamKhao)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Form nhập lý do từ chối / tạm ngưng */}
                {decisionMode && (
                    <div className="mt-4 p-4 rounded-2xl bg-red-50/70 border border-red-200 space-y-2.5">
                        <p className="text-xs font-bold text-red-700">
                            {decisionMode === 'reject'
                                ? 'Nhập lý do từ chối & yêu cầu bổ sung:'
                                : 'Nhập lý do tạm ngưng cơ sở:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                            {QUICK_REJECT_REASONS.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => {
                                        setReasonText(preset);
                                        setReasonError('');
                                    }}
                                    className="text-[10px] font-medium bg-white border border-red-200 text-red-700 px-2.5 py-1 rounded-full hover:bg-red-100 transition"
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>
                        <textarea
                            rows={2}
                            value={reasonText}
                            onChange={(e) => {
                                setReasonText(e.target.value);
                                setReasonError('');
                            }}
                            placeholder="Nhập lý do cụ thể gửi về cho chủ sân..."
                            className="w-full bg-white border border-red-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-400 resize-none"
                        />
                        {reasonError && (
                            <p className="text-[11px] font-semibold text-red-600">
                                {reasonError}
                            </p>
                        )}
                        <div className="flex items-center justify-end gap-2">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setDecisionMode(null)}
                                className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:bg-white rounded-lg transition"
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleConfirmDecision}
                                className="px-3.5 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-lg transition disabled:opacity-50"
                            >
                                {submitting ? 'Đang xử lý...' : 'Xác nhận'}
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 4. Các nút hành động theo trạng thái */}
            <div className="grid grid-cols-12 gap-3 pt-6 mt-6 border-t border-gray-100">
                {facility.status === 'pending' && (
                    <>
                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => setDecisionMode('reject')}
                            className="col-span-5 bg-[#FADBD8] hover:bg-[#f5c6c2] text-[#C0392B] text-xs font-bold py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition text-center leading-tight disabled:opacity-50"
                        >
                            <Ban className="w-4 h-4 shrink-0" />
                            <span>Từ chối & Yêu cầu sửa</span>
                        </button>

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={() => onApprove(facility)}
                            className="col-span-7 bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-xs leading-tight disabled:opacity-50"
                        >
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                            <span>
                                {submitting ? 'Đang duyệt...' : 'Phê duyệt & Phát hành sân'}
                            </span>
                        </button>
                    </>
                )}

                {facility.status === 'approved' && (
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => setDecisionMode('suspend')}
                        className="col-span-12 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition disabled:opacity-50"
                    >
                        <PauseCircle className="w-4 h-4 shrink-0" />
                        <span>Tạm ngưng hoạt động cơ sở này</span>
                    </button>
                )}

                {(facility.status === 'rejected' || facility.status === 'suspended') && (
                    <button
                        type="button"
                        disabled={submitting}
                        onClick={() => onApprove(facility)}
                        className="col-span-12 bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition shadow-xs disabled:opacity-50"
                    >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>
                            {submitting ? 'Đang xử lý...' : 'Phê duyệt & Kích hoạt lại cơ sở'}
                        </span>
                    </button>
                )}
            </div>
        </aside>
    );
};

export default ApprovalDetailDrawerAdmin;
