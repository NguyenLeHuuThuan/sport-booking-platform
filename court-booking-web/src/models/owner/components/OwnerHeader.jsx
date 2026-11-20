import { Link } from 'react-router-dom';
import { User } from 'lucide-react';
import NotificationMenuOwner from './NotificationMenuOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { OWNER_PATHS } from '../routes/ownerPaths';

const OwnerHeader = () => {
    const { owner, facility } = useOwnerData();

    return (
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between pr-6 fixed top-0 left-0 right-0 z-30">
            {/* Thương hiệu: chiếm đúng bề rộng sidebar, có đường kẻ dọc phân tách */}
            <Link to={OWNER_PATHS.dashboard} className="w-60 shrink-0 h-full flex items-center gap-2.5 px-5 border-r border-gray-100">
                <span className="w-9 h-9 rounded-lg bg-[#146C43] text-white text-lg font-bold flex items-center justify-center shadow-sm">S</span>
                <span className="leading-tight">
                    <span className="block text-[15px] font-bold text-gray-900">SportSlot</span>
                    <span className="block text-[10px] font-bold text-[#146C43] uppercase tracking-wider">Owner Suite</span>
                </span>
            </Link>

            <div className="flex items-center gap-4">
                <NotificationMenuOwner />
                <Link to={OWNER_PATHS.settings} className="flex items-center gap-2.5 rounded-xl px-1.5 py-1 hover:bg-gray-50 transition">
                    <span className="w-9 h-9 rounded-full bg-[#146C43] text-white flex items-center justify-center">
                        <User className="w-[18px] h-[18px]" />
                    </span>
                    <span className="leading-tight hidden sm:block">
                        <span className="block text-sm font-semibold text-gray-900">{owner.name}</span>
                        <span className="block text-[11px] font-medium text-gray-600">{facility.ownerTitle}</span>
                    </span>
                </Link>
            </div>
        </header>
    );
};

export default OwnerHeader;
