import { useState } from 'react';
import { Shuffle } from 'lucide-react';
import ModalOwner from './ModalOwner';
import VoucherTicketOwner from './VoucherTicketOwner';
import { BTN, INPUT, LABEL, segmentClass } from './uiOwner';
import { TIME_WINDOWS, VOUCHER_SPORTS } from '../services/marketingServiceOwner';
import { addDays, toDateKey } from '../services/formatServiceOwner';

const CODE_PATTERN = /^[A-Z0-9]{4,12}$/;
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

const parseDateKey = (key) => {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d).getTime();
};

const digits = (value) => Number(String(value).replace(/\D/g, '')) || 0;

const VoucherFormModalOwner = ({ existingCodes, onClose, onSubmit }) => {
    const [form, setForm] = useState(() => {
        const today = new Date();
        return {
            code: '',
            title: '',
            type: 'percent',
            value: '10',
            maxDiscount: '50000',
            minOrder: '0',
            limit: '100',
            perCustomer: '1',
            start: toDateKey(today),
            end: toDateKey(addDays(today, 30)),
            sports: ['all'],
            timeWindow: 'all',
        };
    });
    const [error, setError] = useState('');

    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    const randomCode = () => {
        let suffix = '';
        for (let i = 0; i < 6; i += 1) suffix += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
        update('code', `AS${suffix}`);
    };

    const toggleSport = (key) => {
        if (key === 'all') {
            update('sports', ['all']);
            return;
        }
        const rest = form.sports.filter((s) => s !== 'all');
        const next = rest.includes(key) ? rest.filter((s) => s !== key) : [...rest, key];
        update('sports', next.length ? next : ['all']);
    };

    const startAt = parseDateKey(form.start);
    const endAt = parseDateKey(form.end) + 86399999;
    const draft = {
        code: form.code,
        title: form.title,
        type: form.type,
        value: digits(form.value),
        maxDiscount: form.type === 'percent' ? digits(form.maxDiscount) : 0,
        minOrder: digits(form.minOrder),
        limit: digits(form.limit),
        perCustomer: Math.max(1, digits(form.perCustomer)),
        sports: form.sports,
        timeWindow: form.timeWindow,
        startAt,
        endAt,
        status: 'dang_chay',
        used: 0,
        usedThisMonth: 0,
    };

    const submit = () => {
        let message = '';
        if (!CODE_PATTERN.test(form.code)) message = 'Mã gồm 4 - 12 ký tự chữ in hoa hoặc số, không dấu.';
        else if (existingCodes.includes(form.code)) message = 'Mã này đã tồn tại.';
        else if (!form.title.trim()) message = 'Nhập tên chương trình.';
        else if (draft.value <= 0) message = 'Mức giảm phải lớn hơn 0.';
        else if (form.type === 'percent' && draft.value > 90) message = 'Giảm theo % tối đa 90%.';
        else if (draft.limit <= 0) message = 'Hạn mức sử dụng phải lớn hơn 0.';
        else if (endAt <= startAt) message = 'Ngày kết thúc phải sau ngày bắt đầu.';
        setError(message);
        if (message) return;
        // Ngày bắt đầu ở tương lai -> voucher ở trạng thái "Lên lịch"
        onSubmit({ ...draft, title: form.title.trim(), status: startAt > Date.now() ? 'len_lich' : 'dang_chay' });
    };

    return (
        <ModalOwner
            title="Tạo voucher mới"
            subtitle="Voucher chỉ áp dụng cho các sân thuộc A-Sport Complex"
            onClose={onClose}
            width="max-w-2xl"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        Tạo voucher
                    </button>
                </>
            }
        >
            <div className="mb-5">
                <p className={LABEL}>Xem trước</p>
                <VoucherTicketOwner voucher={draft} preview />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="v-code" className={LABEL}>
                        Mã voucher
                    </label>
                    <div className="flex gap-2">
                        <input
                            id="v-code"
                            value={form.code}
                            onChange={(e) => update('code', e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12))}
                            placeholder="VD: CUOINAM20"
                            className={`${INPUT} font-mono uppercase`}
                        />
                        <button type="button" onClick={randomCode} className={BTN.soft} title="Tạo mã ngẫu nhiên">
                            <Shuffle className="h-4 w-4" />
                        </button>
                    </div>
                </div>
                <div>
                    <label htmlFor="v-title" className={LABEL}>
                        Tên chương trình
                    </label>
                    <input id="v-title" value={form.title} onChange={(e) => update('title', e.target.value)} placeholder="VD: Cuối năm rộn ràng" className={INPUT} />
                </div>

                <div>
                    <p className={LABEL}>Kiểu giảm</p>
                    <div className="grid grid-cols-2 gap-1 rounded-xl bg-[#F1F4F8] p-1">
                        <button type="button" className={segmentClass(form.type === 'percent')} onClick={() => setForm((f) => ({ ...f, type: 'percent', value: '10' }))}>
                            Theo %
                        </button>
                        <button type="button" className={segmentClass(form.type === 'amount')} onClick={() => setForm((f) => ({ ...f, type: 'amount', value: '50000' }))}>
                            Số tiền cố định
                        </button>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="v-value" className={LABEL}>
                            {form.type === 'percent' ? 'Mức giảm (%)' : 'Số tiền giảm (đ)'}
                        </label>
                        <input id="v-value" inputMode="numeric" value={form.value} onChange={(e) => update('value', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                    {form.type === 'percent' && (
                        <div>
                            <label htmlFor="v-max" className={LABEL}>
                                Giảm tối đa (đ)
                            </label>
                            <input id="v-max" inputMode="numeric" value={form.maxDiscount} onChange={(e) => update('maxDiscount', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                        </div>
                    )}
                </div>

                <div>
                    <label htmlFor="v-min" className={LABEL}>
                        Đơn tối thiểu (đ)
                    </label>
                    <input id="v-min" inputMode="numeric" value={form.minOrder} onChange={(e) => update('minOrder', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="v-limit" className={LABEL}>
                            Tổng lượt dùng
                        </label>
                        <input id="v-limit" inputMode="numeric" value={form.limit} onChange={(e) => update('limit', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                    <div>
                        <label htmlFor="v-per" className={LABEL}>
                            Lượt / khách
                        </label>
                        <input id="v-per" inputMode="numeric" value={form.perCustomer} onChange={(e) => update('perCustomer', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                </div>

                <div>
                    <label htmlFor="v-start" className={LABEL}>
                        Bắt đầu
                    </label>
                    <input id="v-start" type="date" value={form.start} onChange={(e) => e.target.value && update('start', e.target.value)} className={INPUT} />
                </div>
                <div>
                    <label htmlFor="v-end" className={LABEL}>
                        Kết thúc
                    </label>
                    <input id="v-end" type="date" value={form.end} onChange={(e) => e.target.value && update('end', e.target.value)} className={INPUT} />
                </div>

                <div>
                    <p className={LABEL}>Áp dụng cho môn</p>
                    <div className="flex flex-wrap gap-1.5">
                        {VOUCHER_SPORTS.map((s) => {
                            const active = form.sports.includes(s.key);
                            return (
                                <button
                                    key={s.key}
                                    type="button"
                                    onClick={() => toggleSport(s.key)}
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${active ? 'border-[#146C43] bg-[#E8F3EC] text-[#146C43]' : 'border-gray-200 text-gray-600'}`}
                                >
                                    {s.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div>
                    <label htmlFor="v-window" className={LABEL}>
                        Khung giờ áp dụng
                    </label>
                    <select id="v-window" value={form.timeWindow} onChange={(e) => update('timeWindow', e.target.value)} className={INPUT}>
                        {TIME_WINDOWS.map((w) => (
                            <option key={w.key} value={w.key}>
                                {w.label}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}
        </ModalOwner>
    );
};

export default VoucherFormModalOwner;
