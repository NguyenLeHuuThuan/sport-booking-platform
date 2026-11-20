import { CARD } from './uiStaff';

const TONES = {
    green: 'bg-[#E8F3EC] text-[#146C43]',
    amber: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    blue: 'bg-sky-50 text-sky-600',
    slate: 'bg-slate-100 text-slate-600',
};

const StatCardStaff = ({ icon: Icon, label, value, hint, tone = 'green' }) => {
    return (
        <div className={`${CARD} p-4 flex items-start gap-3`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${TONES[tone]}`}>
                <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
                <p className="text-xs font-medium text-gray-500">{label}</p>
                <p className="text-xl font-semibold text-gray-900 mt-0.5 tabular-nums truncate">{value}</p>
                {hint && <p className="text-[11px] text-gray-500 mt-0.5">{hint}</p>}
            </div>
        </div>
    );
};

export default StatCardStaff;
