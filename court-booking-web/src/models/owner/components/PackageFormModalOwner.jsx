import { useState } from 'react';
import ModalOwner from './ModalOwner';
import MembershipCardOwner from './MembershipCardOwner';
import { BTN, INPUT, LABEL } from './uiOwner';
import { PACKAGE_KINDS, PACKAGE_TIERS, VOUCHER_SPORTS } from '../services/marketingServiceOwner';

const digits = (value) => Number(String(value).replace(/\D/g, '')) || 0;

const PackageFormModalOwner = ({ onClose, onSubmit }) => {
    const [form, setForm] = useState({
        name: '',
        sport: 'all',
        tier: 'bac',
        kind: 'sessions',
        sessions: '10',
        discount: '10',
        price: '1000000',
        validityDays: '60',
        benefits: 'Ưu tiên giữ sân khung giờ vàng\nGửi xe miễn phí',
    });
    const [error, setError] = useState('');
    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

    const draft = {
        name: form.name,
        sport: form.sport,
        tier: form.tier,
        kind: form.kind,
        sessions: form.kind === 'sessions' ? digits(form.sessions) : 0,
        discount: form.kind === 'sessions' ? 0 : digits(form.discount),
        price: digits(form.price),
        validityDays: digits(form.validityDays),
        benefits: form.benefits
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
    };

    const submit = () => {
        let message = '';
        if (!draft.name.trim()) message = 'Nhập tên gói thẻ.';
        else if (draft.price < 100000) message = 'Giá gói tối thiểu 100.000đ.';
        else if (draft.validityDays < 7 || draft.validityDays > 365) message = 'Thời hạn từ 7 đến 365 ngày.';
        else if (draft.kind === 'sessions' && (draft.sessions < 1 || draft.sessions > 100)) message = 'Số buổi từ 1 đến 100.';
        else if (draft.kind !== 'sessions' && (draft.discount < 1 || draft.discount > 50)) message = 'Mức giảm từ 1% đến 50%.';
        setError(message);
        if (message) return;
        onSubmit({ ...draft, name: draft.name.trim() });
    };

    return (
        <ModalOwner
            title="Tạo gói thẻ thành viên"
            subtitle="Gói mới sẽ hiển thị cho khách hàng trên ứng dụng khi đang mở bán"
            onClose={onClose}
            width="max-w-2xl"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        Tạo gói thẻ
                    </button>
                </>
            }
        >
            <div className="grid gap-5 sm:grid-cols-[260px_minmax(0,1fr)]">
                <div>
                    <p className={LABEL}>Xem trước</p>
                    <MembershipCardOwner pkg={draft} />
                    <ul className="mt-3 space-y-1 text-xs text-gray-600">
                        {draft.benefits.map((b) => (
                            <li key={b}>• {b}</li>
                        ))}
                    </ul>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label htmlFor="pkg-name" className={LABEL}>
                            Tên gói
                        </label>
                        <input id="pkg-name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="VD: Thẻ 20 buổi Bóng đá" className={INPUT} />
                    </div>
                    <div>
                        <label htmlFor="pkg-sport" className={LABEL}>
                            Môn áp dụng
                        </label>
                        <select id="pkg-sport" value={form.sport} onChange={(e) => update('sport', e.target.value)} className={INPUT}>
                            {VOUCHER_SPORTS.map((s) => (
                                <option key={s.key} value={s.key}>
                                    {s.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="pkg-tier" className={LABEL}>
                            Hạng thẻ
                        </label>
                        <select id="pkg-tier" value={form.tier} onChange={(e) => update('tier', e.target.value)} className={INPUT}>
                            {Object.entries(PACKAGE_TIERS).map(([key, t]) => (
                                <option key={key} value={key}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label htmlFor="pkg-kind" className={LABEL}>
                            Loại quyền lợi
                        </label>
                        <select id="pkg-kind" value={form.kind} onChange={(e) => update('kind', e.target.value)} className={INPUT}>
                            {Object.entries(PACKAGE_KINDS).map(([key, label]) => (
                                <option key={key} value={key}>
                                    {label}
                                </option>
                            ))}
                        </select>
                    </div>
                    {form.kind === 'sessions' ? (
                        <div>
                            <label htmlFor="pkg-sessions" className={LABEL}>
                                Số buổi
                            </label>
                            <input id="pkg-sessions" inputMode="numeric" value={form.sessions} onChange={(e) => update('sessions', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                        </div>
                    ) : (
                        <div>
                            <label htmlFor="pkg-discount" className={LABEL}>
                                Mức giảm (%)
                            </label>
                            <input id="pkg-discount" inputMode="numeric" value={form.discount} onChange={(e) => update('discount', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                        </div>
                    )}
                    <div>
                        <label htmlFor="pkg-price" className={LABEL}>
                            Giá bán (đ)
                        </label>
                        <input id="pkg-price" inputMode="numeric" value={form.price} onChange={(e) => update('price', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                    <div>
                        <label htmlFor="pkg-days" className={LABEL}>
                            Thời hạn (ngày)
                        </label>
                        <input id="pkg-days" inputMode="numeric" value={form.validityDays} onChange={(e) => update('validityDays', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                    </div>
                    <div className="sm:col-span-2">
                        <label htmlFor="pkg-benefits" className={LABEL}>
                            Quyền lợi (mỗi dòng một ý)
                        </label>
                        <textarea id="pkg-benefits" rows={3} value={form.benefits} onChange={(e) => update('benefits', e.target.value)} className={`${INPUT} resize-none`} />
                    </div>
                </div>
            </div>
            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}
        </ModalOwner>
    );
};

export default PackageFormModalOwner;
