import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Loader2, AlertCircle, X } from 'lucide-react';
import CommunityPostCardCustomer from '../components/CommunityPostCardCustomer';
import CommunityGuidesCustomer from '../components/CommunityGuidesCustomer';
import { authService } from '../../auth/services/authService';
import { getCommunityPosts, createCommunityPost } from '../services/communityService';

const SPORT_TABS = ['Tất cả', 'Bóng đá', 'Cầu lông', 'Pickleball', 'Tennis'];

const CommunityPageCustomer = () => {
  const navigate = useNavigate();
  // Lấy thông tin khách hàng đang đăng nhập để phân quyền gửi và xóa bình luận
  const currentUser = authService.getCurrentUser();
  const currentMaKH = currentUser?.maKhachHang || '';
  const currentMaTaiKhoan = currentUser?.maTaiKhoan || '';

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('Tất cả');
  const [searchQuery, setSearchQuery] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingPost, setCreatingPost] = useState(false);
  const [createError, setCreateError] = useState('');
  const [postForm, setPostForm] = useState({
    loaiBaiDang: 'Tìm đối giao lưu',
    tieuDe: '',
    monTheThao: 'Cầu lông',
    trinhDoMongMuon: 'Trung bình khá',
    soLuongCanTuyen: 2,
    mucChiaSeChiPhi: 'Chia đều tiền sân',
    noiDung: '',
  });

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

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!currentMaTaiKhoan) return;
    if (!postForm.tieuDe.trim() || !postForm.noiDung.trim()) {
      setCreateError('Vui lòng nhập đầy đủ tiêu đề và nội dung.');
      return;
    }
    try {
      setCreatingPost(true);
      setCreateError('');
      const created = await createCommunityPost({
        maTaiKhoan: currentMaTaiKhoan,
        ...postForm,
      });
      setPosts((prev) => [created, ...prev]);
      setShowCreateModal(false);
      setPostForm({
        loaiBaiDang: 'Tìm đối giao lưu',
        tieuDe: '',
        monTheThao: 'Cầu lông',
        trinhDoMongMuon: 'Trung bình khá',
        soLuongCanTuyen: 2,
        mucChiaSeChiPhi: 'Chia đều tiền sân',
        noiDung: '',
      });
    } catch (err) {
      setCreateError(err.message || 'Không thể đăng bài.');
    } finally {
      setCreatingPost(false);
    }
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
          onClick={() => {
            if (!currentMaTaiKhoan) {
              navigate('/login');
              return;
            }
            setCreateError('');
            setShowCreateModal(true);
          }}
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

      {/* Modal Đăng tin tìm kèo */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-gray-900">Đăng tin tìm kèo mới</h3>
              <button
                type="button"
                disabled={creatingPost}
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {createError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-3">
                {createError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Loại bài đăng</label>
                <select
                  value={postForm.loaiBaiDang}
                  onChange={(e) => setPostForm((p) => ({ ...p, loaiBaiDang: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                >
                  <option value="Tìm đối giao lưu">Tìm đối giao lưu</option>
                  <option value="Tuyển thành viên lẻ">Tuyển thành viên lẻ</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Môn thể thao</label>
                <select
                  value={postForm.monTheThao}
                  onChange={(e) => setPostForm((p) => ({ ...p, monTheThao: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                >
                  <option value="Cầu lông">Cầu lông</option>
                  <option value="Bóng đá">Bóng đá</option>
                  <option value="Pickleball">Pickleball</option>
                  <option value="Tennis">Tennis</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Tiêu đề</label>
              <input
                type="text"
                required
                value={postForm.tieuDe}
                onChange={(e) => setPostForm((p) => ({ ...p, tieuDe: e.target.value }))}
                placeholder="VD: Tuyển 2 bạn đánh cầu lông tối thứ 5 tại Mỹ Đình"
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Trình độ</label>
                <input
                  type="text"
                  value={postForm.trinhDoMongMuon}
                  onChange={(e) => setPostForm((p) => ({ ...p, trinhDoMongMuon: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Số lượng cần</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={postForm.soLuongCanTuyen}
                  onChange={(e) => setPostForm((p) => ({ ...p, soLuongCanTuyen: Number(e.target.value) || 1 }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Chi phí</label>
                <input
                  type="text"
                  value={postForm.mucChiaSeChiPhi}
                  onChange={(e) => setPostForm((p) => ({ ...p, mucChiaSeChiPhi: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Nội dung chi tiết</label>
              <textarea
                rows={3}
                required
                value={postForm.noiDung}
                onChange={(e) => setPostForm((p) => ({ ...p, noiDung: e.target.value }))}
                placeholder="Mô tả thời gian, địa điểm, yêu cầu giao lưu..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={creatingPost}
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 text-sm font-semibold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={creatingPost}
                className="px-5 py-2 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {creatingPost ? 'Đang đăng...' : 'Đăng tin'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default CommunityPageCustomer;
