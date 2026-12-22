const API_BASE_URL = 'http://localhost:8080/api/admin/chat';

export const getAdminChatThreads = async (maAdmin = 'ADMIN-001') => {
    const query = maAdmin ? `?maAdmin=${encodeURIComponent(maAdmin)}` : '';
    const res = await fetch(`${API_BASE_URL}/threads${query}`);
    if (!res.ok) throw new Error('Không tải được danh sách hội thoại chủ sân.');
    return res.json();
};

export const getAdminChatMessages = async (ownerAccountId, maAdmin = 'ADMIN-001') => {
    const query = maAdmin ? `?maAdmin=${encodeURIComponent(maAdmin)}` : '';
    const res = await fetch(
        `${API_BASE_URL}/threads/${encodeURIComponent(ownerAccountId)}/messages${query}`
    );
    if (!res.ok) throw new Error('Không tải được lịch sử tin nhắn.');
    return res.json();
};

export const sendAdminChatMessage = async ({
    maAdmin = 'ADMIN-001',
    receiverAccountId,
    text,
    attachment = null,
}) => {
    const res = await fetch(`${API_BASE_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            maAdmin,
            receiverAccountId,
            text,
            attachment,
        }),
    });
    if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.message || 'Gửi tin nhắn thất bại.');
    }
    return res.json();
};

export const markAdminChatRead = async (ownerAccountId, maAdmin = 'ADMIN-001') => {
    const query = maAdmin ? `?maAdmin=${encodeURIComponent(maAdmin)}` : '';
    const res = await fetch(
        `${API_BASE_URL}/threads/${encodeURIComponent(ownerAccountId)}/read${query}`,
        { method: 'PUT' }
    );
    if (!res.ok) throw new Error('Không cập nhật được trạng thái đã đọc.');
    return res.json();
};
