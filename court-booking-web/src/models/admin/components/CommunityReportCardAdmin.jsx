import {
    AlertTriangle,
    User,
    Calendar,
    Ban,
    Trash2,
    CheckCircle,
    Image as ImageIcon,
} from 'lucide-react';

const formatDateTime = (value) => {
    if (!value) return 'Chưa có thông tin';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('vi-VN');
};

const CommunityReportCardAdmin = ({ report, onAction, disabled = false }) => {
    const {
        maBaoCao,
        lyDoViPham,
        moTaChiTiet,
        bangChungHinhAnh,
        maBaiDang,
        tieuDeBaiDang,
        noiDungBaiDang,
        monTheThao,
        trangThaiBaiDang,
        ngayDangBai,
        tenDangNhapBaoCao,
        tenDangNhapBiToCao,
    } = report;

    return (
        <div className="bg-white rounded-3xl border border-gray-200/80 p-6 shadow-2xs space-y-5">
            {/* Header thẻ báo cáo */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                        <AlertTriangle className="w-5 h-5" />
                    </div>
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full">
                                {lyDoViPham || 'Vi phạm'}
                            </span>
                            <span className="text-xs font-bold text-gray-500">
                                Mã BC: {maBaoCao}
                            </span>
                            {maBaiDang && (
                                <span className="text-xs font-bold text-gray-500">
                                    • Bài: {maBaiDang}
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-gray-500 mt-1.5 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                                <User className="w-3.5 h-3.5" />
                                Người tố cáo:{' '}
                                <strong className="text-gray-800">
                                    {tenDangNhapBaoCao || 'Ẩn danh'}
                                </strong>
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <User className="w-3.5 h-3.5 text-red-500" />
                                Chủ bài viết:{' '}
                                <strong className="text-gray-800">
                                    {tenDangNhapBiToCao || 'Không rõ'}
                                </strong>
                            </span>
                        </p>
                    </div>
                </div>

                {trangThaiBaiDang && (
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
                        Trạng thái bài: {trangThaiBaiDang}
                    </span>
                )}
            </div>

            {/* Nội dung bài đăng bị báo cáo */}
            <div className="bg-gray-50 border border-gray-200/70 rounded-2xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-sm font-bold text-gray-900">
                        {tieuDeBaiDang || 'Không có tiêu đề'}
                    </h4>
                    <div className="flex items-center gap-2 text-[11px] text-gray-500">
                        {monTheThao && (
                            <span className="px-2 py-0.5 rounded-full bg-[#E8F5E9] text-[#146C43] font-bold">
                                {monTheThao}
                            </span>
                        )}
                        <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {formatDateTime(ngayDangBai)}
                        </span>
                    </div>
                </div>
                <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">
                    {noiDungBaiDang || 'Không có nội dung bài đăng.'}
                </p>
            </div>

            {/* Mô tả chi tiết & Bằng chứng */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gray-100 bg-red-50/30 p-3.5">
                    <p className="text-[11px] font-bold text-gray-500 uppercase mb-1">
                        Mô tả từ người báo cáo
                    </p>
                    <p className="text-xs text-gray-700 leading-relaxed">
                        {moTaChiTiet || 'Không có mô tả chi tiết.'}
                    </p>
                </div>

                {bangChungHinhAnh && (
                    <div className="rounded-2xl border border-gray-100 bg-gray-50 p-3.5">
                        <p className="text-[11px] font-bold text-gray-500 uppercase mb-2 flex items-center gap-1.5">
                            <ImageIcon className="w-3.5 h-3.5" />
                            Bằng chứng hình ảnh
                        </p>
                        <a
                            href={bangChungHinhAnh}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block"
                        >
                            <img
                                src={bangChungHinhAnh}
                                alt="Bằng chứng vi phạm"
                                className="h-24 w-auto rounded-xl object-cover border border-gray-200 hover:opacity-90 transition"
                            />
                        </a>
                    </div>
                )}
            </div>

            {/* 3 nút xử lý */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
                <button
                    disabled={disabled}
                    onClick={() => onAction(maBaoCao, 'IGNORE')}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-gray-200 text-gray-700 hover:bg-gray-50 transition inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Bỏ qua báo cáo (Giữ bài)
                </button>

                <button
                    disabled={disabled}
                    onClick={() => onAction(maBaoCao, 'DELETE_AND_WARN')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-500 text-white hover:bg-amber-600 transition inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa bài &amp; Cảnh cáo
                </button>

                <button
                    disabled={disabled}
                    onClick={() => onAction(maBaoCao, 'BAN_7_DAYS')}
                    className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                >
                    <Ban className="w-3.5 h-3.5" />
                    Cấm đăng bài 7 ngày
                </button>
            </div>
        </div>
    );
};

export default CommunityReportCardAdmin;