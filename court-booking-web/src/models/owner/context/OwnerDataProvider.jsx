import { useCallback, useMemo, useRef, useState } from 'react';
import { OwnerDataContext } from './ownerDataContext';
import { authService } from '../../auth/services/authService';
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
        return { name: user?.fullName || 'Chủ sân', email: user?.email || '' };
    });

    const transactions = initial.transactions;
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
            scheduleAdminReply(id, `Admin đã tiếp nhận yêu cầu "${topic}", sẽ phản hồi anh sớm nhất ạ.`, viewing);
            return id;
        },
        [nextId, scheduleAdminReply]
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
            const replyText = ADMIN_AUTO_REPLIES[counterRef.current.message % ADMIN_AUTO_REPLIES.length];
            scheduleAdminReply(ticketId, replyText, viewing);
        },
        [nextId, scheduleAdminReply]
    );

    const readTicket = useCallback((ticketId) => {
        setTickets((list) => list.map((t) => (t.id === ticketId && t.unread > 0 ? { ...t, unread: 0 } : t)));
    }, []);

    const resolveTicket = useCallback((ticketId) => {
        setTickets((list) => list.map((t) => (t.id === ticketId ? { ...t, status: 'da_giai_quyet' } : t)));
    }, []);

    // ---------- Sân & bảng giá ----------
    const registerCourt = useCallback(
        ({ name, type, surface, capacity, amenities, description }) => {
            const id = `N${nextId('court')}`;
            const ticketId = createTicket({
                topic: `Phê duyệt ${name}`,
                category: 'duyet_san',
                priority: 'trung_binh',
                text: `Cơ sở vừa đăng ký sân mới "${name}" (${COURT_TYPE_BY_KEY[type].label}). Nhờ Admin kiểm tra hồ sơ giúp.`,
            });
            setCourts((list) => [
                ...list,
                { id, name, type, surface, capacity, amenities, description, rating: null, reviewCount: 0, occupancy: 0, revenue: 0, status: 'cho_duyet', submittedAt: Date.now(), ticketId },
            ]);
        },
        [nextId, createTicket]
    );

    const updateCourt = useCallback((courtId, patch) => {
        setCourts((list) => list.map((c) => (c.id === courtId ? { ...c, ...patch } : c)));
    }, []);

    const savePrices = useCallback((next) => setPrices(next), []);
    const saveOpening = useCallback((next) => setOpening(next), []);

    // ---------- Voucher ----------
    const createVoucher = useCallback((voucher) => {
        setVouchers((list) => [{ used: 0, usedThisMonth: 0, revenueThisMonth: 0, discountThisMonth: 0, ...voucher }, ...list]);
    }, []);

    const toggleVoucherPause = useCallback((code) => {
        setVouchers((list) =>
            list.map((v) => {
                if (v.code !== code) return v;
                if (v.status === 'tam_dung') return { ...v, status: v.startAt > Date.now() ? 'len_lich' : 'dang_chay' };
                return { ...v, status: 'tam_dung' };
            })
        );
    }, []);

    const deleteVoucher = useCallback((code) => setVouchers((list) => list.filter((v) => v.code !== code)), []);

    // ---------- Gói thẻ & hội viên ----------
    const createPackage = useCallback(
        (pkg) => {
            const id = `PK-${String(nextId('pkg')).padStart(2, '0')}`;
            setPackages((list) => [...list, { id, active: 0, soldThisMonth: 0, onSale: true, ...pkg }]);
        },
        [nextId]
    );

    const togglePackageSale = useCallback((pkgId) => {
        setPackages((list) => list.map((p) => (p.id === pkgId ? { ...p, onSale: !p.onSale } : p)));
    }, []);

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
        },
        [members, packages]
    );

    // ---------- Đánh giá ----------
    const replyReview = useCallback((reviewId, text) => {
        setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, reply: { text, at: Date.now() } } : r)));
    }, []);

    const reportReview = useCallback((reviewId) => {
        setReviews((list) => list.map((r) => (r.id === reviewId ? { ...r, reported: true } : r)));
    }, []);

    // ---------- Bài đăng cộng đồng ----------
    const createPost = useCallback(
        (post) => {
            const id = `BV-${nextId('post')}`;
            setPosts((list) => [
                { id, status: 'cho_duyet', views: 0, likes: 0, comments: 0, at: Date.now(), pinned: false, ...post },
                ...list,
            ]);
            return id;
        },
        [nextId]
    );

    const removePost = useCallback((postId) => {
        setPosts((list) => list.map((p) => (p.id === postId ? { ...p, status: 'da_go', pinned: false } : p)));
    }, []);

    const togglePinPost = useCallback((postId) => {
        setPosts((list) => list.map((p) => (p.id === postId ? { ...p, pinned: !p.pinned } : p)));
    }, []);

    // ---------- Thông báo ----------
    const markNotificationRead = useCallback((id) => {
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        setNotifications((list) => list.map((n) => (n.read ? n : { ...n, read: true })));
    }, []);

    // ---------- Cài đặt cơ sở ----------
    const saveFacility = useCallback((patch) => setFacility((f) => ({ ...f, ...patch })), []);
    const savePolicy = useCallback((patch) => setPolicy((p) => ({ ...p, ...patch })), []);
    const saveBank = useCallback((patch) => setBank((b) => ({ ...b, ...patch })), []);

    const toggleNotifySetting = useCallback((key) => {
        setNotifySettings((list) => list.map((s) => (s.key === key ? { ...s, enabled: !s.enabled } : s)));
    }, []);

    const addStaff = useCallback(
        (staff) => {
            const code = `NV-${nextId('staff')}`;
            setStaffAccounts((list) => [...list, { code, active: true, ...staff }]);
            return code;
        },
        [nextId]
    );

    const toggleStaffActive = useCallback((code) => {
        setStaffAccounts((list) => list.map((s) => (s.code === code ? { ...s, active: !s.active } : s)));
    }, []);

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
