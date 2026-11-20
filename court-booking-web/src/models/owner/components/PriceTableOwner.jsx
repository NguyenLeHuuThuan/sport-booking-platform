import { useState } from 'react';
import { Sparkles, Copy, RotateCcw, Save, Clock3 } from 'lucide-react';
import { BTN, CARD, INPUT, LABEL, segmentClass } from './uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { COURT_TYPES, DAY_TYPES, PRICE_BANDS } from '../services/courtServiceOwner';

const OPEN_OPTIONS = ['05:00', '05:30', '06:00', '06:30', '07:00'];
const CLOSE_OPTIONS = ['21:00', '22:00', '23:00', '24:00'];
const SLOT_OPTIONS = [60, 90, 120];

const roundTen = (value) => Math.round(value / 10) * 10;
const average = (table) => {
    const all = Object.values(table).flat();
    return all.reduce((a, b) => a + b, 0) / all.length;
};

// Bảng giá theo khung giờ: ô nền đậm hơn = giá cao hơn (một màu, nhạt -> đậm)
const PriceTableOwner = () => {
    const { prices, savePrices, opening, saveOpening, pushToast } = useOwnerData();
    const [draft, setDraft] = useState(prices);
    const [dayType, setDayType] = useState('weekday');
    const [openDraft, setOpenDraft] = useState(opening);

    const table = draft[dayType];
    const dirty = JSON.stringify(draft) !== JSON.stringify(prices);
    const values = Object.values(table).flat();
    const min = Math.min(...values);
    const max = Math.max(...values);
    const tint = (v) => `rgba(20, 108, 67, ${0.05 + (max === min ? 0 : (v - min) / (max - min)) * 0.25})`;
    const change = (average(table) / average(prices[dayType]) - 1) * 100;

    const setCell = (typeKey, bandIndex, raw) => {
        const value = Math.min(5000, Number(raw.replace(/\D/g, '')) || 0);
        setDraft((d) => ({
            ...d,
            [dayType]: { ...d[dayType], [typeKey]: d[dayType][typeKey].map((v, i) => (i === bandIndex ? value : v)) },
        }));
    };

    const bumpGoldenHour = () => {
        setDraft((d) => ({
            ...d,
            [dayType]: Object.fromEntries(
                Object.entries(d[dayType]).map(([k, row]) => [k, row.map((v, i) => (PRICE_BANDS[i].golden ? roundTen(v * 1.1) : v))])
            ),
        }));
    };

    const copyToWeekend = () => {
        setDraft((d) => ({
            ...d,
            weekend: Object.fromEntries(Object.entries(d.weekday).map(([k, row]) => [k, row.map((v) => roundTen(v * 1.15))])),
        }));
        setDayType('weekend');
    };

    const save = () => {
        savePrices(draft);
        pushToast('Đã lưu bảng giá, áp dụng cho các đơn đặt mới');
    };

    const saveHours = () => {
        saveOpening(openDraft);
        pushToast(`Giờ mở cửa: ${openDraft.open} - ${openDraft.close}, mỗi lượt ${openDraft.slotMinutes} phút`);
    };

    return (
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px] items-start">
            <section className={`${CARD} p-5 min-w-0`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-[17px] font-bold text-gray-900">Bảng giá theo khung giờ</h2>
                        <p className="mt-0.5 text-xs text-gray-500">Đơn vị: nghìn đồng / lượt 90 phút. Thay đổi áp dụng cho đơn đặt mới.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F4F8] p-1">
                        {DAY_TYPES.map((d) => (
                            <button key={d.key} type="button" onClick={() => setDayType(d.key)} className={segmentClass(dayType === d.key)}>
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full border-separate border-spacing-1.5 text-sm">
                        <thead>
                            <tr>
                                <th className="px-2 py-2 text-left text-xs font-semibold text-gray-500">Loại sân</th>
                                {PRICE_BANDS.map((band) => (
                                    <th key={band.key} className="px-2 py-2 text-center">
                                        <span className={`inline-flex items-center gap-1 text-xs font-semibold ${band.golden ? 'text-amber-700' : 'text-gray-700'}`}>
                                            {band.golden && <Sparkles className="h-3.5 w-3.5" />}
                                            {band.label}
                                        </span>
                                        <span className="block text-[10.5px] font-medium text-gray-400">{band.range}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {COURT_TYPES.map((type) => (
                                <tr key={type.key}>
                                    <td className="whitespace-nowrap px-2 text-[13px] font-semibold text-gray-800">{type.label}</td>
                                    {table[type.key].map((value, i) => {
                                        const changed = value !== prices[dayType][type.key][i];
                                        return (
                                            <td key={PRICE_BANDS[i].key} className="p-0">
                                                <label
                                                    className={`flex items-center rounded-lg px-2 py-2 transition focus-within:ring-2 focus-within:ring-[#146C43]/40 ${changed ? 'ring-2 ring-amber-400' : ''}`}
                                                    style={{ backgroundColor: tint(value) }}
                                                >
                                                    <input
                                                        aria-label={`Giá ${type.label} khung ${PRICE_BANDS[i].label}`}
                                                        inputMode="numeric"
                                                        value={value}
                                                        onChange={(e) => setCell(type.key, i, e.target.value)}
                                                        className="w-full min-w-12 bg-transparent text-right text-sm font-semibold text-gray-900 tabular-nums focus:outline-none"
                                                    />
                                                    <span className="ml-0.5 text-xs text-gray-600">k</span>
                                                </label>
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-gray-500">
                    <span className="flex items-center gap-2">
                        Giá thấp
                        <span className="h-2 w-24 rounded-full bg-linear-to-r from-[#146C43]/5 to-[#146C43]/30" />
                        Giá cao
                    </span>
                    <span className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rounded-sm ring-2 ring-amber-400" /> Ô đã sửa, chưa lưu
                    </span>
                    <span>
                        Giá trung bình {DAY_TYPES.find((d) => d.key === dayType).label.toLowerCase()}:{' '}
                        <b className={change > 0 ? 'text-emerald-700' : change < 0 ? 'text-red-600' : 'text-gray-700'}>
                            {change > 0 ? '+' : ''}
                            {change.toFixed(1)}%
                        </b>{' '}
                        so với bảng đang áp dụng
                    </span>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
                    <button type="button" className={BTN.soft} onClick={bumpGoldenHour}>
                        <Sparkles className="h-4 w-4" /> Tăng giờ vàng +10%
                    </button>
                    {dayType === 'weekday' && (
                        <button type="button" className={BTN.soft} onClick={copyToWeekend}>
                            <Copy className="h-4 w-4" /> Sao chép sang cuối tuần (+15%)
                        </button>
                    )}
                    <div className="ml-auto flex gap-2">
                        <button type="button" className={BTN.secondary} disabled={!dirty} onClick={() => setDraft(prices)}>
                            <RotateCcw className="h-4 w-4" /> Hoàn tác
                        </button>
                        <button type="button" className={BTN.primary} disabled={!dirty} onClick={save}>
                            <Save className="h-4 w-4" /> Lưu bảng giá
                        </button>
                    </div>
                </div>
            </section>

            <section className={`${CARD} p-5`}>
                <h2 className="flex items-center gap-2 text-[15px] font-bold text-gray-900">
                    <Clock3 className="h-4 w-4 text-[#146C43]" /> Giờ mở cửa
                </h2>
                <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="open-time" className={LABEL}>
                                Mở cửa
                            </label>
                            <select id="open-time" value={openDraft.open} onChange={(e) => setOpenDraft((o) => ({ ...o, open: e.target.value }))} className={INPUT}>
                                {OPEN_OPTIONS.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="close-time" className={LABEL}>
                                Đóng cửa
                            </label>
                            <select id="close-time" value={openDraft.close} onChange={(e) => setOpenDraft((o) => ({ ...o, close: e.target.value }))} className={INPUT}>
                                {CLOSE_OPTIONS.map((t) => (
                                    <option key={t}>{t}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    <div>
                        <p className={LABEL}>Thời lượng mỗi lượt</p>
                        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#F1F4F8] p-1">
                            {SLOT_OPTIONS.map((m) => (
                                <button key={m} type="button" onClick={() => setOpenDraft((o) => ({ ...o, slotMinutes: m }))} className={segmentClass(openDraft.slotMinutes === m)}>
                                    {m} phút
                                </button>
                            ))}
                        </div>
                    </div>
                    <button type="button" className={`${BTN.primary} w-full`} onClick={saveHours}>
                        Lưu giờ mở cửa
                    </button>
                    <p className="text-[11px] text-gray-500 leading-relaxed">
                        Khung giờ đặt sân trên ứng dụng khách hàng sẽ được tạo lại theo giờ mở cửa và thời lượng mỗi lượt.
                    </p>
                </div>
            </section>
        </div>
    );
};

export default PriceTableOwner;
