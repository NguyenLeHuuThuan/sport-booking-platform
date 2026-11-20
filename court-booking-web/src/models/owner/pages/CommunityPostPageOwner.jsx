import { useState } from 'react';
import { Send, ShieldCheck, Eye, Heart, MessageCircle, Pin, PinOff, Trash2, TicketPercent, Clock3, Megaphone } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import ConfirmModalOwner from '../components/ConfirmModalOwner';
import { BTN, CARD, INPUT, INPUT_BASE, LABEL, chipClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { COVER_PRESETS, POST_STATUS, POST_TYPES } from '../services/engagementServiceOwner';
import { formatDateTime, formatTimeAgo } from '../services/formatServiceOwner';

const MAX_LENGTH = 500;
const EMPTY_FORM = { type: 'khuyen_mai', title: '', content: '', voucher: '', cover: 'forest', schedule: 'now', scheduledAt: '' };

const coverClass = (key) => COVER_PRESETS.find((c) => c.key === key)?.cls ?? COVER_PRESETS[0].cls;

// Bản xem trước giống thẻ bài đăng ở trang Cộng đồng phía khách hàng
const PostPreview = ({ form, facilityName }) => (
    <article className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#146C43] text-sm font-bold text-white">AS</span>
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-bold text-gray-900">{facilityName}</p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5E9] px-2 py-0.5 text-[10.5px] font-semibold text-[#146C43]">
                            <ShieldCheck className="h-3 w-3" /> Chủ sân xác thực
                        </span>
                    </div>
                    <p className="text-xs text-gray-400">{form.schedule === 'later' && form.scheduledAt ? `Hẹn đăng ${form.scheduledAt.replace('T', ' ')}` : 'Vừa xong'}</p>
                </div>
            </div>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${POST_TYPES[form.type].badge}`}>{POST_TYPES[form.type].label}</span>
        </div>
        <div className={`relative mt-4 h-40 overflow-hidden rounded-2xl bg-linear-to-br ${coverClass(form.cover)}`}>
            <Megaphone className="absolute -bottom-4 -right-2 h-32 w-32 text-white/10" />
            <p className="absolute bottom-4 left-4 right-4 text-lg font-bold leading-snug text-white">{form.title || 'Tiêu đề bài đăng của bạn'}</p>
        </div>
        <p className="mt-4 whitespace-pre-line text-[13px] leading-relaxed text-gray-700">{form.content || 'Nội dung chi tiết sẽ hiển thị ở đây...'}</p>
        {form.voucher && (
            <div className="mt-4 flex items-center gap-2 rounded-2xl border border-dashed border-[#146C43]/40 bg-[#F3FAF6] px-4 py-3">
                <TicketPercent className="h-5 w-5 text-[#146C43]" />
                <span className="text-sm text-gray-800">
                    Nhập mã <b className="font-mono text-[#146C43]">{form.voucher}</b> khi đặt sân
                </span>
            </div>
        )}
    </article>
);

const CommunityPostPageOwner = () => {
    const { posts, vouchers, facility, createPost, removePost, togglePinPost, pushToast } = useOwnerData();
    const now = useNowOwner(60000);
    const [form, setForm] = useState(EMPTY_FORM);
    const [error, setError] = useState('');
    const [removing, setRemoving] = useState(null);

    const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));
    const usableVouchers = vouchers.filter((v) => v.status === 'dang_chay' || v.status === 'len_lich');
    const sortedPosts = [...posts].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.at - a.at);

    const submit = () => {
        let message = '';
        if (form.title.trim().length < 10) message = 'Tiêu đề cần ít nhất 10 ký tự.';
        else if (form.content.trim().length < 20) message = 'Nội dung cần ít nhất 20 ký tự.';
        else if (form.schedule === 'later' && !form.scheduledAt) message = 'Chọn thời điểm hẹn đăng.';
        setError(message);
        if (message) return;
        createPost({
            type: form.type,
            title: form.title.trim(),
            content: form.content.trim(),
            voucher: form.voucher,
            cover: form.cover,
            scheduledAt: form.schedule === 'later' ? form.scheduledAt : null,
        });
        pushToast('Đã gửi bài đăng cho Admin kiểm duyệt');
        setForm(EMPTY_FORM);
    };

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Đăng tin Cộng đồng" description="Quảng bá khuyến mãi, giải đấu và thông báo tới cộng đồng người chơi SportSlot." />

            <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_420px]">
                <section className={`${CARD} p-5 space-y-4`}>
                    <div>
                        <p className={LABEL}>Loại tin</p>
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(POST_TYPES).map(([key, t]) => (
                                <button key={key} type="button" onClick={() => update('type', key)} className={chipClass(form.type === key)}>
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label htmlFor="post-title" className={LABEL}>
                            Tiêu đề
                        </label>
                        <input id="post-title" value={form.title} maxLength={120} onChange={(e) => update('title', e.target.value)} placeholder="VD: Giải bóng đá phủi cuối tuần - thưởng 10 triệu" className={INPUT} />
                    </div>
                    <div>
                        <div className="flex items-center justify-between">
                            <label htmlFor="post-content" className={LABEL}>
                                Nội dung
                            </label>
                            <span className={`text-[11px] ${form.content.length > MAX_LENGTH * 0.9 ? 'text-amber-700' : 'text-gray-400'}`}>
                                {form.content.length}/{MAX_LENGTH}
                            </span>
                        </div>
                        <textarea
                            id="post-content"
                            rows={5}
                            maxLength={MAX_LENGTH}
                            value={form.content}
                            onChange={(e) => update('content', e.target.value)}
                            placeholder="Thời gian, thể lệ, quyền lợi, cách đăng ký..."
                            className={`${INPUT} resize-none`}
                        />
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                            <label htmlFor="post-voucher" className={LABEL}>
                                Đính kèm voucher
                            </label>
                            <select id="post-voucher" value={form.voucher} onChange={(e) => update('voucher', e.target.value)} className={INPUT}>
                                <option value="">Không đính kèm</option>
                                {usableVouchers.map((v) => (
                                    <option key={v.code} value={v.code}>
                                        {v.code} · {v.title}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <p className={LABEL}>Ảnh bìa</p>
                            <div className="flex gap-2">
                                {COVER_PRESETS.map((c) => (
                                    <button
                                        key={c.key}
                                        type="button"
                                        title={c.label}
                                        aria-label={`Ảnh bìa ${c.label}`}
                                        onClick={() => update('cover', c.key)}
                                        className={`h-10 flex-1 rounded-lg bg-linear-to-br ${c.cls} transition ${form.cover === c.key ? 'ring-2 ring-[#146C43] ring-offset-2' : 'opacity-80 hover:opacity-100'}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                    <div>
                        <p className={LABEL}>Thời điểm đăng</p>
                        <div className="flex flex-wrap items-center gap-2">
                            <button type="button" onClick={() => update('schedule', 'now')} className={chipClass(form.schedule === 'now')}>
                                Đăng ngay sau khi duyệt
                            </button>
                            <button type="button" onClick={() => update('schedule', 'later')} className={chipClass(form.schedule === 'later')}>
                                <Clock3 className="h-3.5 w-3.5" /> Hẹn giờ
                            </button>
                            {form.schedule === 'later' && (
                                <input type="datetime-local" aria-label="Thời điểm hẹn đăng" value={form.scheduledAt} onChange={(e) => update('scheduledAt', e.target.value)} className={`${INPUT_BASE} w-60`} />
                            )}
                        </div>
                    </div>
                    {error && <p className="text-xs font-medium text-red-600">{error}</p>}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                        <p className="text-[11px] text-gray-500">Bài đăng được Admin kiểm duyệt trước khi hiển thị (thường dưới 30 phút).</p>
                        <button type="button" className={BTN.primary} onClick={submit}>
                            <Send className="h-4 w-4" /> Gửi duyệt & đăng
                        </button>
                    </div>
                </section>

                <div className="xl:sticky xl:top-20">
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">Xem trước trên trang Cộng đồng</p>
                    <PostPreview form={form} facilityName={facility.name} />
                </div>
            </div>

            <section className={`${CARD} p-5`}>
                <h2 className="text-[17px] font-bold text-gray-900">Bài đăng của cơ sở</h2>
                <ul className="mt-4 divide-y divide-gray-100">
                    {sortedPosts.map((post) => (
                        <li key={post.id} className="flex flex-wrap items-center gap-4 py-3">
                            <span className={`h-14 w-20 shrink-0 rounded-xl bg-linear-to-br ${coverClass(post.cover)}`} />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    {post.pinned && <Pin className="h-3.5 w-3.5 text-[#146C43]" />}
                                    <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${POST_TYPES[post.type].badge}`}>{POST_TYPES[post.type].label}</span>
                                    <span className={`rounded-md px-1.5 py-0.5 text-[10.5px] font-semibold ${POST_STATUS[post.status].badge}`}>{POST_STATUS[post.status].label}</span>
                                    {post.voucher && <span className="font-mono text-[10.5px] font-semibold text-[#146C43]">{post.voucher}</span>}
                                </div>
                                <p className="mt-1 truncate text-sm font-semibold text-gray-900">{post.title}</p>
                                {post.status === 'tu_choi' ? (
                                    <p className="text-[11px] text-red-600">Lý do: {post.rejectReason}</p>
                                ) : (
                                    <p className="text-[11px] text-gray-500">
                                        {post.scheduledAt ? `Hẹn đăng ${formatDateTime(post.scheduledAt)}` : formatTimeAgo(post.at, now)}
                                    </p>
                                )}
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-600 tabular-nums">
                                <span className="flex items-center gap-1" title="Lượt xem">
                                    <Eye className="h-3.5 w-3.5" /> {post.views.toLocaleString('vi-VN')}
                                </span>
                                <span className="flex items-center gap-1" title="Lượt thích">
                                    <Heart className="h-3.5 w-3.5" /> {post.likes}
                                </span>
                                <span className="flex items-center gap-1" title="Bình luận">
                                    <MessageCircle className="h-3.5 w-3.5" /> {post.comments}
                                </span>
                            </div>
                            <div className="flex gap-1">
                                {post.status === 'da_dang' && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            togglePinPost(post.id);
                                            pushToast(post.pinned ? 'Đã bỏ ghim bài đăng' : 'Đã ghim bài đăng lên đầu trang cơ sở', 'info');
                                        }}
                                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                                    >
                                        {post.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}
                                        {post.pinned ? 'Bỏ ghim' : 'Ghim'}
                                    </button>
                                )}
                                {(post.status === 'da_dang' || post.status === 'cho_duyet') && (
                                    <button type="button" onClick={() => setRemoving(post)} className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-red-600 hover:bg-red-50">
                                        <Trash2 className="h-3.5 w-3.5" /> Gỡ bài
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            {removing && (
                <ConfirmModalOwner
                    title="Gỡ bài đăng?"
                    message={`Bài "${removing.title}" sẽ không còn hiển thị trên trang Cộng đồng.`}
                    confirmLabel="Gỡ bài"
                    danger
                    onClose={() => setRemoving(null)}
                    onConfirm={() => {
                        removePost(removing.id);
                        pushToast('Đã gỡ bài đăng', 'info');
                        setRemoving(null);
                    }}
                />
            )}
        </div>
    );
};

export default CommunityPostPageOwner;
