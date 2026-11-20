import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StaffDataContext } from './staffDataContext';
import { authService } from '../../auth/services/authService';
import {
    BLOCK_TYPE,
    BLOCK_TYPE_LABEL,
    BOOKING_STATUS,
    PAYMENT_METHOD_LABEL,
    TIME_SLOTS,
    createSeedData,
    findBlockAt,
    findBookingAt,
    formatPrice,
    formatSlotLabel,
    getRemaining,
} from '../services/scheduleServiceStaff';
import { createOperationsSeedData } from '../services/operationsServiceStaff';
import { createConversationSeeds } from '../services/supportServiceStaff';

const TOAST_DURATION = 3500;
const HOLD_SWEEP_INTERVAL = 15000;

const idNumber = (id) => Number(String(id).replace(/\D/g, '')) || 0;

// Nơi giữ toàn bộ dữ liệu & thao tác của phân hệ Nhân viên.
// Hiện dùng dữ liệu mẫu trong bộ nhớ; khi có Backend chỉ cần thay phần thân
// các hàm bên dưới bằng lời gọi API, các trang giao diện giữ nguyên.
const StaffDataProvider = ({ children }) => {
    const [initial] = useState(() => {
        const now = new Date();
        const schedule = createSeedData(now);
        return {
            ...schedule,
            ...createOperationsSeedData(now, schedule),
            conversations: createConversationSeeds(now),
        };
    });

    const [staff] = useState(() => {
        const user = authService.getCurrentUser();
        return {
            name: user?.fullName || 'Nhân viên',
            code: user?.staffCode || 'NV-0000',
            email: user?.email || '',
        };
    });

    const courts = initial.courts;
    const [bookings, setBookings] = useState(initial.bookings);
    const [blocks, setBlocks] = useState(initial.blocks);
    const [payments, setPayments] = useState(initial.payments);
    const [activities, setActivities] = useState(initial.activities);
    const [incidents, setIncidents] = useState(initial.incidents);
    const [notifications, setNotifications] = useState(initial.notifications);
    const [conversations, setConversations] = useState(initial.conversations);
    const [handover, setHandover] = useState(null);
    const [toasts, setToasts] = useState([]);

    // Bộ đếm sinh mã mới (#SHB-106, SC-015...)
    const counterRef = useRef({
        booking: Math.max(...initial.bookings.map((b) => idNumber(b.id))),
        block: initial.blocks.length,
        incident: Math.max(...initial.incidents.map((i) => idNumber(i.id))),
        payment: initial.payments.length,
        activity: initial.activities.length,
        toast: 0,
    });

    const nextId = useCallback((kind) => {
        counterRef.current[kind] += 1;
        return counterRef.current[kind];
    }, []);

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

    // ---------- Nhật ký ca ----------
    const logActivity = useCallback(
        (type, text) => {
            const id = `HD-${nextId('activity')}`;
            setActivities((list) => [{ id, type, text, at: Date.now() }, ...list]);
        },
        [nextId]
    );

    const recordPayment = useCallback(
        (booking, amount, method) => {
            if (amount <= 0) return;
            const id = `PT-${nextId('payment')}`;
            setPayments((list) => [...list, { id, bookingId: booking.id, code: booking.code, amount, method, at: Date.now() }]);
            logActivity('payment', `Thu ${formatPrice(amount)} (${PAYMENT_METHOD_LABEL[method]}) · ${booking.code}`);
        },
        [nextId, logActivity]
    );

    // Tự hủy các ô "Giữ tạm" đã hết 10 phút
    useEffect(() => {
        const timer = setInterval(() => {
            const nowMs = Date.now();
            setBlocks((list) => {
                const next = list.filter((b) => b.type !== BLOCK_TYPE.GIU_TAM || b.expiresAt > nowMs);
                return next.length === list.length ? list : next;
            });
        }, HOLD_SWEEP_INTERVAL);
        return () => clearInterval(timer);
    }, []);

    // ---------- Đơn đặt sân ----------
    const isSlotFree = useCallback(
        (courtId, dateKey, slotIndexes) => {
            const now = new Date();
            return slotIndexes.every(
                (i) => !findBookingAt(bookings, courtId, dateKey, i) && !findBlockAt(blocks, courtId, dateKey, i, now)
            );
        },
        [bookings, blocks]
    );

    const createBooking = useCallback(
        ({ courtId, dateKey, slotIndexes, customer, phone, source = 'tai_quay', method = 'tien_mat', payNow = 0, discount = 0, note = '' }) => {
            const court = courts.find((c) => c.id === courtId);
            const sorted = [...slotIndexes].sort((a, b) => a - b);
            if (!court || sorted.length === 0) return null;

            const subtotal = sorted.reduce((sum, i) => sum + court.prices[i], 0);
            const total = Math.max(0, subtotal - discount);
            const id = `SHB-${nextId('booking')}`;
            const booking = {
                id,
                code: `#${id}`,
                courtId,
                dateKey,
                slotIndexes: sorted,
                customer,
                phone,
                source,
                activity: '',
                fixed: false,
                note,
                subtotal,
                discount,
                total,
                paid: Math.min(payNow, total),
                status: BOOKING_STATUS.CHO_NHAN_SAN,
                createdAt: Date.now(),
            };
            setBookings((list) => [...list, booking]);
            logActivity('create', `Tạo đơn ${booking.code} · ${customer} · ${court.name}`);
            recordPayment(booking, booking.paid, method);
            return booking;
        },
        [courts, nextId, logActivity, recordPayment]
    );

    const checkIn = useCallback(
        (booking, { amount = 0, method = 'tien_mat' } = {}) => {
            const pay = Math.min(amount, getRemaining(booking));
            setBookings((list) =>
                list.map((b) =>
                    b.id === booking.id
                        ? { ...b, status: BOOKING_STATUS.DANG_SU_DUNG, checkedInAt: Date.now(), paid: b.paid + pay }
                        : b
                )
            );
            logActivity('checkin', `Check-in ${booking.code} · ${booking.customer}`);
            recordPayment(booking, pay, method);
        },
        [logActivity, recordPayment]
    );

    const collectPayment = useCallback(
        (booking, amount, method) => {
            const pay = Math.min(amount, getRemaining(booking));
            if (pay <= 0) return;
            setBookings((list) => list.map((b) => (b.id === booking.id ? { ...b, paid: b.paid + pay } : b)));
            recordPayment(booking, pay, method);
        },
        [recordPayment]
    );

    const finishBooking = useCallback(
        (booking) => {
            setBookings((list) =>
                list.map((b) => (b.id === booking.id ? { ...b, status: BOOKING_STATUS.HOAN_THANH, finishedAt: Date.now() } : b))
            );
            logActivity('finish', `Trả sân ${booking.code} · ${courtName(booking.courtId)}`);
        },
        [logActivity, courtName]
    );

    const cancelBooking = useCallback(
        (booking, reason) => {
            setBookings((list) =>
                list.map((b) =>
                    b.id === booking.id ? { ...b, status: BOOKING_STATUS.DA_HUY, cancelReason: reason, cancelledAt: Date.now() } : b
                )
            );
            logActivity('cancel', `Hủy đơn ${booking.code} · ${reason}`);
        },
        [logActivity]
    );

    // ---------- Khóa / bảo trì / giữ chỗ ----------
    const addBlock = useCallback(
        ({ courtId, dateKey, slotIndexes, type, note }) => {
            const id = `BL-${nextId('block')}`;
            const sorted = [...slotIndexes].sort((a, b) => a - b);
            setBlocks((list) => [
                ...list,
                { id, courtId, dateKey, slotIndexes: sorted, type, note, customer: '', phone: '', channel: '', expiresAt: null, createdAt: Date.now() },
            ]);
            logActivity('block', `${BLOCK_TYPE_LABEL[type]} ${courtName(courtId)} · ${note}`);
        },
        [nextId, logActivity, courtName]
    );

    // Mở lại 1 khung giờ trong một lần khóa (các khung khác vẫn giữ nguyên)
    const releaseBlockSlot = useCallback(
        (block, slotIndex) => {
            setBlocks((list) =>
                list.flatMap((b) => {
                    if (b.id !== block.id) return [b];
                    const rest = b.slotIndexes.filter((i) => i !== slotIndex);
                    return rest.length > 0 ? [{ ...b, slotIndexes: rest }] : [];
                })
            );
            logActivity('unblock', `Mở lại ${courtName(block.courtId)} · ${formatSlotLabel(TIME_SLOTS[slotIndex])}`);
        },
        [logActivity, courtName]
    );

    const confirmHold = useCallback(
        (block) => {
            const booking = createBooking({
                courtId: block.courtId,
                dateKey: block.dateKey,
                slotIndexes: block.slotIndexes,
                customer: block.customer || 'Khách giữ chỗ',
                phone: block.phone,
                source: 'web',
            });
            setBlocks((list) => list.filter((b) => b.id !== block.id));
            return booking;
        },
        [createBooking]
    );

    // ---------- Sự cố ----------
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

    // ---------- Hỗ trợ khách hàng ----------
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
    const markNotificationRead = useCallback((id) => {
        setNotifications((list) => list.map((n) => (n.id === id ? { ...n, read: true } : n)));
    }, []);

    const markAllNotificationsRead = useCallback(() => {
        setNotifications((list) => list.map((n) => (n.read ? n : { ...n, read: true })));
    }, []);

    // ---------- Bàn giao ca ----------
    const confirmHandover = useCallback(
        (note) => {
            setHandover({ at: Date.now(), note });
            logActivity('handover', 'Xác nhận bàn giao ca');
        },
        [logActivity]
    );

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
            pushToast,
            dismissToast,
            isSlotFree,
            createBooking,
            checkIn,
            collectPayment,
            finishBooking,
            cancelBooking,
            addBlock,
            releaseBlockSlot,
            confirmHold,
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
            pushToast,
            dismissToast,
            isSlotFree,
            createBooking,
            checkIn,
            collectPayment,
            finishBooking,
            cancelBooking,
            addBlock,
            releaseBlockSlot,
            confirmHold,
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
