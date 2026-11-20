import { useState } from 'react';
import { ImagePlus, Check } from 'lucide-react';
import ModalOwner from './ModalOwner';
import { BTN, INPUT, LABEL } from './uiOwner';
import { AMENITIES, COURT_TYPES, COURT_TYPE_BY_KEY } from '../services/courtServiceOwner';

// Biểu mẫu Đăng ký sân mới (gửi Admin duyệt) hoặc Chỉnh sửa thông tin sân
const CourtFormModalOwner = ({ court, onClose, onSubmit }) => {
    const editing = Boolean(court);
    const [form, setForm] = useState(() => ({
        name: court?.name ?? '',
        type: court?.type ?? 'pickleball',
        surface: court?.surface ?? '',
        capacity: String(court?.capacity ?? COURT_TYPE_BY_KEY.pickleball.defaultCapacity),
        amenities: court?.amenities ?? ['Đèn LED'],
        description: court?.description ?? '',
    }));
    const [photos, setPhotos] = useState([]);
    const [error, setError] = useState('');

    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const toggleAmenity = (item) =>
        update('amenities', form.amenities.includes(item) ? form.amenities.filter((a) => a !== item) : [...form.amenities, item]);

    const changeType = (type) => {
        setForm((f) => ({ ...f, type, capacity: String(COURT_TYPE_BY_KEY[type].defaultCapacity) }));
    };

    const submit = () => {
        const capacity = Number(form.capacity);
        let message = '';
        if (!form.name.trim()) message = 'Vui lòng nhập tên sân.';
        else if (!Number.isInteger(capacity) || capacity < 2 || capacity > 30) message = 'Sức chứa từ 2 đến 30 người.';
        else if (!editing && photos.length === 0) message = 'Thêm ít nhất 1 ảnh thực tế để Admin xét duyệt.';
        setError(message);
        if (message) return;
        onSubmit({
            name: form.name.trim(),
            type: form.type,
            surface: form.surface.trim() || 'Chưa cập nhật',
            capacity,
            amenities: form.amenities,
            description: form.description.trim(),
        });
    };

    return (
        <ModalOwner
            title={editing ? `Chỉnh sửa ${court.name}` : 'Đăng ký sân mới'}
            subtitle={editing ? 'Thay đổi được cập nhật ngay trên ứng dụng khách hàng' : 'Hồ sơ sẽ được gửi tới Admin SportSlot để phê duyệt trước khi mở bán'}
            onClose={onClose}
            width="max-w-2xl"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Hủy
                    </button>
                    <button type="button" className={BTN.primary} onClick={submit}>
                        {editing ? 'Lưu thay đổi' : 'Gửi hồ sơ duyệt'}
                    </button>
                </>
            }
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="court-name" className={LABEL}>
                        Tên sân
                    </label>
                    <input id="court-name" value={form.name} onChange={(e) => update('name', e.target.value)} placeholder="Ví dụ: Pickleball D4" className={INPUT} />
                </div>
                <div>
                    <label htmlFor="court-type" className={LABEL}>
                        Loại sân
                    </label>
                    <select id="court-type" value={form.type} disabled={editing} onChange={(e) => changeType(e.target.value)} className={`${INPUT} disabled:opacity-60`}>
                        {COURT_TYPES.map((t) => (
                            <option key={t.key} value={t.key}>
                                {t.label}
                            </option>
                        ))}
                    </select>
                </div>
                <div>
                    <label htmlFor="court-surface" className={LABEL}>
                        Mặt sân
                    </label>
                    <input id="court-surface" value={form.surface} onChange={(e) => update('surface', e.target.value)} placeholder="Ví dụ: Acrylic 3 lớp" className={INPUT} />
                </div>
                <div>
                    <label htmlFor="court-capacity" className={LABEL}>
                        Sức chứa (người)
                    </label>
                    <input id="court-capacity" inputMode="numeric" value={form.capacity} onChange={(e) => update('capacity', e.target.value.replace(/\D/g, ''))} className={INPUT} />
                </div>
                <div className="sm:col-span-2">
                    <p className={LABEL}>Tiện ích</p>
                    <div className="flex flex-wrap gap-2">
                        {AMENITIES.map((item) => {
                            const active = form.amenities.includes(item);
                            return (
                                <button
                                    key={item}
                                    type="button"
                                    onClick={() => toggleAmenity(item)}
                                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${active ? 'border-[#146C43] bg-[#E8F3EC] text-[#146C43]' : 'border-gray-200 text-gray-600 hover:border-gray-300'
                                        }`}
                                >
                                    {active && <Check className="h-3 w-3" />}
                                    {item}
                                </button>
                            );
                        })}
                    </div>
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="court-desc" className={LABEL}>
                        Mô tả
                    </label>
                    <textarea
                        id="court-desc"
                        rows={3}
                        value={form.description}
                        onChange={(e) => update('description', e.target.value)}
                        placeholder="Điểm nổi bật của sân, quy định riêng..."
                        className={`${INPUT} resize-none`}
                    />
                </div>
                {!editing && (
                    <div className="sm:col-span-2">
                        <p className={LABEL}>Ảnh thực tế (gửi Admin duyệt)</p>
                        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-gray-300 px-4 py-3 text-sm text-gray-600 hover:border-[#146C43]/50">
                            <ImagePlus className="h-5 w-5 text-[#146C43]" />
                            <span className="flex-1">{photos.length ? `Đã chọn ${photos.length} ảnh: ${photos.join(', ')}` : 'Chọn ảnh mặt sân, ánh sáng, khu vực chờ...'}</span>
                            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => setPhotos([...e.target.files].map((f) => f.name))} />
                        </label>
                    </div>
                )}
            </div>
            {error && <p className="mt-3 text-xs font-medium text-red-600">{error}</p>}
        </ModalOwner>
    );
};

export default CourtFormModalOwner;
