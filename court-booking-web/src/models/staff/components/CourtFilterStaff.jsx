import { COURT_TYPES, STATUS_LEGEND } from '../services/scheduleServiceStaff';

const CourtFilterStaff = ({ activeType, onChange, counts }) => {
    return (
        <section className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3 space-y-3">
            {/* Tab lọc theo loại sân */}
            <div className="flex flex-wrap gap-2">
                {COURT_TYPES.map((type) => {
                    const isActive = activeType === type.key;
                    return (
                        <button
                            key={type.key}
                            onClick={() => onChange(type.key)}
                            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-medium transition ${isActive
                                ? 'bg-[#146C43] text-white'
                                : 'bg-[#EEF2F7] text-gray-800 hover:bg-[#E2E8F0]'
                                }`}
                        >
                            {type.label}
                            <span
                                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-md ${isActive ? 'bg-white text-[#146C43]' : 'text-gray-500'
                                    }`}
                            >
                                {counts[type.key] ?? 0}
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* Chú thích trạng thái */}
            <div className="flex flex-wrap gap-x-4 gap-y-1">
                {STATUS_LEGEND.map((item) => (
                    <span key={item.key} className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-700">
                        <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                        {item.label}
                    </span>
                ))}
            </div>
        </section>
    );
};

export default CourtFilterStaff;
