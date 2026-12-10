import { useEffect, useState } from 'react';
import { Plus, Search, Loader2, AlertCircle } from 'lucide-react';
import CommunityPostCardCustomer from '../components/CommunityPostCardCustomer';
import CommunityGuidesCustomer from '../components/CommunityGuidesCustomer';
import { authService } from '../../auth/services/authService';
import { getCommunityPosts } from '../services/communityService';

const SPORT_TABS = ['Tất cả', 'Bóng đá', 'Cầu lông', 'Pickleball', 'Tennis'];

const CommunityPageCustomer = () => {
  // Lấy thông tin khách hàng đang đăng nhập để phân quyền gửi và xóa bình luận
  const currentUser = authService.getCurrentUser();
  const currentMaKH = currentUser?.maKhachHang || '';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  // Tải danh sách bài đăng cộng đồng & bình luận từ Backend
  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getCommunityPosts();
        if (isMounted) {
          setPosts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error('Lỗi tải bài đăng cộng đồng:', err);
        if (isMounted) {
          setError(err.message || 'Không thể tải dữ liệu cộng đồng từ máy chủ Backend.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, []);

  // Cập nhật danh sách bình luận trên giao diện ngay sau khi gửi thành công
  const handleCommentAdded = (postId, newComment) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [newComment, ...(post.comments || [])] }
          : post
      )
    );
  };

  // Xóa bình luận khỏi danh sách hiển thị ngay sau khi xóa trên Backend thành công
  const handleCommentDeleted = (postId, commentId) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: (post.comments || []).filter((c) => c.id !== commentId),
            }
          : post
      )
    );
  };

  // Lọc bài đăng theo môn thể thao và từ khóa tìm kiếm
  const filteredPosts = posts.filter((post) => {
    const matchSport =
      activeFilter === 'Tất cả' ||
      (post.sportTag || '').toLowerCase().includes(activeFilter.toLowerCase());

    const keyword = searchQuery.trim().toLowerCase();
    const matchSearch =
      !keyword ||
      (post.title || '').toLowerCase().includes(keyword) ||
      (post.content || '').toLowerCase().includes(keyword) ||
      (post.authorName || '').toLowerCase().includes(keyword) ||
      (post.stadiumName || '').toLowerCase().includes(keyword);

    return matchSport && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header & Thanh công cụ trên cùng */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
            Cộng Đồng & Tìm Kèo Giao Hữu
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Kết nối đội bóng, ghép cặp cầu lông/pickleball và theo dõi trao đổi kèo đấu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => alert('Tính năng đăng tin tìm kèo sẽ được bổ sung sau.')}
          className="bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-bold px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-xs self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Đăng tin tìm kèo</span>
        </button>
      </div>

      {/* Thanh filter nhanh */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {SPORT_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-4 py-2 rounded-full text-xs font-semibold transition cursor-pointer ${
                activeFilter === tab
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
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kèo theo sân, tiêu đề, đội..."
            className="w-full bg-white border border-gray-200/80 rounded-full pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-[#146C43]"
          />
        </div>
      </div>

      {/* Bố cục chính 2 cột: Cột bài đăng (8/12) + Cột Cẩm nang bên phải (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {loading && (
            <div className="bg-white rounded-3xl border border-gray-100 p-10 flex items-center justify-center gap-2.5 text-sm text-gray-500">
              <Loader2 className="w-5 h-5 animate-spin text-[#146C43]" />
              <span>Đang tải bài đăng cộng đồng...</span>
            </div>
          )}

          {!loading && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-3xl p-5 flex items-center gap-3 text-xs sm:text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!loading && !error && filteredPosts.length === 0 && (
            <div className="bg-white rounded-3xl border border-gray-100 p-10 text-center text-sm text-gray-400">
              Không có bài đăng nào phù hợp.
            </div>
          )}

          {!loading &&
            !error &&
            filteredPosts.map((post) => (
              <CommunityPostCardCustomer
                key={post.id}
                post={post}
                currentMaKH={currentMaKH}
                onCommentAdded={handleCommentAdded}
                onCommentDeleted={handleCommentDeleted}
              />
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
