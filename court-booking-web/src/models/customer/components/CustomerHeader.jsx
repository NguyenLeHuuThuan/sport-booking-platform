import { useNavigate } from 'react-router-dom';
import { Bell, ChevronDown } from 'lucide-react';

const CustomerHeader = () => {
    const navigate = useNavigate();

    return (
        <header className="h-20 bg-[#F8FAFC] flex items-center justify-end px-8 sticky top-0 z-10">
            <div className="flex items-center gap-6">
                {/* Nút thông báo có badge số 3 */}
                <button className="relative p-2 text-gray-600 hover:bg-gray-200/60 rounded-full transition">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full">
                        3
                    </span>
                </button>

                {/* Thông tin User - Bấm vào để đến trang Profile */}
                <div
                    onClick={() => navigate('/customer/profile')}
                    className="flex items-center gap-3 cursor-pointer hover:bg-gray-100 p-1.5 rounded-xl transition"
                >
                    <img
                        src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80"
                        alt="Avatar"
                        className="w-9 h-9 rounded-full object-cover border border-gray-200"
                    />
                    <div className="text-left hidden sm:block">
                        <p className="text-sm font-semibold text-gray-800 leading-tight">Nguyễn Văn Minh</p>
                        <p className="text-xs text-gray-500">Thành viên Vàng</p>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                </div>
            </div>
        </header>
    );
};

export default CustomerHeader;