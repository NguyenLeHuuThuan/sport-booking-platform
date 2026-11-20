import { CircleCheck, CircleAlert, Info, X } from 'lucide-react';
import { useStaffData } from '../context/staffDataContext';

const TONE_STYLE = {
    success: { cls: 'bg-[#146C43] text-white', icon: CircleCheck },
    error: { cls: 'bg-red-600 text-white', icon: CircleAlert },
    info: { cls: 'bg-gray-900 text-white', icon: Info },
};

// Thông báo nhanh góc dưới bên phải sau mỗi thao tác
const ToastStackStaff = () => {
    const { toasts, dismissToast } = useStaffData();

    return (
        <div className="fixed bottom-5 right-5 z-60 flex flex-col gap-2 w-80 max-w-[calc(100vw-2.5rem)]" aria-live="polite">
            {toasts.map((toast) => {
                const style = TONE_STYLE[toast.tone] ?? TONE_STYLE.success;
                const Icon = style.icon;
                return (
                    <div key={toast.id} className={`flex items-start gap-2.5 rounded-xl px-4 py-3 shadow-lg text-sm ${style.cls}`}>
                        <Icon className="w-4 h-4 mt-0.5 shrink-0" />
                        <p className="flex-1 leading-snug">{toast.message}</p>
                        <button type="button" onClick={() => dismissToast(toast.id)} aria-label="Đóng" className="opacity-70 hover:opacity-100">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
};

export default ToastStackStaff;
