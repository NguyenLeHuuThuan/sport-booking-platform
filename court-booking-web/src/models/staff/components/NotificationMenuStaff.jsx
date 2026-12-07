import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CalendarPlus, Wallet, TriangleAlert, MessageCircle, Timer, Sparkles } from 'lucide-react';
import { useStaffData } from '../context/staffDataContext';
import { useNow } from '../hooks/useNowStaff';
import { formatTimeAgo } from '../services/scheduleServiceStaff';

const TYPE_STYLE = {
    booking: { icon: CalendarPlus, cls: 'bg-[#E8F3EC] text-[#146C43]' },
    payment: { icon: Wallet, cls: 'bg-amber-50 text-amber-600' },
    incident: { icon: TriangleAlert, cls: 'bg-red-50 text-red-600' },
    support: { icon: MessageCircle, cls: 'bg-sky-50 text-sky-600' },
    hold: { icon: Timer, cls: 'bg-slate-100 text-slate-600' },
    system: { icon: Sparkles, cls: 'bg-violet-50 text-violet-600' },
};

const NotificationMenuStaff = () => {
    const navigate = useNavigate();
    const { notifications, markNotificationRead, markAllNotificationsRead } = useStaffData();
    const now = useNow(30000);
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    const unreadCount = notifications.filter((n) => !n.read).length;
    const sorted = [...notifications].sort((a, b) => b.at - a.at);

    // Bấm ra ngoài thì đóng hộp thông báo
    useEffect(() => {
        if (!open) return undefined;
        const handleClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    const openNotification = (item) => {
        markNotificationRead(item.id);
        setOpen(false);
        navigate(item.link, item.linkState ? { state: item.linkState } : undefined);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`relative p-2 rounded-lg transition ${open ? 'bg-gray-100 text-gray-900' : 'text-gray-700 hover:bg-gray-100'}`}
                title="Thông báo"
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-4 h-4 px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden z-40">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900">
                            Thông báo {unreadCount > 0 && <span className="text-gray-500 font-normal">({unreadCount} chưa đọc)</span>}
                        </p>
                        {unreadCount > 0 && (
                            <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#146C43] hover:underline">
                                Đánh dấu đã đọc
                            </button>
                        )}
                    </div>
                    {sorted.length === 0 && <p className="px-4 py-8 text-center text-sm text-gray-500">Chưa có thông báo nào.</p>}
                    <ul className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                        {sorted.map((item) => {
                            const style = TYPE_STYLE[item.type] ?? TYPE_STYLE.system;
                            const Icon = style.icon;
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => openNotification(item)}
                                        className={`w-full text-left px-4 py-3 flex gap-3 hover:bg-gray-50 transition ${item.read ? '' : 'bg-[#F3FAF6]'}`}
                                    >
                                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${style.cls}`}>
                                            <Icon className="w-4 h-4" />
                                        </span>
                                        <span className="flex-1 min-w-0">
                                            <span className="block text-[13px] font-semibold text-gray-900">{item.title}</span>
                                            <span className="block text-xs text-gray-600 line-clamp-2">{item.body}</span>
                                            <span className="block text-[11px] text-gray-400 mt-1">{formatTimeAgo(item.at, now)}</span>
                                        </span>
                                        {!item.read && <span className="w-2 h-2 rounded-full bg-[#146C43] mt-1.5 shrink-0" />}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default NotificationMenuStaff;
