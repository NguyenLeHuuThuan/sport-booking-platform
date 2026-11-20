import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Star, Headset, TicketPercent, CreditCard, ChartColumn } from 'lucide-react';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { formatTimeAgo } from '../services/formatServiceOwner';

const TYPE_STYLE = {
    review: { icon: Star, cls: 'bg-amber-50 text-amber-600' },
    admin: { icon: Headset, cls: 'bg-sky-50 text-sky-600' },
    voucher: { icon: TicketPercent, cls: 'bg-[#E8F3EC] text-[#146C43]' },
    member: { icon: CreditCard, cls: 'bg-violet-50 text-violet-600' },
    revenue: { icon: ChartColumn, cls: 'bg-slate-100 text-slate-600' },
};

const NotificationMenuOwner = () => {
    const navigate = useNavigate();
    const { notifications, markNotificationRead, markAllNotificationsRead } = useOwnerData();
    const now = useNowOwner(30000);
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);

    const unreadCount = notifications.filter((n) => !n.read).length;
    const sorted = [...notifications].sort((a, b) => b.at - a.at);

    useEffect(() => {
        if (!open) return undefined;
        const handleClick = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    const openItem = (item) => {
        markNotificationRead(item.id);
        setOpen(false);
        navigate(item.link);
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                type="button"
                title="Thông báo"
                onClick={() => setOpen((v) => !v)}
                className={`relative w-10 h-10 rounded-xl flex items-center justify-center transition ${open ? 'bg-gray-200 text-gray-900' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
            >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                        {unreadCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-96 max-w-[calc(100vw-2rem)] bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden z-40">
                    <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                        <p className="text-sm font-semibold text-gray-900">
                            Thông báo {unreadCount > 0 && <span className="font-normal text-gray-500">({unreadCount} chưa đọc)</span>}
                        </p>
                        {unreadCount > 0 && (
                            <button type="button" onClick={markAllNotificationsRead} className="text-xs font-semibold text-[#146C43] hover:underline">
                                Đánh dấu đã đọc
                            </button>
                        )}
                    </div>
                    <ul className="max-h-96 overflow-y-auto divide-y divide-gray-50">
                        {sorted.map((item) => {
                            const style = TYPE_STYLE[item.type] ?? TYPE_STYLE.revenue;
                            const Icon = style.icon;
                            return (
                                <li key={item.id}>
                                    <button
                                        type="button"
                                        onClick={() => openItem(item)}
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

export default NotificationMenuOwner;
