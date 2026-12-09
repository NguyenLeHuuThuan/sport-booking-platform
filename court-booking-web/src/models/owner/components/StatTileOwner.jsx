import { CARD } from './uiOwner';

const TONES = {
    green: 'bg-[#E8F3EC] text-[#146C43]',
    blue: 'bg-sky-50 text-sky-600',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    slate: 'bg-slate-100 text-slate-600',
};

// Ô thống kê nhỏ: nhãn · giá trị · ghi chú (số lớn dùng chữ số tỉ lệ, không tabular)
const StatTileOwner = ({ icon: Icon, label, value, hint, tone = 'green' }) => {
    return (
        <div className={`${CARD} p-4 flex items-start gap-3`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{label}</p>
                <p className="text-xl font-semibold text-gray-900 mt-0.5 truncate">{value}</p>
                {hint && <p className="text-[11px] text-gray-500 mt-0.5">{hint}</p>}
            </div>
        </div>
    );
};

export default StatTileOwner;
