import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StaffDataContext } from './staffDataContext';
import { authService } from '../../auth/services/authService';
import {
    ANY_DATE,
    BLOCK_TYPE,
    PAYMENT_METHOD_LABEL,
    TIME_SLOTS,
    findBlockAt,
    findBookingAt,
    formatPrice,
} from '../services/scheduleServiceStaff';
import { createStaffApi, getStaffAccountId } from '../services/staffApiService';
import { createConversationSeeds } from '../services/supportServiceStaff';

const TOAST_DURATION = 3500;
const NOTIFICATION_REFRESH_MS = 60000;
const COURT_STATUS_MAINTENANCE = 'Bảo trì';
const COURT_STATUS_FREE = 'Trống';

// Lỗi do không gọi được máy chủ (khác lỗi nghiệp vụ 400/404/409 mà máy chủ trả về)
const isNetworkError = (error) => !error?.cause?.response;

// Nơi giữ toàn bộ dữ liệu & thao tác của phân hệ Nhân viên.
// Sân, đơn đặt, thông báo, hồ sơ lấy từ Backend (/api/staff/...).
// Sự cố sân, bàn giao ca, tin nhắn hỗ trợ chưa có bảng trong CSDL nên chỉ lưu tạm trên trình duyệt.
const StaffDataProvider = ({ children }) => {
    const [api] = useState(() => createStaffApi(getStaffAccountId(authService.getCurrentUser())));

    // Hồ sơ nhân viên: hiện tên từ phiên đăng nhập trong lúc chờ Backend trả về
    const [staff, setStaff] = useState(() => {
        const user = authService.getCurrentUser();
        return {
            name: user?.fullName || 'Nhân viên',
            code: '',
            email: user?.email || '',
            role: '',
            shiftText: '',
            facility: null,
        };
    });
    const facilityRef = useRef(null);

    const [courts, setCourts] = useState([]);
    const [bookingMap, setBookingMap] = useState({}); // mã đơn -> đơn (gộp các ngày đã tải)
    const [notifications, setNotifications] = useState([]);
    const [connection, setConnection] = useState({ status: 'loading', message: '' }); // loading | ok | error
    const [incidents, setIncidents] = useState([]);
    const [sessionActivities, setSessionActivities] = useState([]);
    const [conversations, setConversations] = useState(() => createConversationSeeds(new Date()));
    const [handover, setHandover] = useState(null);
    const [toasts, setToasts] = useState([]);
    const counterRef = useRef({ toast: 0, activity: 0, incident: 0 });

    const nextId = useCallback((kind) => {
        counterRef.current[kind] += 1;
        return counterRef.current[kind];
    }, []);

    const bookings = useMemo(() => Object.values(bookingMap), [bookingMap]);
    const courtName = useCallback((courtId) => courts.find((c) => c.id === courtId)?.name ?? courtId, [courts]);

    // ---------- Thông báo nhanh (toast) ----------
    const dismissToast = useCallback((id) => {
        setToasts((list) => list.filter((t) => t.id !== id));
    }, []);

    const pushToast = useCallback(
        (message, tone = 'success') => {
            const id = nextId('toast');
            setToasts((list) => [...list, { id, message, tone }]);
            setTimeout(() => dismissToast(id), TOAST_DURATION);
        },
        [nextId, dismissToast]
    );

    // ---------- Trạng thái kết nối máy chủ ----------
    const markOnline = useCallback(() => setConnection((c) => (c.status === 'ok' ? c : { status: 'ok', message: '' })), []);

    // Ghi nhận lỗi rồi ném tiếp để trang hiển thị; lỗi mạng thì bật dải cảnh báo mất kết nối
    const handleError = useCallback((error) => {
        if (isNetworkError(error)) setConnection({ status: 'error', message: error.message });
        throw error;
    }, []);

    // ---------- Nhật ký ca (các thao tác chưa có dấu thời gian trong CSDL) ----------
    const logActivity = useCallback(
        (type, text) => {
            const id = `NK-${nextId('activity')}`;
            setSessionActivities((list) => [{ id, type, text, at: Date.now() }, ...list]);
        },
        [nextId]
    );

    // ---------- Đơn đặt sân ----------
    const upsertBookings = useCallback((list) => {
        setBookingMap((prev) => {
            const next = { ...prev };
            list.forEach((b) => {
                next[b.id] = b;
            });
            return next;
        });
    }, []);

    // Thay toàn bộ đơn của 1 ngày bằng dữ liệu mới nhất từ máy chủ
    const replaceDay = useCallback((dateKey, list) => {
        setBookingMap((prev) => {
            const next = {};
            Object.values(prev).forEach((b) => {
                if (b.dateKey !== dateKey) next[b.id] = b;
            });
            list.forEach((b) => {
                next[b.id] = b;
            });
            return next;
        });
    }, []);

    const loadBookings = useCallback(
        async (dateKey) => {
            try {
                const list = await api.getBookingsByDate(dateKey);
                replaceDay(dateKey, list);
                markOnline();
                return list;
            } catch (error) {
                return handleError(error);
            }
        },
        [api, replaceDay, markOnline, handleError]
    );

    const searchBookings = useCallback(
        async (keyword) => {
            try {
                const list = await api.searchBookings(keyword);
                upsertBookings(list);
                return list;
            } catch (error) {
                return handleError(error);
            }
        },
        [api, upsertBookings, handleError]
    );

    // ---------- Sân ----------
    const loadCourts = useCallback(async () => {
        try {
            const list = await api.getCourts(facilityRef.current);
            setCourts(list);
            markOnline();
            return list;
        } catch (error) {
            return handleError(error);
        }
    }, [api, markOnline, handleError]);

    // ---------- Tải dữ liệu ban đầu: hồ sơ (kèm giờ mở cửa), sân, thông báo ----------
    const loadBase = useCallback(async () => {
        setConnection((c) => (c.status === 'ok' ? c : { status: 'loading', message: '' }));
        try {
            const profile = await api.getProfile();
            facilityRef.current = profile.facility;
            setStaff(profile);
            const [courtList, notificationList] = await Promise.all([api.getCourts(profile.facility), api.getNotifications()]);
            setCourts(courtList);
            setNotifications(notificationList);
            setConnection({ status: 'ok', message: '' });
        } catch (error) {
            setConnection({ status: 'error', message: error.message });
        }
    }, [api]);

    useEffect(() => {
        // Gọi API khi mở phân hệ; setState xảy ra sau khi có kết quả nên không gây render lặp
        // eslint-disable-next-line react-hooks/set-state-in-effect
        loadBase();
    }, [loadBase]);

    // Tự tải lại thông báo định kỳ
    useEffect(() => {
        const timer = setInterval(() => {
            api.getNotifications().then(setNotifications).catch(() => {});
        }, NOTIFICATION_REFRESH_MS);
        return () => clearInterval(timer);
    }, [api]);

    // Sân đang bảo trì: chặn mọi khung giờ từ hôm nay trở đi trên lưới lịch sân
    const blocks = useMemo(
        () =>
            courts
                .filter((c) => c.status === COURT_STATUS_MAINTENANCE)
                .map((c) => ({
                    id: `BT-${c.id}`,
                    courtId: c.id,
                    dateKey: ANY_DATE,
                    slotIndexes: TIME_SLOTS.map((_, i) => i),
                    type: BLOCK_TYPE.BAO_TRI,
                    note: 'Sân đang bảo trì, tạm ngừng nhận đặt',
                    customer: '',
                    phone: '',
                    channel: '',
                    expiresAt: null,
                })),
        [courts]
    );

    const isSlotFree = useCallback(
        (courtId, dateKey, slotIndexes) => {
            const now = new Date();
            return slotIndexes.every(
                (i) => !findBookingAt(bookings, courtId, dateKey, i) && !findBlockAt(blocks, courtId, dateKey, i, now)
            );
        },
        [bookings, blocks]
    );

    // ---------- Thao tác trên đơn (gọi API, cập nhật lại dữ liệu) ----------
    const quoteBooking = useCallback(async (form) => api.quote(form), [api]);

    const createBooking = useCallback(
        async (form) => {
            try {
                const booking = await api.createBooking(form);
                upsertBookings([booking]);
                logActivity('create', `Tạo đơn ${booking.code} · ${booking.customer} · ${courtName(booking.courtId)}`);
                return booking;
            } catch (error) {
                return handleError(error);
            }
        },
        [api, upsertBookings, logActivity, courtName, handleError]
    );

    // Các thao tác đổi trạng thái sân (check-in, trả sân) cần tải lại danh sách sân
    const runBookingAction = useCallback(
        async (request, { reloadCourts = false } = {}) => {
            try {
                const booking = await request();
                upsertBookings([booking]);
                if (reloadCourts) await loadCourts();
                return booking;
            } catch (error) {
                return handleError(error);
            }
        },
        [upsertBookings, loadCourts, handleError]
    );

    // collect = true: thu luôn toàn bộ số tiền còn lại khi nhận sân
    const checkIn = useCallback(
        (booking, { collect = false, method = 'tien_mat' } = {}) =>
            runBookingAction(() => api.checkIn(booking.id, collect ? method : null), { reloadCourts: true }),
        [api, runBookingAction]
    );

    const collectPayment = useCallback(
        (booking, method) => runBookingAction(() => api.collectPayment(booking.id, method)),
        [api, runBookingAction]
    );

    // method: hình thức thu nếu đơn còn nợ tiền (Backend chỉ cho trả sân khi đã thu đủ)
    const finishBooking = useCallback(
        (booking, method = null) => runBookingAction(() => api.checkOut(booking.id, method), { reloadCourts: true }),
        [api, runBookingAction]
    );

    const cancelBooking = useCallback(
        async (booking, reason) => {
            const updated = await runBookingAction(() => api.cancelBooking(booking.id, reason));
            logActivity('cancel', `Hủy đơn ${booking.code} · ${reason}`);
            return updated;
        },
        [api, runBookingAction, logActivity]
    );

    // ---------- Bảo trì / mở lại sân ----------
    const setCourtMaintenance = useCallback(
        async (courtId, maintenance, note = '') => {
            try {
                await api.setCourtStatus(courtId, maintenance ? COURT_STATUS_MAINTENANCE : COURT_STATUS_FREE);
                await loadCourts();
                logActivity(
                    maintenance ? 'block' : 'unblock',
                    maintenance ? `Bảo trì ${courtName(courtId)}${note ? ` · ${note}` : ''}` : `Mở lại ${courtName(courtId)}`
                );
            } catch (error) {
                handleError(error);
            }
        },
        [api, loadCourts, logActivity, courtName, handleError]
    );

    // ---------- Sự cố (CSDL chưa có bảng: lưu tạm trên trình duyệt) ----------
    const reportIncident = useCallback(
        ({ courtId, title, severity }) => {
            const id = `SC-${String(nextId('incident')).padStart(3, '0')}`;
            setIncidents((list) => [{ id, courtId, title, severity, status: 'moi', reportedBy: staff.name, at: Date.now() }, ...list]);
            logActivity('incident', `Báo sự cố ${courtName(courtId)}: ${title}`);
        },
        [nextId, logActivity, courtName, staff.name]
    );

    const updateIncidentStatus = useCallback((id, status) => {
        setIncidents((list) => list.map((i) => (i.id === id ? { ...i, status, updatedAt: Date.now() } : i)));
    }, []);

    // ---------- Hỗ trợ khách hàng (dữ liệu mẫu, chờ thống nhất với chức năng chat của nhóm) ----------
    const sendMessage = useCallback((conversationId, text) => {
        setConversations((list) =>
            list.map((c) =>
                c.id === conversationId
                    ? { ...c, unread: 0, messages: [...c.messages, { id: `${c.id}-${c.messages.length + 1}`, from: 'staff', text, at: Date.now() }] }
                    : c
            )
        );
    }, []);

    const readConversation = useCallback((id) => {
        setConversations((list) => list.map((c) => (c.id === id && c.unread > 0 ? { ...c, unread: 0 } : c)));
    }, []);

    // ---------- Thông báo ----------
    const markNotificationRead = useCallback(
        (id) => {
            setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
            api.markNotificationRead(id).catch(() => pushToast('Chưa lưu được trạng thái đã đọc', 'error'));
        },
        [api, pushToast]
    );

    const markAllNotificationsRead = useCallback(() => {
        setNotifications((list) => list.map((n) => (n.read ? n : { ...n, read: true })));
        api.markAllNotificationsRead().catch(() => pushToast('Chưa lưu được trạng thái đã đọc', 'error'));
    }, [api, pushToast]);

    // ---------- Bàn giao ca (CSDL chưa có bảng: lưu tạm trên trình duyệt) ----------
    const confirmHandover = useCallback(
        (note) => {
            setHandover({ at: Date.now(), note });
            logActivity('handover', 'Xác nhận bàn giao ca');
        },
        [logActivity]
    );

    // ---------- Tiền đã thu & nhật ký ca suy ra từ dữ liệu đơn ----------
    // Chỉ tính tiền thu tại quầy (tiền mặt, chuyển khoản, QR), không tính đơn khách trả online
    const payments = useMemo(
        () =>
            bookings
                .filter((b) => b.paymentStatus === 'Đã thanh toán' && b.paidAt && b.paymentMethod && b.paymentMethod !== 'online')
                .map((b) => ({ id: `TT-${b.id}`, bookingId: b.id, code: b.code, amount: b.total, method: b.paymentMethod, at: b.paidAt })),
        [bookings]
    );

    const activities = useMemo(() => {
        const fromBookings = [];
        bookings.forEach((b) => {
            if (b.checkedInAt) {
                fromBookings.push({ id: `CI-${b.id}`, type: 'checkin', text: `Check-in ${b.code} · ${b.customer}`, at: b.checkedInAt });
            }
            if (b.finishedAt) {
                fromBookings.push({ id: `TS-${b.id}`, type: 'finish', text: `Trả sân ${b.code} · ${courtName(b.courtId)}`, at: b.finishedAt });
            }
        });
        const fromPayments = payments.map((p) => ({
            id: `TH-${p.bookingId}`,
            type: 'payment',
            text: `Thu ${formatPrice(p.amount)} (${PAYMENT_METHOD_LABEL[p.method]}) · ${p.code}`,
            at: p.at,
        }));
        return [...sessionActivities, ...fromBookings, ...fromPayments].sort((a, b) => b.at - a.at);
    }, [bookings, payments, sessionActivities, courtName]);

    const value = useMemo(
        () => ({
            staff,
            courts,
            bookings,
            blocks,
            payments,
            activities,
            incidents,
            notifications,
            conversations,
            handover,
            toasts,
            connection,
            retryConnection: loadBase,
            pushToast,
            dismissToast,
            loadBookings,
            loadCourts,
            searchBookings,
            isSlotFree,
            quoteBooking,
            createBooking,
            checkIn,
            collectPayment,
            finishBooking,
            cancelBooking,
            setCourtMaintenance,
            reportIncident,
            updateIncidentStatus,
            sendMessage,
            readConversation,
            markNotificationRead,
            markAllNotificationsRead,
            confirmHandover,
        }),
        [
            staff,
            courts,
            bookings,
            blocks,
            payments,
            activities,
            incidents,
            notifications,
            conversations,
            handover,
            toasts,
            connection,
            loadBase,
            pushToast,
            dismissToast,
            loadBookings,
            loadCourts,
            searchBookings,
            isSlotFree,
            quoteBooking,
            createBooking,
            checkIn,
            collectPayment,
            finishBooking,
            cancelBooking,
            setCourtMaintenance,
            reportIncident,
            updateIncidentStatus,
            sendMessage,
            readConversation,
            markNotificationRead,
            markAllNotificationsRead,
            confirmHandover,
        ]
    );

    return <StaffDataContext.Provider value={value}>{children}</StaffDataContext.Provider>;
};

export default StaffDataProvider;
