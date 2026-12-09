import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { OwnerDataContext } from './ownerDataContext';
import { authService } from '../../auth/services/authService';

const OWNER_API = 'http://localhost:8080/api/owner';
import { createTransactionSeeds } from '../services/dashboardServiceOwner';
import { COURT_TYPE_BY_KEY, OPENING_SEED, PRICE_SEEDS, createCourtSeeds } from '../services/courtServiceOwner';
import { PACKAGE_SEEDS, createMemberSeeds, createVoucherSeeds } from '../services/marketingServiceOwner';
import {
    ADMIN_AUTO_REPLIES,
    BANK_SEED,
    FACILITY_SEED,
    NOTIFY_SETTING_SEED,
    POLICY_SEED,
    STAFF_SEED,
    createNotificationSeeds,
    createPostSeeds,
    createReviewSeeds,
    createTicketSeeds,
} from '../services/engagementServiceOwner';

const TOAST_DURATION = 3500;
const ADMIN_REPLY_DELAY = 2500;
const DAY = 86400000;

// Nơi giữ toàn bộ dữ liệu & thao tác của phân hệ Chủ sân (dữ liệu mẫu trong bộ nhớ).
// Khi có Backend chỉ cần thay phần thân các hàm bằng lời gọi API, giao diện giữ nguyên.
const OwnerDataProvider = ({ children }) => {
    const [initial] = useState(() => {
        const now = new Date();
        return {
            courts: createCourtSeeds(now),
            transactions: createTransactionSeeds(now),
            vouchers: createVoucherSeeds(now),
            members: createMemberSeeds(now),
            reviews: createReviewSeeds(now),
            posts: createPostSeeds(now),
            tickets: createTicketSeeds(now),
            notifications: createNotificationSeeds(now),
        };
    });

    const [owner] = useState(() => {
        const user = authService.getCurrentUser();
        return {
            name: user?.fullName || 'Chủ sân',
            email: user?.email || '',
            maChuSan: user?.maChuSan || null,
            maCoSo: user?.maCoSo || null,
        };
    });

    const [transactions, setTransactions] = useState(initial.transactions);
    const [courts, setCourts] = useState(initial.courts);
    const [prices, setPrices] = useState(PRICE_SEEDS);
    const [opening, setOpening] = useState(OPENING_SEED);
    const [vouchers, setVouchers] = useState(initial.vouchers);
    const [packages, setPackages] = useState(PACKAGE_SEEDS);
    const [members, setMembers] = useState(initial.members);
    const [reviews, setReviews] = useState(initial.reviews);
    const [posts, setPosts] = useState(initial.posts);
    const [tickets, setTickets] = useState(initial.tickets);
    const [notifications, setNotifications] = useState(initial.notifications);
    const [facility, setFacility] = useState(FACILITY_SEED);
    const [policy, setPolicy] = useState(POLICY_SEED);
    const [bank, setBank] = useState(BANK_SEED);
    const [notifySettings, setNotifySettings] = useState(NOTIFY_SETTING_SEED);
    const [staffAccounts, setStaffAccounts] = useState(STAFF_SEED);
    const [toasts, setToasts] = useState([]);

    const hasDbNotificationsRef = useRef(false);

    useEffect(() => {
        const params = new URLSearchParams();
        if (owner.maChuSan) params.set('maChuSan', owner.maChuSan);
        if (owner.maCoSo) params.set('maCoSo', owner.maCoSo);
        const q = params.toString() ? `?${params.toString()}` : '';

        axios.get(`${OWNER_API}/overview${q}`)
            .then((res) => {
                const d = res.data;
                if (!d) return;
                if (d.facility) setFacility((prev) => ({ ...prev, ...d.facility }));
                if (d.opening) setOpening((prev) => ({ ...prev, ...d.opening }));
                if (d.prices) setPrices(d.prices);
                if (Array.isArray(d.courts) && d.courts.length > 0) setCourts(d.courts);
                if (Array.isArray(d.transactions) && d.transactions.length > 0) setTransactions(d.transactions);
                if (Array.isArray(d.vouchers)) setVouchers(d.vouchers);
                if (Array.isArray(d.packages)) setPackages(d.packages);
                if (Array.isArray(d.members)) setMembers(d.members);
                if (Array.isArray(d.reviews)) setReviews(d.reviews);
                if (Array.isArray(d.posts)) setPosts(d.posts);
                if (Array.isArray(d.staffAccounts)) setStaffAccounts(d.staffAccounts);
                if (Array.isArray(d.notifications) && d.notifications.length > 0) {
                    hasDbNotificationsRef.current = true;
                    setNotifications(d.notifications);
                }
            })
            .catch((err) => {
                console.warn('Không tải được dữ liệu Chủ sân từ Backend:', err.message);
            });

        axios.get(`${OWNER_API}/messages${q}`)
            .then((res) => {
                const msgs = Array.isArray(res.data) ? res.data : [];
                if (msgs.length === 0) return;
                const unread = msgs.filter((m) => m.from === 'admin' && !m.read).length;
                const dbTicket = {
                    id: 'MSG-ADMIN',
                    topic: 'Trao đổi trực tiếp trên hệ thống',
                    category: 'khac',
                    priority: 'trung_binh',
                    status: 'dang_xu_ly',
                    unread,
                    createdAt: msgs[0].at,
                    messages: msgs,
                };
                setTickets((list) => [dbTicket, ...list.filter((t) => t.id !== 'MSG-ADMIN')]);
            })
            .catch(() => {
                // Giữ dữ liệu hội thoại mẫu khi chưa bật Backend
            });
    }, [owner.maChuSan, owner.maCoSo]);

    // Bộ đếm sinh mã mới
    const counterRef = useRef({ toast: 0, court: 0, ticket: 1042, post: 58, message: 0, pkg: PACKAGE_SEEDS.length, staff: 8827 });
    const nextId = useCallback((kind) => {
        counterRef.current[kind] += 1;
        return counterRef.current[kind];
    }, []);

    // ---------- Thông báo nhanh ----------
    const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

    const pushToast = useCallback(
        (message, tone = 'success') => {
            const id = nextId('toast');
            setToasts((list) => [...list, { id, message, tone }]);
            setTimeout(() => dismissToast(id), TOAST_DURATION);
        },
        [nextId, dismissToast]
    );

    // ---------- Trò chuyện với Admin ----------
    // Admin (giả lập) tự trả lời sau vài giây. viewing = chủ sân đang mở đúng cuộc trò chuyện đó.
    const scheduleAdminReply = useCallback(
        (ticketId, text, viewing) => {
            setTimeout(() => {
                const id = `${ticketId}-a${nextId('message')}`;
                setTickets((list) =>
                    list.map((t) =>
                        t.id === ticketId
                            ? { ...t, unread: viewing ? t.unread : t.unread + 1, messages: [...t.messages, { id, from: 'admin', text, at: Date.now() }] }
                            : t
                    )
                );
            }, ADMIN_REPLY_DELAY);
        },
        [nextId]
    );

    const createTicket = useCallback(
        ({ topic, category, priority, text, viewing = false }) => {
            const id = `YC-${nextId('ticket')}`;
            const at = Date.now();
            setTickets((list) => [
                {
                    id,
                    topic,
                    category,
                    priority,
                    status: 'dang_xu_ly',
                    unread: 0,
                    createdAt: at,
                    messages: [{ id: `${id}-1`, from: 'owner', text, at }],
                },
                ...list,
            ]);
            axios.post(`${OWNER_API}/messages`, {
                maChuSan: owner.maChuSan,
                maCoSo: facility?.id || owner.maCoSo,
                topic,
                text,
            }).catch(() => {});
            scheduleAdminReply(id, `Admin đã tiếp nhận yêu cầu "${topic}", sẽ phản hồi anh sớm nhất ạ.`, viewing);
            return id;
        },
        [nextId, scheduleAdminReply, owner.maChuSan, owner.maCoSo, facility?.id]
    );

    const sendTicketMessage = useCallback(
        (ticketId, text, viewing = true) => {
            const id = `${ticketId}-o${nextId('message')}`;
            setTickets((list) =>
                list.map((t) =>
                    t.id === ticketId
                        ? {
                            ...t,
                            status: 'dang_xu_ly', // nhắn thêm vào yêu cầu đã giải quyết = mở lại yêu cầu
                            messages: [...t.messages, { id, from: 'owner', text, at: Date.now() }],
                        }
                        : t
                )
            );
            axios.post(`${OWNER_API}/messages`, {
                maChuSan: owner.maChuSan,
                maCoSo: facility?.id || owner.maCoSo,
                text,
            }).catch(() => {});
            if (ticketId !== 'MSG-ADMIN') {
                const replyText = ADMIN_AUTO_REPLIES[counterRef.current.message % ADMIN_AUTO_REPLIES.length];
                scheduleAdminReply(ticketId, replyText, viewing);
            }
        },
        [nextId, scheduleAdminReply, owner.maChuSan, owner.maCoSo, facility?.id]
    );

    const readTicket = useCallback((ticketId) => {
        setTickets((list) => list.map((t) => (t.id === ticketId && t.unread > 0 ? { ...t, unread: 0 } : t)));
        if (ticketId === 'MSG-ADMIN') {
            const params = new URLSearchParams();
            if (owner.maChuSan) params.set('maChuSan', owner.maChuSan);
            if (facility?.id || owner.maCoSo) params.set('maCoSo', facility?.id || owner.maCoSo);
            const q = params.toString() ? `?${params.toString()}` : '';
            axios.put(`${OWNER_API}/messages/read${q}`).catch(() => {});
        }
    }, [owner.maChuSan, owner.maCoSo, facility?.id]);

    const resolveTicket = useCallback((ticketId) => {
        setTickets((list) => list.map((t) => (t.id === ticketId ? { ...t, status: 'da_giai_quyet' } : t)));
    }, []);

    // ---------- Sân & bảng giá ----------
    const registerCourt = useCallback(
        ({ name, type, surface, capacity, amenities, description }) => {
            const tempId = `N${nextId('court')}`;
            const ticketId = createTicket({
                topic: `Phê duyệt ${name}`,
                category: 'duyet_san',
                priority: 'trung_binh',
                text: `Cơ sở vừa đăng ký sân mới "${name}" (${COURT_TYPE_BY_KEY[type].label}). Nhờ Admin kiểm tra hồ sơ giúp.`,
            });
            setCourts((list) => [
                ...list,
                { id: tempId, name, type, surface, capacity, amenities, description, rating: null, reviewCount: 0, occupancy: 0, revenue: 0, status: 'hoat_dong', submittedAt: Date.now(), ticketId },
            ]);
            axios.post(`${OWNER_API}/courts`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, name, type, description })
                .then((res) => {
                    if (res.data?.id) setCourts((list) => list.map((c) => (c.id === tempId ? { ...c, id: res.data.id } : c)));
                })
                .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu sân lên Database.', 'error'));
        },
        [nextId, createTicket, facility?.id, owner.maChuSan, owner.maCoSo, pushToast]
    );

    const updateCourt = useCallback((courtId, patch) => {
        setCourts((list) => list.map((c) => (c.id === courtId ? { ...c, ...patch } : c)));
        axios.put(`${OWNER_API}/courts/${encodeURIComponent(courtId)}`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...patch })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi cập nhật sân.', 'error'));
    }, [owner.maChuSan, owner.maCoSo, facility?.id, pushToast]);

    const savePrices = useCallback((next) => {
        setPrices(next);
        axios.put(`${OWNER_API}/prices`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...next })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu bảng giá lên Database.', 'error'));
    }, [owner.maChuSan, owner.maCoSo, facility?.id, pushToast]);

    const saveOpening = useCallback((next) => {
        setOpening(next);
        axios.put(`${OWNER_API}/opening`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...next })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu giờ mở cửa lên Database.', 'error'));
    }, [owner.maChuSan, owner.maCoSo, facility?.id, pushToast]);

    // ---------- Voucher ----------
    const createVoucher = useCallback((voucher) => {
        setVouchers((list) => [{ used: 0, usedThisMonth: 0, revenueThisMonth: 0, discountThisMonth: 0, ...voucher }, ...list]);
        axios.post(`${OWNER_API}/vouchers`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...voucher })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu voucher lên Database.', 'error'));
    }, [facility?.id, owner.maChuSan, owner.maCoSo, pushToast]);

    const toggleVoucherPause = useCallback((code) => {
        setVouchers((list) =>
            list.map((v) => {
                if (v.code !== code) return v;
                if (v.status === 'tam_dung') return { ...v, status: v.startAt > Date.now() ? 'len_lich' : 'dang_chay' };
                return { ...v, status: 'tam_dung' };
            })
        );
        axios.put(`${OWNER_API}/vouchers/${encodeURIComponent(code)}/toggle`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi cập nhật voucher.', 'error'));
    }, [pushToast]);

    const deleteVoucher = useCallback((code) => {
        setVouchers((list) => list.filter((v) => v.code !== code));
        axios.delete(`${OWNER_API}/vouchers/${encodeURIComponent(code)}`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi xóa voucher.', 'error'));
    }, [pushToast]);

    // ---------- Gói thẻ & hội viên ----------
    const createPackage = useCallback(
        (pkg) => {
            const tempId = `PK-${String(nextId('pkg')).padStart(2, '0')}`;
            setPackages((list) => [...list, { id: tempId, active: 0, soldThisMonth: 0, onSale: true, ...pkg }]);
            axios.post(`${OWNER_API}/packages`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...pkg })
                .then((res) => {
                    if (res.data?.id) setPackages((list) => list.map((p) => (p.id === tempId ? { ...p, id: res.data.id } : p)));
                })
                .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu gói thẻ lên Database.', 'error'));
        },
        [nextId, facility?.id, owner.maChuSan, owner.maCoSo, pushToast]
    );

    const togglePackageSale = useCallback((pkgId) => {
        setPackages((list) => list.map((p) => (p.id === pkgId ? { ...p, onSale: !p.onSale } : p)));
        axios.put(`${OWNER_API}/packages/${encodeURIComponent(pkgId)}/toggle`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi cập nhật gói thẻ.', 'error'));
    }, [pushToast]);

    const renewMember = useCallback(
        (memberId) => {
            const member = members.find((m) => m.id === memberId);
            const pkg = packages.find((p) => p.id === member?.packageId);
            if (!member || !pkg) return;
            const base = Math.max(Date.now(), member.expiresAt);
            setMembers((list) =>
                list.map((m) =>
                    m.id === memberId
                        ? { ...m, expiresAt: base + pkg.validityDays * DAY, remainingSessions: pkg.kind === 'sessions' ? pkg.sessions : m.remainingSessions }
                        : m
                )
            );
            setPackages((list) => list.map((p) => (p.id === pkg.id ? { ...p, soldThisMonth: p.soldThisMonth + 1 } : p)));
            axios.post(`${OWNER_API}/members/${encodeURIComponent(memberId)}/renew`)
                .catch((err) => pushToast(err.response?.data?.message || 'Lỗi gia hạn hội viên.', 'error'));
        },
        [members, packages, pushToast]
    );

    // ---------- Đánh giá ----------
    const replyReview = useCallback((reviewId, text) => {
        setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, reply: { text, at: Date.now() } } : r)));
        axios.post(`${OWNER_API}/reviews/${encodeURIComponent(reviewId)}/reply`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, text })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu phản hồi đánh giá.', 'error'));
    }, [owner.maChuSan, owner.maCoSo, facility?.id, pushToast]);

    const reportReview = useCallback((reviewId) => {
        setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, reported: true } : r)));
        axios.post(`${OWNER_API}/reviews/${encodeURIComponent(reviewId)}/report`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi báo cáo đánh giá.', 'error'));
    }, [pushToast]);

    // ---------- Bài đăng cộng đồng ----------
    const createPost = useCallback(
        (post) => {
            const tempId = `BV-${nextId('post')}`;
            setPosts((list) => [
                { id: tempId, status: 'da_dang', views: 0, likes: 0, comments: 0, at: Date.now(), pinned: false, ...post },
                ...list,
            ]);
            axios.post(`${OWNER_API}/posts`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...post })
                .then((res) => {
                    if (res.data?.id) setPosts((list) => list.map((p) => (p.id === tempId ? { ...p, id: res.data.id } : p)));
                })
                .catch((err) => pushToast(err.response?.data?.message || 'Lỗi đăng bài lên Database.', 'error'));
            return tempId;
        },
        [nextId, owner.maChuSan, owner.maCoSo, facility?.id, pushToast]
    );

    const removePost = useCallback((postId) => {
        setPosts((list) => list.map((p) => (p.id === postId ? { ...p, status: 'da_go', pinned: false } : p)));
        axios.delete(`${OWNER_API}/posts/${encodeURIComponent(postId)}`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi gỡ bài đăng.', 'error'));
    }, [pushToast]);

    const togglePinPost = useCallback((postId) => {
        setPosts((list) => list.map((p) => (p.id === postId ? { ...p, pinned: !p.pinned } : p)));
    }, []);

    // ---------- Thông báo ----------
    const markNotificationRead = useCallback((id) => {
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
        if (hasDbNotificationsRef.current) {
            axios.put(`${OWNER_API}/notifications/${encodeURIComponent(id)}/read`).catch(() => {});
        }
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        setNotifications((list) => list.map((n) => (n.read ? n : { ...n, read: true })));
        if (hasDbNotificationsRef.current) {
            const params = new URLSearchParams();
            if (owner.maChuSan) params.set('maChuSan', owner.maChuSan);
            if (facility?.id || owner.maCoSo) params.set('maCoSo', facility?.id || owner.maCoSo);
            const q = params.toString() ? `?${params.toString()}` : '';
            axios.put(`${OWNER_API}/notifications/read-all${q}`).catch(() => {});
        }
    }, [owner.maChuSan, owner.maCoSo, facility?.id]);

    // ---------- Cài đặt cơ sở ----------
    const saveFacility = useCallback((patch) => {
        setFacility((f) => ({ ...f, ...patch }));
        axios.put(`${OWNER_API}/facility`, { id: facility?.id || owner.maCoSo, maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...patch })
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi lưu thông tin cơ sở.', 'error'));
    }, [facility?.id, owner.maChuSan, owner.maCoSo, pushToast]);
    const savePolicy = useCallback((patch) => setPolicy((p) => ({ ...p, ...patch })), []);
    const saveBank = useCallback((patch) => setBank((b) => ({ ...b, ...patch })), []);

    const toggleNotifySetting = useCallback((key) => {
        setNotifySettings((list) => list.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s)));
    }, []);

    const addStaff = useCallback(
        (staff) => {
            const tempCode = `NV-${nextId('staff')}`;
            setStaffAccounts((list) => [...list, { code: tempCode, active: true, ...staff }]);
            axios.post(`${OWNER_API}/staff`, { maChuSan: owner.maChuSan, maCoSo: facility?.id || owner.maCoSo, ...staff })
                .then((res) => {
                    if (res.data?.code) setStaffAccounts((list) => list.map((s) => (s.code === tempCode ? { ...s, code: res.data.code } : s)));
                })
                .catch((err) => pushToast(err.response?.data?.message || 'Lỗi tạo tài khoản nhân viên.', 'error'));
            return tempCode;
        },
        [nextId, facility?.id, owner.maChuSan, owner.maCoSo, pushToast]
    );

    const toggleStaffActive = useCallback((code) => {
        setStaffAccounts((list) => list.map((s) => (s.code === code ? { ...s, active: !s.active } : s)));
        axios.put(`${OWNER_API}/staff/${encodeURIComponent(code)}/toggle`)
            .catch((err) => pushToast(err.response?.data?.message || 'Lỗi cập nhật trạng thái nhân viên.', 'error'));
    }, [pushToast]);

    const value = useMemo(
        () => ({
            owner, transactions, courts, prices, opening, vouchers, packages, members, reviews, posts, tickets,
            notifications, facility, policy, bank, notifySettings, staffAccounts, toasts,
            pushToast, dismissToast,
            registerCourt, updateCourt, savePrices, saveOpening,
            createVoucher, toggleVoucherPause, deleteVoucher,
            createPackage, togglePackageSale, renewMember,
            replyReview, reportReview,
            createPost, removePost, togglePinPost,
            createTicket, sendTicketMessage, readTicket, resolveTicket,
            markNotificationRead, markAllNotificationsRead,
            saveFacility, savePolicy, saveBank, toggleNotifySetting, addStaff, toggleStaffActive,
        }),
        [
            owner, transactions, courts, prices, opening, vouchers, packages, members, reviews, posts, tickets,
            notifications, facility, policy, bank, notifySettings, staffAccounts, toasts,
            pushToast, dismissToast,
            registerCourt, updateCourt, savePrices, saveOpening,
            createVoucher, toggleVoucherPause, deleteVoucher,
            createPackage, togglePackageSale, renewMember,
            replyReview, reportReview,
            createPost, removePost, togglePinPost,
            createTicket, sendTicketMessage, readTicket, resolveTicket,
            markNotificationRead, markAllNotificationsRead,
            saveFacility, savePolicy, saveBank, toggleNotifySetting, addStaff, toggleStaffActive,
        ]
    );

    return <OwnerDataContext.Provider value={value}>{children}</OwnerDataContext.Provider>;
};

export default OwnerDataProvider;
