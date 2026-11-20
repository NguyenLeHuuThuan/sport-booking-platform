import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import CommunityPostCardCustomer from '../components/CommunityPostCardCustomer';
import CommunityGuidesCustomer from '../components/CommunityGuidesCustomer';

const MOCK_POSTS = [
  {
    id: 1,
    authorName: 'Trần Quốc Bảo (FC Star)',
    authorAvatar:
      'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
    sportTag: '⚽ Bóng đá sân 7',
    postedAt: '1 giờ trước',
    matchSchedule: '19:30 Thứ Năm • Sân số 3 A-Sport',
    statusLabel: 'Đang tìm đối',
    desiredLevel: 'Trung bình khá (Thường xuyên đá tuần 1-2 trận, phối hợp ăn ý).',
    spirit:
      'Đá dưỡng sinh, văn minh vui vẻ, cam kết không đá xấu, không va chạm ác ý.',
    uniform:
      'Đội mình mặc áo Đỏ. Đội bạn vui lòng chuẩn bị áo khác màu (Trắng/Xanh/Vàng).',
    depositNote:
      'Đã cọc sân thành công qua ví SportHub, có sẵn nước mát & trọng tài điều khiển trận đấu.',
    stadiumName: 'SVĐ A-Sport Hà Nội',
    stadiumImage:
      'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=1000&q=80',
    stadiumVerifiedTitle: 'Sân vận động đã xác thực bởi SportHub',
    stadiumAmenities: 'Có chỗ để xe ô tô, phòng thay đồ máy lạnh, tủ gửi đồ cá nhân',
    comments: [
      {
        id: 101,
        author: 'Vũ Tuấn FC Thunder',
        badge: 'Trung bình khá',
        time: '15 phút trước',
        avatar:
          'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=100&q=80',
        content:
          'Bên mình sẵn 9 anh em toàn văn phòng văn minh. Đội bạn chốt giữ kèo nhé, mình nhắn Zalo trưởng đoàn rồi!',
        replies: [],
      },
      {
        id: 102,
        author: 'Đặng Đình Khôi (FC Brothers)',
        badge: 'Phong trào',
        time: '42 phút trước',
        avatar:
          'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=100&q=80',
        content:
          'Đội mình áo trắng, nếu FC Thunder không đá thì cho bên mình slot nhận kèo nhé đội bạn ơi!',
        replies: [
          {
            id: 201,
            author: 'Trần Quốc Bảo',
            time: '10 phút trước',
            avatar:
              'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=100&q=80',
            content:
              '@Vũ Tuấn FC Thunder Mình đã nhận yêu cầu từ hệ thống và duyệt nhé! Hẹn anh em đúng 19h20 có mặt khởi động sân 3 nhé.',
          },
        ],
      },
    ],
  },
];

const CommunityPageCustomer = () => {
  const [activeFilter, setActiveFilter] = useState('Tất cả');

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header & Thanh công cụ trên cùng */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Cộng Đồng & Tìm Kèo Giao Hữu
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Kết nối đội bóng, ghép cặp cầu lông/pickleball và chia sẻ kinh nghiệm thi đấu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Mở form đăng tin tìm kèo mới')}
          className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-xs self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Đăng tin tìm kèo</span>
        </button>
      </div>

      {/* Thanh filter nhanh */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {['Tất cả', 'Bóng đá', 'Cầu lông', 'Pickleball', 'Tennis'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition ${activeFilter === tab
                  ? 'bg-[#146C43] text-white'
                  : 'bg-white text-gray-600 border border-gray-200/70 hover:bg-gray-50'
                }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm kèo theo khu vực, tên đội..."
            className="w-full bg-white border border-gray-200/80 rounded-full pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[#146C43]"
          />
        </div>
      </div>

      {/* Bố cục chính 2 cột: Cột bài đăng (8/12) + Cột Cẩm nang bên phải (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {MOCK_POSTS.map((post) => (
            <CommunityPostCardCustomer key={post.id} post={post} />
          ))}
        </div>

        <div className="lg:col-span-4">
          <CommunityGuidesCustomer />
        </div>
      </div>
    </div>
  );
};

export default CommunityPageCustomer;