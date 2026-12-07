import { LoaderCircle, RotateCw, WifiOff } from 'lucide-react';
import { useStaffData } from '../context/staffDataContext';

// Dải thông báo trạng thái kết nối tới Backend (đang tải / mất kết nối + nút thử lại)
const ConnectionBannerStaff = () => {
    const { connection, retryConnection } = useStaffData();

    if (connection.status === 'loading') {
        return (
            <div className="mb-4 flex items-center gap-2 rounded-xl bg-white border border-gray-100 px-4 py-3 text-sm text-gray-600 shadow-sm">
                <LoaderCircle className="w-4 h-4 animate-spin text-[#146C43]" /> Đang tải dữ liệu từ máy chủ...
            </div>
        );
    }

    if (connection.status === 'error') {
        return (
            <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <WifiOff className="w-4 h-4 shrink-0" />
                <span className="flex-1 min-w-0">{connection.message}</span>
                <button
                    type="button"
                    onClick={retryConnection}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-red-700 border border-red-200 hover:bg-red-100"
                >
                    <RotateCw className="w-3.5 h-3.5" /> Thử lại
                </button>
            </div>
        );
    }

    return null;
};

export default ConnectionBannerStaff;
