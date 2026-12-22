const API_BASE_URL = 'http://localhost:8080/api/admin/facilities';

export const getFacilitySummary = async () => {
    const res = await fetch(`${API_BASE_URL}/summary`);
    if (!res.ok) throw new Error('Không tải được thống kê hồ sơ sân.');
    return res.json();
};

export const getFacilities = async ({
    status = 'pending',
    city = 'ALL',
    sport = 'ALL',
    keyword = '',
} = {}) => {
    const params = new URLSearchParams({
        status,
        city,
        sport,
        keyword: keyword.trim(),
    });
    const res = await fetch(`${API_BASE_URL}?${params.toString()}`);
    if (!res.ok) throw new Error('Không tải được danh sách hồ sơ cơ sở sân.');
    return res.json();
};

export const approveFacility = async (maCoSo, maAdmin = 'ADMIN-001') => {
    const res = await fetch(
        `${API_BASE_URL}/${encodeURIComponent(maCoSo)}/approve`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maAdmin }),
        }
    );
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Phê duyệt cơ sở sân thất bại.');
    }
    return res.json();
};

export const rejectFacility = async (maCoSo, maAdmin = 'ADMIN-001', lyDoTuChoi = '') => {
    const res = await fetch(
        `${API_BASE_URL}/${encodeURIComponent(maCoSo)}/reject`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maAdmin, lyDoTuChoi }),
        }
    );
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Từ chối hồ sơ thất bại.');
    }
    return res.json();
};

export const suspendFacility = async (maCoSo, maAdmin = 'ADMIN-001', lyDoTuChoi = '') => {
    const res = await fetch(
        `${API_BASE_URL}/${encodeURIComponent(maCoSo)}/suspend`,
        {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ maAdmin, lyDoTuChoi }),
        }
    );
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || 'Tạm ngưng cơ sở sân thất bại.');
    }
    return res.json();
};
