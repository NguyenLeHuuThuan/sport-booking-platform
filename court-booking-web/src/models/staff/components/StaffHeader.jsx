import { Link } from 'react-router-dom';
import { MessageSquareText, Sprout, User } from 'lucide-react';
import NotificationMenuStaff from './NotificationMenuStaff';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { STAFF_PATHS } from '../routes/staffPaths';
import { formatShiftLabel, getStaffShift } from '../services/operationsServiceStaff';

const StaffHeader = () => {
    const { staff, conversations } = useStaffData();
    const now = useNow(60000);
    const shift = getStaffShift(staff, now);
    const hasUnreadMessage = conversations.some((c) => c.unread > 0);

    return (
        <header className="h-16 bg-white border-b border-gray-100 px-6 flex items-center justify-between fixed top-0 left-0 right-0 z-30">
            {/* Thương hiệu + tên phân hệ */}
            <div className="flex items-center gap-5">
                <Link to={STAFF_PATHS.schedule} className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-[#146C43] text-white flex items-center justify-center shadow-sm">
                        <Sprout className="w-5 h-5" />
                    </div>
                    <div className="leading-tight">
                        <p className="text-[17px] font-semibold text-[#146C43]">SportHub</p>
                        <p className="text-[10px] font-bold text-gray-700 uppercase tracking-wider">Operations Suite</p>
                    </div>
                </Link>
                <div className="h-9 w-px bg-gray-200 hidden md:block" />
                <div className="leading-tight hidden md:block">
                    <p className="text-sm font-semibold text-gray-900">SportHub Staff</p>
                    <p className="text-xs text-gray-600">Phân hệ Vận hành &amp; Lễ tân</p>
                </div>
            </div>

            {/* Thông báo, tin nhắn, thông tin ca làm */}
            <div className="flex items-center gap-3">
                <NotificationMenuStaff />
                <Link
                    to={STAFF_PATHS.support}
                    title="Tin nhắn hỗ trợ khách hàng"
                    className="relative p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
                >
                    <MessageSquareText className="w-5 h-5" />
                    {hasUnreadMessage && (
                        <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#22A55B] border-2 border-white rounded-full" />
                    )}
                </Link>

                <div className="h-8 w-px bg-gray-200 mx-1" />

                <Link to={STAFF_PATHS.profile} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 hover:bg-gray-50 transition">
                    <div className="w-10 h-10 rounded-full bg-[#146C43] text-white flex items-center justify-center">
                        <User className="w-5 h-5" />
                    </div>
                    <div className="leading-tight hidden sm:block">
                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold text-gray-900">{staff.name}</span>
                            {staff.code && (
                                <span className="text-[10px] font-medium text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded">{staff.code}</span>
                            )}
                        </div>
                        <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="w-2 h-2 rounded-full bg-[#22A55B]" />
                            <span className="text-xs text-gray-700">{formatShiftLabel(shift)}</span>
                        </div>
                    </div>
                </Link>
            </div>
        </header>
    );
};

export default StaffHeader;
