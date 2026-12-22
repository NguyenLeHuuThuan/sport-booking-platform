import { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Search, MapPin, Zap, ShieldCheck, RotateCcw,
  Sun, Sunset, Moon, ArrowUpDown, AlertCircle
} from 'lucide-react';
import CourtCard from '../components/CourtCardCustomer';

const SPORT_CATEGORIES = [
  'Tất cả môn',
  'Cầu lông',
  'Bóng đá',
  'Pickleball',
  'Tennis',
  'Bóng rổ',
];

const PRICE_RANGES = ['Dưới 150', '150k - 300k', 'Trên 300k'];

const TIME_SLOTS = [
  { label: 'Sáng', icon: Sun },
  { label: 'Chiều', icon: Sunset },
  { label: 'Tối', icon: Moon },
];

const HomePage = () => {
  // State lưu trữ dữ liệu từ API Backend
  const [courts, setCourts] = useState([]);
  const [regions, setRegions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State lưu trữ bộ lọc
  const [selectedSport, setSelectedSport] = useState('Tất cả môn');
  const [selectedPrice, setSelectedPrice] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState('Tất cả khu vực');
  const [sortBy, setSortBy] = useState('rating');

  const fetchCourts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('http://localhost:8080/api/courts');
      setCourts(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error('Lỗi khi tải danh sách sân từ API:', err);
      setError('Không thể kết nối đến máy chủ Backend (http://localhost:8080/api/courts). Hãy đảm bảo ứng dụng Spring Boot đang chạy.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    axios
      .get('http://localhost:8080/api/courts')
      .then((response) => {
        if (!active) return;
        setCourts(Array.isArray(response.data) ? response.data : []);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        console.error('Lỗi khi tải danh sách sân từ API:', err);
        setError('Không thể kết nối đến máy chủ Backend (http://localhost:8080/api/courts). Hãy đảm bảo ứng dụng Spring Boot đang chạy.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    axios
      .get('http://localhost:8080/api/regions')
      .then((response) => {
        if (!active) return;
        const data = Array.isArray(response.data) ? response.data : [];
        const regionNames = Array.from(
          new Set(
            data
              .map((item) => (typeof item === 'string' ? item : item?.regionName || item?.tenTinhThanh || item?.name))
              .filter(Boolean)
          )
        );
        setRegions(regionNames);
      })
      .catch((err) => {
        console.error('Lỗi khi tải khu vực từ API:', err);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleResetFilter = () => {
    setSelectedSport('Tất cả môn');
    setSelectedPrice('');
    setSelectedTime('');
    setSearchQuery('');
    setSelectedArea('Tất cả khu vực');
  };

  // Lọc dữ liệu theo điều kiện tìm kiếm
  const filteredCourts = courts.filter((court) => {
    const name = (court.name || court.tenSan || '').toLowerCase();
    const address = (court.address || court.diaChi || court.facilityAddress || '').toLowerCase();
    const facilityName = (court.facilityName || court.tenCoSo || '').toLowerCase();
    const sport = (court.sportType || court.monTheThao || court.tenLoai || '').toLowerCase();
    const price = Number(court.price ?? 0);

    // 1. Tìm theo từ khóa
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch = !query || name.includes(query) || address.includes(query) || facilityName.includes(query) || sport.includes(query);

    // 2. Tìm theo môn thể thao
    const matchesSport = selectedSport === 'Tất cả môn' || sport.includes(selectedSport.toLowerCase());

    // 3. Tìm theo khu vực
    const matchesArea = selectedArea === 'Tất cả khu vực' || address.includes(selectedArea.toLowerCase());

    // 4. Tìm theo mức giá
    let matchesPrice = true;
    if (selectedPrice === 'Dưới 150K') {
      matchesPrice = price < 150000;
    } else if (selectedPrice === '150k - 300k') {
      matchesPrice = price >= 150000 && price <= 300000;
    } else if (selectedPrice === 'Trên 300k') {
      matchesPrice = price > 300000;
    }

    // 5. Tìm theo khung giờ hoạt động (Sáng: 05-12, Chiều: 12-18, Tối: >= 18)
    let matchesTime = true;
    if (selectedTime) {
      const toMinutes = (hhmm, fallback) => {
        if (!hhmm || !String(hhmm).includes(':')) return fallback;
        const [h, m] = String(hhmm).split(':').map(Number);
        return (h || 0) * 60 + (m || 0);
      };
      const openMin = toMinutes(court.gioMoCua, 5 * 60);
      const closeMin = toMinutes(court.gioDongCua, 23 * 60);
      if (selectedTime === 'Sáng') {
        matchesTime = openMin < 12 * 60 && closeMin > 6 * 60;
      } else if (selectedTime === 'Chiều') {
        matchesTime = openMin < 18 * 60 && closeMin > 12 * 60;
      } else if (selectedTime === 'Tối') {
        matchesTime = closeMin >= 19 * 60;
      }
    }

    return matchesSearch && matchesSport && matchesArea && matchesPrice && matchesTime;


    // sắp xếp danh sách sân đã lọc theo tiêu chí người dùng chọn
  }).sort((a, b) => {

    const priceA = Number(a.price ?? 0);
    const priceB = Number(b.price ?? 0);

    if (sortBy === 'priceAsc') return priceA - priceB;
    if (sortBy === 'priceDec') return priceB - priceA;
    if (sortBy === 'rating') return (b.rating || 5.0) - (a.rating || 5.0);

    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* 1. Banner Tiêu đề & Cam kết */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#146C43]"></span>
            Hệ thống đặt sân thể thao SportHub
          </span>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
            Khám phá & Đặt sân thể thao
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Tìm kiếm sân đấu hoàn hảo theo môn thể thao, khung giờ vàng và vị trí gần bạn nhất.
          </p>
        </div>

        {/* Huy hiệu cam kết */}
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
              placeholder="Tìm theo tên sân, cơ sở, môn thể thao, địa chỉ..."
              className="w-full pl-11 pr-4 py-3 bg-[#F8FAFC] border border-gray-200/70 rounded-xl text-sm focus:outline-none focus:border-[#146C43] focus:bg-white transition"
            />
          </div>

          <div className="md:col-span-5 relative">
            <MapPin className="w-4 h-4 text-[#146C43] absolute left-4 top-1/2 -translate-y-1/2" />
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full pl-11 pr-8 py-3 bg-[#F8FAFC] border border-gray-200/70 rounded-xl text-sm font-medium text-gray-700 focus:outline-none focus:border-[#146C43] cursor-pointer"
            >
              <option value="Tất cả khu vực">Tất cả khu vực (Hà Nội, Đà Nẵng, TP.HCM)</option>

              {regions.map((regionName) => (
                <option key={regionName} value={regionName}>{regionName}</option>
              ))}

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
                  type="button"
                  onClick={() => setSelectedSport(sport)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${isSelected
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

        {/* Hàng 3: Mức giá + Khung giờ + Nút thao tác */}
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
                    type="button"
                    onClick={() => setSelectedPrice(price === selectedPrice ? '' : price)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${selectedPrice === price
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
                    type="button"
                    onClick={() => setSelectedTime(label === selectedTime ? '' : label)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center gap-1.5 transition cursor-pointer ${selectedTime === label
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

          {/* Nút Đặt lại bộ lọc */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleResetFilter}
              className="bg-white hover:bg-gray-50 text-gray-600 border border-gray-200 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt lại bộ lọc</span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Danh sách Sân từ Backend */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-900">Danh sách sân thể thao</h2>
            <span className="bg-[#E8F5E9] text-[#146C43] text-xs font-bold px-2.5 py-0.5 rounded-full">
              {filteredCourts.length} Sân có sẵn
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <ArrowUpDown className="w-3.5 h-3.5" />
            <span>Sắp xếp:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="font-semibold text-gray-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="rating">Đánh giá cao nhất</option>
              <option value="priceAsc">Giá thấp đến cao</option>
              <option value="priceDec">Giá cao đến thấp</option>
            </select>
          </div>
        </div>

        {/* Trạng thái 1: Đang tải dữ liệu (Loading skeleton) */}
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm animate-pulse">
                <div className="h-48 bg-gray-200 rounded-xl mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                <div className="h-10 bg-gray-200 rounded-xl"></div>
              </div>
            ))}
          </div>
        )}

        {/* Trạng thái 2: Có lỗi khi gọi API */}
        {!loading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto my-8">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-red-800 mb-1">Chưa kết nối được API Backend</h3>
            <p className="text-xs text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchCourts}
              className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Thử lại kết nối
            </button>
          </div>
        )}

        {/* Trạng thái 3: Tải thành công nhưng không tìm thấy sân nào theo bộ lọc */}
        {!loading && !error && filteredCourts.length === 0 && (
          <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center max-w-md mx-auto my-8 shadow-sm">
            <p className="text-gray-400 text-sm mb-2">Không tìm thấy sân nào phù hợp với điều kiện tìm kiếm.</p>
            <button
              onClick={handleResetFilter}
              className="text-xs font-semibold text-[#146C43] hover:underline"
            >
              Xóa bộ lọc để xem tất cả
            </button>
          </div>
        )}

        {/* Trạng thái 4: Hiển thị danh sách thẻ sân từ API */}
        {!loading && !error && filteredCourts.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCourts.map((court) => (
              <CourtCard key={court.id || court.maSan} court={court} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
