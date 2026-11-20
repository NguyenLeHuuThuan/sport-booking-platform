import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { formatPhone, maskPhone } from '../services/scheduleServiceStaff';

// Số điện thoại khách được che mặc định (0987 *** 321), bấm biểu tượng mắt mới hiện đầy đủ
const PhoneRevealStaff = ({ phone, className = '' }) => {
    const [visible, setVisible] = useState(false);

    if (!phone) return <span className="text-gray-400">Không có</span>;

    return (
        <span className={`inline-flex items-center gap-1.5 ${className}`}>
            <span className="tabular-nums">{visible ? formatPhone(phone) : maskPhone(phone)}</span>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    setVisible((v) => !v);
                }}
                title={visible ? 'Ẩn số điện thoại' : 'Hiện số điện thoại'}
                className="text-gray-400 hover:text-[#146C43] transition"
            >
                {visible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
        </span>
    );
};

export default PhoneRevealStaff;
