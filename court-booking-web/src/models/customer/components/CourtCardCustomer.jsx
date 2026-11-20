import { Star, MapPin, Navigation, ChevronRight } from 'lucide-react';

const CourtCard = ({ court }) => {
    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
            {/* Phần hình ảnh + Badges đè lên ảnh */}
            <div className="relative h-48 w-full">
                <img
                    src={court.image}
                    alt={court.name}
                    className="w-full h-full object-cover"
                />

                {/* Badge góc trên bên trái */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
                        {court.sportType}
                    </span>
                    <span className="bg-[#146C43] text-white text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse"></span>
                        Đang mở cửa
                    </span>
                </div>

                {/* Badge khoảng cách góc dưới bên trái */}
                <div className="absolute bottom-3 left-3">
                    <span className="bg-black/65 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Navigation className="w-3 h-3 text-green-400" />
                        {court.distance}
                    </span>
                </div>
            </div>

            {/* Phần nội dung thông tin sân */}
            <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                    {/* Đánh giá sao */}
                    <div className="flex items-center gap-1.5 text-xs mb-1.5">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-gray-800">{court.rating}</span>
                        <span className="text-gray-400">({court.reviews} đánh giá)</span>
                    </div>

                    {/* Tên cụm sân */}
                    <h3 className="text-base font-bold text-gray-900 line-clamp-1 mb-1">
                        {court.name}
                    </h3>

                    {/* Địa chỉ */}
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-3.5">
                        <MapPin className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                        <span className="truncate">{court.address}</span>
                    </p>

                    {/* Danh sách tiện ích (Tags) */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                        {court.amenities.map((item, idx) => (
                            <span
                                key={idx}
                                className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md"
                            >
                                {item}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Giá thuê & Nút hành động */}
                <div className="pt-3 border-t border-gray-100">
                    <p className="text-[11px] text-gray-400 mb-0.5">Giá thuê chỉ từ</p>
                    <div className="flex items-baseline gap-1 mb-3.5">
                        <span className="text-lg font-extrabold text-[#146C43]">
                            {court.priceRange}
                        </span>
                        <span className="text-xs text-gray-400">/giờ</span>
                    </div>

                    <button className="w-full bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1 transition-colors">
                        <span>Xem chi tiết & Đặt sân</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourtCard;