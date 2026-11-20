import { useState } from 'react';
import {
  Search, MapPin, Zap, ShieldCheck, Filter, RotateCcw,
  Sun, Sunset, Moon, ArrowUpDown
} from 'lucide-react';
import CourtCard from '../components/CourtCardCustomer';

// Dữ liệu mẫu giống hệt giao diện thiết kế
const MOCK_COURTS = [
  {
    id: 1,
    name: 'Cụm Sân Cầu Lông Dương Gia',
    sportType: 'Cầu lông',
    distance: 'Cách bạn 1.8 km',
    rating: 4.9,
    reviews: 142,
    address: '180 Triều Khúc, Thanh Xuân, Hà Nội',
    amenities: ['Trong nhà', 'Máy lạnh', 'Bãi đỗ ô tô'],
    priceRange: '80.000đ - 140.000đ',
    image: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 2,
    name: 'Sân Vận Động & Bóng Đá Mini A-Sport',
    sportType: 'Bóng đá Mini',
    distance: 'Cách bạn 3.2 km',
    rating: 4.8,
    reviews: 210,
    address: '28 Lê Đức Thọ, Mỹ Đình, Hà Nội',
    amenities: ['Cỏ nhân tạo FIFA', 'Dàn đèn LED cao áp', 'Tắm nước nóng'],
    priceRange: '350.000đ - 650.000đ',
    image: 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 3,
    name: 'Tổ Hợp Pickleball & Tennis Green Club',
    sportType: 'Pickleball & Tennis',
    distance: 'TP. Hồ Chí Minh',
    rating: 5.0,
    reviews: 88,
    address: '10 Mai Chí Thọ, TP. Thủ Đức, TP.HCM',
    amenities: ['Mặt sân Acrylic cao cấp', 'Cho thuê vợt bóng', 'Café Bar'],
    priceRange: '150.000đ - 280.000đ',
    image: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80',
  },
];

const SPORT_CATEGORIES = [
  'Tất cả môn',
  'Cầu lông',
  'Bóng đá (Sân 5, 7, 11)',
  'Pickleball',
  'Tennis',
  'Bóng rổ',
];

const PRICE_RANGES = ['Dưới 150k', '150k - 300k', 'Trên 300k'];

const TIME_SLOTS = [
  { label: 'Sáng', icon: Sun },
  { label: 'Chiều', icon: Sunset },
  { label: 'Tối', icon: Moon },
];

const HomePage = () => {
  // State lưu trữ bộ lọc
  const [selectedSport, setSelectedSport] = useState('Tất cả môn');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const handleResetFilter = () => {
    setSelectedSport('Tất cả môn');
    setSelectedPrice('');
    setSelectedTime('');
    setSearchQuery('');
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* 1. Banner Tiêu đề & Cam kết */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
            Hệ thống 450+ sân vận động đối tác
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Khám phá & Đặt sân thể thao
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tìm kiếm sân đấu hoàn hảo theo môn thể thao, khung giờ vàng và vị trí gần bạn nhất.
          </p>
        </div>

        {/* 2 Huy hiệu cam kết bên phải */}
        <div className="flex items-center gap-3">
          <div className="bg-white border border-gray-200/80 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold text-gray-700 shadow-xs">
            <Zap className="w-4 h-4 text-[#146C43]" />
            <span>Giữ chỗ tức thì 60s</span>
          </div>
          <div className="bg-white border border-gray-200/80 px-3.5 py-2 rounded-xl flex items-center gap-2 text-xs font-semibold text-gray-700 shadow-xs">
            <ShieldCheck className="w-4 h-4 text-[#146C43]" />
            <span>Cam kết giá chuẩn</span>
          </div>
        </div>
      </div>

      {/* 2. Khung Bộ lọc & Tìm kiếm */}
      <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
        {/* Hàng 1: Input tìm kiếm + Select khu vực */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo tên sân, địa chỉ, hoặc từ khóa (vd: Cầu Lông Dương Gia, Sân 7 FIFA...)"
              className="w-full pl-11 pr-4 py-3 bg-[#F8FAFC] border border-gray-200/70 rounded-xl text-sm focus:outline-none focus:border-[#146C43] focus:bg-white transition"
            />
          </div>

          <div className="md:col-span-5 relative">
            <MapPin className="w-4 h-4 text-[#146C43] absolute left-4 top-1/2 -translate-y-1/2" />
            <select className="w-full pl-11 pr-8 py-3 bg-[#F8FAFC] border border-gray-200/70 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:border-[#146C43] appearance-none cursor-pointer">
              <option>Tất cả khu vực (Hà Nội, TP.HCM, Đà Nẵng)</option>
              <option>Đà Nẵng</option>
              <option>Hà Nội</option>
              <option>TP. Hồ Chí Minh</option>
            </select>
          </div>
        </div>

        {/* Hàng 2: Chọn Môn thể thao */}
        <div className="mb-5">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">
            Môn thể thao
          </p>
          <div className="flex flex-wrap gap-2">
            {SPORT_CATEGORIES.map((sport) => {
              const isSelected = selectedSport === sport;
              return (
                <button
                  key={sport}
                  onClick={() => setSelectedSport(sport)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all ${isSelected
                    ? 'bg-[#146C43] text-white shadow-sm'
                    : 'bg-[#F8FAFC] text-gray-600 hover:bg-gray-100 border border-gray-200/60'
                    }`}
                >
                  {sport}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hàng 3: Mức giá + Khung giờ + Nút Áp dụng / Đặt lại */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-2 border-t border-gray-50">
          <div className="flex flex-wrap items-center gap-6">
            {/* Mức giá mỗi giờ */}
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Mức giá mỗi giờ
              </p>
              <div className="flex flex-wrap gap-2">
                {PRICE_RANGES.map((price) => (
                  <button
                    key={price}
                    onClick={() => setSelectedPrice(price === selectedPrice ? '' : price)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition ${selectedPrice === price
                      ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30 font-semibold'
                      : 'bg-[#F8FAFC] text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    {price}
                  </button>
                ))}
              </div>
            </div>

            {/* Khung giờ */}
            <div>
              <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                Khung giờ
              </p>
              <div className="flex gap-2">
                {TIME_SLOTS.map(({ label, icon: Icon }) => (
                  <button
                    key={label}
                    onClick={() => setSelectedTime(label === selectedTime ? '' : label)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition ${selectedTime === label
                      ? 'bg-[#E8F5E9] text-[#146C43] border border-[#146C43]/30 font-semibold'
                      : 'bg-[#F8FAFC] text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Nút Áp dụng & Đặt lại */}
          <div className="flex items-center gap-2.5">
            <button className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold px-5 py-2.5 rounded-xl flex items-center gap-2 transition shadow-sm">
              <Filter className="w-3.5 h-3.5" />
              <span>Áp dụng</span>
            </button>
            <button
              onClick={handleResetFilter}
              className="bg-white hover:bg-gray-50 text-gray-600 border border-gray-200 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Danh sách Cụm sân nổi bật */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">Cụm sân nổi bật gần bạn</h2>
            <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-bold px-2.5 py-0.5 rounded-full">
              6 Sân có sẵn
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sắp xếp:</span>
            <select className="font-semibold text-gray-800 bg-transparent focus:outline-none cursor-pointer">
              <option>Đánh giá cao nhất</option>
              <option>Gần bạn nhất</option>
              <option>Giá thấp đến cao</option>
            </select>
          </div>
        </div>

        {/* Grid 3 cột hiển thị danh sách thẻ sân */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MOCK_COURTS.map((court) => (
            <CourtCard key={court.id} court={court} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default HomePage;