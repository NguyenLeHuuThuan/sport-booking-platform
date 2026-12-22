import axios from "axios";

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080/api')
    .replace(/\/auth\/?$/, '') + '/admin/dashboard';

export const getAdminDashboardData = async (period = 'month', year = new Date().getFullYear()) => {
    let token = null;
    try {
        const raw = localStorage.getItem('sporthub_current_user');
        if (raw) {
            const currentUser = JSON.parse(raw);
            token = currentUser?.token || currentUser?.accessToken || null;
        }
    } catch {
        token = null;
    }

    const response = await axios.get(API_BASE_URL, {
        params: { period, year },
        headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    return response.data;
};