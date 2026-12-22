const API_BASE_URL = 'http://localhost:8080/api/admin/community';

export const getCommunitySummary = async () => {
    const res = await fetch(`${API_BASE_URL}/summary`);
    if (!res.ok) throw new Error('Không tải được thống kê.');
    return res.json();
};

export const getPendingReports = async (reasonLabel = 'Tất cả lý do') => {
    const lyDoParam = reasonLabel === 'Tất cả lý do' ? 'ALL' : reasonLabel;
    const res = await fetch(
        `${API_BASE_URL}/reports?lyDo=${encodeURIComponent(lyDoParam)}`
    );
    if (!res.ok) throw new Error('Không tải được danh sách báo cáo.');
    return res.json();
};

export const handleViolationReport = async (maBaoCao, maAdminXuLy, hanhDong) => {
    const res = await fetch(
        `${API_BASE_URL}/reports/${encodeURIComponent(maBaoCao)}/handle`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maAdminXuLy, hanhDong }),
        }
    );
    if (!res.ok) throw new Error('Xử lý báo cáo thất bại.');
    return res.json();
};

export const getCommunityPosts = async (statusLabel = 'Tất cả', keyword = '') => {
    const trangThaiParam = statusLabel === 'Tất cả' ? 'ALL' : statusLabel;
    const res = await fetch(
        `${API_BASE_URL}/posts?trangThai=${encodeURIComponent(
            trangThaiParam
        )}&keyword=${encodeURIComponent(keyword.trim())}`
    );
    if (!res.ok) throw new Error('Không tải được danh sách bài đăng.');
    return res.json();
};

export const updateCommunityPostStatus = async (maBaiDang, trangThaiMoi) => {
    const res = await fetch(
        `${API_BASE_URL}/posts/${encodeURIComponent(
            maBaiDang
        )}/status?trangThai=${encodeURIComponent(trangThaiMoi)}`,
        { method: 'PUT' }
    );
    if (!res.ok) throw new Error('Không cập nhật được trạng thái bài đăng.');
    return res.json();
};