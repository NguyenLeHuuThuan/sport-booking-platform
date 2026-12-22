import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Navigation, ChevronRight } from 'lucide-react';

const DEFAULT_SPORT_IMAGES = {
    'Cầu lông': 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
    'Bóng đá': 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=800&q=80',
    'Pickleball': 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80',
    'Tennis': 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80',
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=800&q=80';

const CourtCard = ({ court }) => {
    const navigate = useNavigate();
    const courtId = court.id || court.maSan;
    // Chuẩn hóa dữ liệu linh hoạt (hỗ trợ cả schema DTO tiếng Anh lẫn Entity tiếng Việt)
    const courtName = court.name || court.tenSan || 'Sân thể thao';
    const sport = court.sportType || court.monTheThao || court.tenLoai || 'Thể thao';
    const address = court.address || court.diaChi || court.facilityAddress || 'Đang cập nhật địa chỉ';
    const distance = court.distance || court.facilityName || court.tenCoSo || 'Khu vực trung tâm';
    const rating = court.rating || 5.0;
    const reviews = court.reviews ?? 10;
    const status = court.status || court.trangThai || 'Trống';

    // Xử lý giá tiền
    const rawPrice = court.price ?? court.giaThueThamKhao;
    const priceDisplay = court.priceRange || (rawPrice ? `${Number(rawPrice).toLocaleString('vi-VN')}đ` : 'Liên hệ');

    // Xử lý hình ảnh
    let imageUrl = court.image || court.hinhAnh;
    if (!imageUrl || (!imageUrl.startsWith('http') && !imageUrl.startsWith('/'))) {
        imageUrl = DEFAULT_SPORT_IMAGES[sport] || DEFAULT_IMAGE;
    }

    // Xử lý tiện ích (amenities)
    let amenitiesList = ['Đang cập nhật'];
    if (Array.isArray(court.amenities) && court.amenities.length > 0) {
        amenitiesList = court.amenities;
    } else if (court.moTa && court.moTa.trim() !== '') {
        amenitiesList = [court.moTa];
    }

    return (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col">
            {/* Phần hình ảnh + Badges đè lên ảnh */}
            <div className="relative h-48 w-full">
                <img
                    src={imageUrl}
                    alt={courtName}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                        // Nếu ảnh bị lỗi hoặc không tải được, tự động chuyển về ảnh dự phòng chất lượng cao
                        e.target.onerror = null;
                        e.target.src = DEFAULT_IMAGE;
                    }}
                />

                {/* Badge góc trên bên trái */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="bg-white/95 backdrop-blur-sm text-gray-800 text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
                        {sport}
                    </span>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm ${status === 'Bảo trì' ? 'bg-amber-600 text-white' : 'bg-[#146C43] text-white'
                        }`}>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse"></span>
                        {status === 'Bảo trì' ? 'Đang bảo trì' : 'Đang hoạt động'}
                    </span>
                </div>

                {/* Badge khoảng cách / cơ sở góc dưới bên trái */}
                <div className="absolute bottom-3 left-3">
                    <span className="bg-black/65 backdrop-blur-sm text-white text-xs font-medium px-2.5 py-1 rounded-lg flex items-center gap-1">
                        <Navigation className="w-3 h-3 text-green-400" />
                        {distance}
                    </span>
                </div>
            </div>

            {/* Phần nội dung thông tin sân */}
            <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                    {/* Đánh giá sao */}
                    <div className="flex items-center gap-1.5 text-xs mb-1.5">
                        <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                        <span className="font-bold text-gray-800">{rating}</span>
                        <span className="text-gray-400">({reviews} đánh giá)</span>
                    </div>

                    {/* Tên sân */}
                    <h3 className="text-base font-bold text-gray-900 line-clamp-1 mb-1" title={courtName}>
                        {courtName}
                    </h3>

                    {/* Địa chỉ */}
                    <p className="text-xs text-gray-500 flex items-center gap-1 mb-3.5">
                        <MapPin className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                        <span className="truncate">{address}</span>
                    </p>

                    {/* Danh sách tiện ích (Tags) */}
                    <div className="flex flex-wrap gap-1.5 mb-5">
                        {amenitiesList.map((item, idx) => (
                            <span
                                key={idx}
                                className="text-[11px] font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md line-clamp-1 max-w-[200px]"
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
                            {priceDisplay}
                        </span>
                        <span className="text-xs text-gray-400">/giờ</span>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate(`/customer/booking/${courtId}`)}
                        className="w-full bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold py-2.5 rounded-xl flex items-center justify-center gap-1 transition-colors cursor-pointer"
                    >
                        <span>Xem chi tiết & Đặt sân</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CourtCard;
