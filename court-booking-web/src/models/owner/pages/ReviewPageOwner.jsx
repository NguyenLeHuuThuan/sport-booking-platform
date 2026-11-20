import { useState } from 'react';
import { ThumbsUp, ThumbsDown, Flag, Send, MessageSquareReply, ShieldAlert } from 'lucide-react';
import PageHeaderOwner from '../components/PageHeaderOwner';
import StarsOwner from '../components/StarsOwner';
import ConfirmModalOwner from '../components/ConfirmModalOwner';
import { BTN, CARD, INPUT, INPUT_BASE, chipClass, countBadgeClass } from '../components/uiOwner';
import { useOwnerData } from '../context/ownerDataContext';
import { useNowOwner } from '../hooks/useNowOwner';
import { RATING_DISTRIBUTION, REPLY_TEMPLATES, REVIEW_ASPECTS } from '../services/engagementServiceOwner';
import { formatTimeAgo, getInitials } from '../services/formatServiceOwner';

const FILTERS = [
    { key: 'all', label: 'Tất cả', match: () => true },
    { key: 'pending', label: 'Chưa phản hồi', match: (r) => !r.reply && !r.reported },
    { key: '5', label: '5 sao', match: (r) => r.rating === 5 },
    { key: '4', label: '4 sao', match: (r) => r.rating === 4 },
    { key: 'low', label: 'Từ 3 sao trở xuống', match: (r) => r.rating <= 3 },
];

const ReviewCard = ({ review, courtName, now, onReply, onReport }) => {
    const [draft, setDraft] = useState('');

    return (
        <article className={`${CARD} p-5`}>
            <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8F3EC] text-sm font-semibold text-[#146C43]">
                        {getInitials(review.customer)}
                    </span>
                    <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900">{review.customer}</p>
                        <p className="text-[11px] text-gray-500">
                            {courtName} · {formatTimeAgo(review.at, now)}
                        </p>
                    </div>
                </div>
                <StarsOwner value={review.rating} />
            </div>

            <p className="mt-3 text-sm leading-relaxed text-gray-800">{review.text}</p>

            {review.reported ? (
                <p className="mt-3 flex items-center gap-1.5 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600">
                    <ShieldAlert className="h-3.5 w-3.5" /> Đã báo cáo vi phạm, Admin đang xem xét. Đánh giá tạm ẩn khỏi trang sân.
                </p>
            ) : review.reply ? (
                <div className="mt-3 rounded-xl border-l-4 border-[#146C43] bg-[#F3FAF6] px-3 py-2.5">
                    <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#146C43]">
                        <MessageSquareReply className="h-3.5 w-3.5" /> Phản hồi của A-Sport · {formatTimeAgo(review.reply.at, now)}
                    </p>
                    <p className="mt-1 text-sm text-gray-800">{review.reply.text}</p>
                </div>
            ) : (
                <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                        {REPLY_TEMPLATES.map((t) => (
                            <button
                                key={t.label}
                                type="button"
                                onClick={() => setDraft(t.text)}
                                className="rounded-full border border-gray-200 px-2.5 py-1 text-[11px] font-medium text-gray-700 hover:border-[#146C43]/50 hover:text-[#146C43]"
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                    <textarea
                        rows={2}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="Viết phản hồi công khai cho khách hàng..."
                        aria-label={`Phản hồi đánh giá của ${review.customer}`}
                        className={`${INPUT} resize-none`}
                    />
                    <div className="flex items-center justify-between gap-2">
                        <button type="button" onClick={onReport} className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-red-600">
                            <Flag className="h-3.5 w-3.5" /> Báo cáo vi phạm
                        </button>
                        <button type="button" className={BTN.primary} disabled={!draft.trim()} onClick={() => onReply(draft.trim())}>
                            <Send className="h-4 w-4" /> Gửi phản hồi
                        </button>
                    </div>
                </div>
            )}
        </article>
    );
};

const ReviewPageOwner = () => {
    const { reviews, courts, replyReview, reportReview, pushToast } = useOwnerData();
    const now = useNowOwner(60000);
    const [filter, setFilter] = useState('all');
    const [sort, setSort] = useState('newest');
    const [reporting, setReporting] = useState(null);

    const courtName = (id) => courts.find((c) => c.id === id)?.name ?? id;
    const total = Object.values(RATING_DISTRIBUTION).reduce((a, b) => a + b, 0);
    const average = Object.entries(RATING_DISTRIBUTION).reduce((s, [star, n]) => s + Number(star) * n, 0) / total;
    const maxCount = Math.max(...Object.values(RATING_DISTRIBUTION));
    const replied = reviews.filter((r) => r.reply).length;
    const pending = reviews.filter((r) => !r.reply && !r.reported).length;

    const counts = Object.fromEntries(FILTERS.map((f) => [f.key, reviews.filter(f.match).length]));
    const visible = reviews
        .filter(FILTERS.find((f) => f.key === filter).match)
        .sort((a, b) => (sort === 'lowest' ? a.rating - b.rating || b.at - a.at : b.at - a.at));

    return (
        <div className="space-y-5">
            <PageHeaderOwner title="Đánh giá & Phản hồi" description="Lắng nghe khách hàng và phản hồi công khai để giữ uy tín cơ sở." />

            <div className="grid items-start gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
                <aside className="space-y-5 xl:sticky xl:top-20">
                    <section className={`${CARD} p-5`}>
                        <div className="flex items-end gap-3">
                            <p className="text-5xl font-bold leading-none text-gray-900">{average.toFixed(1).replace('.', ',')}</p>
                            <div className="pb-1">
                                <StarsOwner value={average} size="h-4 w-4" />
                                <p className="mt-1 text-xs text-gray-500">{total} đánh giá</p>
                            </div>
                        </div>
                        <ul className="mt-4 space-y-1.5">
                            {[5, 4, 3, 2, 1].map((star) => (
                                <li key={star} className="flex items-center gap-2 text-xs">
                                    <span className="w-8 text-gray-600">{star} sao</span>
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                                        <span className="block h-full rounded-r-[4px] bg-[#146C43]" style={{ width: `${(RATING_DISTRIBUTION[star] / maxCount) * 100}%` }} />
                                    </span>
                                    <span className="w-6 text-right tabular-nums text-gray-700">{RATING_DISTRIBUTION[star]}</span>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-[#F7F9FB] p-3 text-center">
                            <div>
                                <p className="text-[10.5px] text-gray-500">Tỷ lệ phản hồi (30 ngày)</p>
                                <p className="text-base font-semibold text-gray-900">{Math.round((replied / reviews.length) * 100)}%</p>
                            </div>
                            <div>
                                <p className="text-[10.5px] text-gray-500">Đang chờ phản hồi</p>
                                <p className={`text-base font-semibold ${pending ? 'text-amber-700' : 'text-gray-900'}`}>{pending}</p>
                            </div>
                        </div>
                    </section>

                    <section className={`${CARD} p-5`}>
                        <h2 className="text-[15px] font-bold text-gray-900">Khách hay nhắc tới</h2>
                        <ul className="mt-3 space-y-2">
                            {REVIEW_ASPECTS.map((a) => (
                                <li key={a.label} className="flex items-center gap-2 text-sm">
                                    {a.positive ? <ThumbsUp className="h-4 w-4 shrink-0 text-[#146C43]" /> : <ThumbsDown className="h-4 w-4 shrink-0 text-red-600" />}
                                    <span className="flex-1 text-gray-800">{a.label}</span>
                                    <span className="text-xs tabular-nums text-gray-500">{a.count} lượt</span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </aside>

                <div className="space-y-4 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                        {FILTERS.map((f) => (
                            <button key={f.key} type="button" onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
                                {f.label}
                                <span className={countBadgeClass(filter === f.key)}>{counts[f.key]}</span>
                            </button>
                        ))}
                        <select aria-label="Sắp xếp" value={sort} onChange={(e) => setSort(e.target.value)} className={`${INPUT_BASE} ml-auto w-48`}>
                            <option value="newest">Mới nhất</option>
                            <option value="lowest">Điểm thấp trước</option>
                        </select>
                    </div>

                    {visible.map((review) => (
                        <ReviewCard
                            key={review.id}
                            review={review}
                            courtName={courtName(review.courtId)}
                            now={now}
                            onReply={(text) => {
                                replyReview(review.id, text);
                                pushToast(`Đã phản hồi đánh giá của ${review.customer}`);
                            }}
                            onReport={() => setReporting(review)}
                        />
                    ))}
                    {visible.length === 0 && <p className="py-10 text-center text-sm text-gray-500">Không có đánh giá nào ở mục này.</p>}
                </div>
            </div>

            {reporting && (
                <ConfirmModalOwner
                    title="Báo cáo đánh giá vi phạm?"
                    message={`Đánh giá của "${reporting.customer}" sẽ được gửi Admin xem xét và tạm ẩn khỏi trang sân. Chỉ báo cáo khi nội dung spam, xúc phạm hoặc không đúng sự thật.`}
                    confirmLabel="Gửi báo cáo"
                    danger
                    onClose={() => setReporting(null)}
                    onConfirm={() => {
                        reportReview(reporting.id);
                        pushToast('Đã gửi báo cáo cho Admin', 'info');
                        setReporting(null);
                    }}
                />
            )}
        </div>
    );
};

export default ReviewPageOwner;
