import { useEffect } from 'react';
import { X } from 'lucide-react';

// Khung hộp thoại dùng chung: bấm nền tối hoặc phím Esc để đóng
const ModalStaff = ({ title, subtitle, onClose, children, footer, width = 'max-w-md' }) => {
    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-xs p-4"
            onMouseDown={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                className={`w-full ${width} bg-white rounded-2xl shadow-xl overflow-hidden`}
                onMouseDown={(e) => e.stopPropagation()}
            >
                <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-100">
                    <div className="min-w-0">
                        <p className="text-base font-semibold text-gray-900">{title}</p>
                        {subtitle && <div className="mt-1">{subtitle}</div>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Đóng"
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="px-5 py-4 max-h-[70vh] overflow-y-auto">{children}</div>

                {footer && (
                    <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-4 bg-gray-50 border-t border-gray-100">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ModalStaff;
