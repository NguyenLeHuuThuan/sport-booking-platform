import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CreditCard,
    Sparkles,
    Trophy,
    PiggyBank,
    MapPin,
    Calendar,
    Clock,
    CheckCircle2,
    RefreshCw,
    Search,
    ShieldCheck,
    AlertCircle,
    ArrowRight,
    History,
    X,
    Lock,
    Check,
} from 'lucide-react';
import { authService } from '../../auth/services/authService';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import {
    getMyMembershipCards,
    getMembershipPackages,
    registerMembershipPackage,
    renewMembershipCard,
    getMembershipUsageHistory,
} from '../services/membershipService';

const formatCurrency = (amount) =>
    new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(Number(amount || 0));

const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const [year, month, day] = String(dateStr).split('-');
    if (!year || !month || !day) return dateStr;
    return `${day}/${month}/${year}`;
};

const getTierStyle = (hangThe) => {
    const normalized = (hangThe || '').toLowerCase();
    if (normalized.includes('diamond') || normalized.includes('kim')) {
        return {
            label: 'Diamond',
            gradient: 'from-slate-900 via-emerald-950 to-teal-700',
            badge: 'bg-cyan-300/20 text-cyan-100 border-cyan-300/30',
            pill: 'bg-slate-900 text-white',
            accentText: 'text-cyan-200',
        };
    }
    if (normalized.includes('gold') || normalized.includes('vàng')) {
        return {
            label: 'Gold',
            gradient: 'from-amber-700 via-amber-600 to-yellow-500',
            badge: 'bg-yellow-100/25 text-yellow-50 border-yellow-200/40',
            pill: 'bg-amber-100 text-amber-800',
            accentText: 'text-yellow-100',
        };
    }
    return {
        label: hangThe || 'Silver',
        gradient: 'from-[#0f5132] via-[#146C43] to-emerald-500',
        badge: 'bg-white/20 text-white border-white/30',
        pill: 'bg-[#E8F5E9] text-[#146C43]',
        accentText: 'text-emerald-100',
    };
};

const getCardStatusBadge = (trangThai) => {
    if (trangThai === 'Đang hoạt động') {
        return 'bg-emerald-400/25 text-white border border-emerald-200/40';
    }
    if (trangThai === 'Hết hạn') {
        return 'bg-rose-500/30 text-rose-100 border border-rose-200/40';
    }
    return 'bg-gray-900/40 text-gray-200 border border-white/20';
};

const parseBenefits = (moTa) => {
    if (!moTa || !moTa.trim()) {
        return ['Áp dụng giảm giá tự động khi đặt sân tại cơ sở'];
    }
    return moTa
        .split(/[,;\n]+/)
        .map((item) => item.trim())
        .filter(Boolean);
};

export default function MembershipPageCustomer() {
    const navigate = useNavigate();
    const currentUser = authService.getCurrentUser();
    const maKH = currentUser?.maKhachHang || '';

    const [activeTab, setActiveTab] = useState('cards'); // 'cards' | 'packages' | 'history'
    const [cards, setCards] = useState([]);
    const [packages, setPackages] = useState([]);
    const [usageHistory, setUsageHistory] = useState([]);

    const [loading, setLoading] = useState(() => Boolean(maKH));
    const [error, setError] = useState('');
    const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text: string }

    // Bộ lọc danh sách thẻ của tôi & gói mở bán
    const [cardFilter, setCardFilter] = useState('all'); // 'all' | 'active' | 'inactive'
    const [packageSearch, setPackageSearch] = useState('');
    const [tierFilter, setTierFilter] = useState('all');

    // Modal xác nhận đăng ký / gia hạn
    const [confirmModal, setConfirmModal] = useState(null); // { mode: 'register' | 'renew', item: ... }
    const [submitting, setSubmitting] = useState(false);

    const fetchMembershipData = useCallback(async (customerId) => {
        const [cardsData, packagesData, historyData] = await Promise.all([
            getMyMembershipCards(customerId),
            getMembershipPackages(customerId),
            getMembershipUsageHistory(customerId),
        ]);
        return { cardsData, packagesData, historyData };
    }, []);

    const loadMembershipData = useCallback(async () => {
        if (!maKH) return;
        try {
            setLoading(true);
            setError('');
            const { cardsData, packagesData, historyData } = await fetchMembershipData(maKH);
            setCards(cardsData);
            setPackages(packagesData);
            setUsageHistory(historyData);
        } catch (err) {
            console.error('Lỗi tải dữ liệu thẻ thành viên:', err);
            setError(
                err?.response?.data?.message ||
                    'Không thể tải dữ liệu thẻ thành viên từ máy chủ. Vui lòng thử lại sau.'
            );
        } finally {
            setLoading(false);
        }
    }, [maKH, fetchMembershipData]);

    useEffect(() => {
        if (!maKH) return;
        let active = true;
        fetchMembershipData(maKH)
            .then(({ cardsData, packagesData, historyData }) => {
                if (!active) return;
                setCards(cardsData);
                setPackages(packagesData);
                setUsageHistory(historyData);
            })
            .catch((err) => {
                if (!active) return;
                console.error('Lỗi tải dữ liệu thẻ thành viên:', err);
                setError(
                    err?.response?.data?.message ||
                        'Không thể tải dữ liệu thẻ thành viên từ máy chủ. Vui lòng thử lại sau.'
                );
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [maKH, fetchMembershipData]);

    const summary = useMemo(() => {
        const activeCards = cards.filter((c) => c.trangThai === 'Đang hoạt động');
        const totalPoints = cards.reduce((sum, c) => sum + Number(c.diemTichLuy || 0), 0);
        const totalSavings = cards.reduce((sum, c) => sum + Number(c.tongTienTietKiem || 0), 0);
        return {
            activeCount: activeCards.length,
            totalCards: cards.length,
            totalPoints,
            totalSavings,
        };
    }, [cards]);

    const filteredCards = useMemo(() => {
        if (cardFilter === 'active') {
            return cards.filter((c) => c.trangThai === 'Đang hoạt động');
        }
        if (cardFilter === 'inactive') {
            return cards.filter((c) => c.trangThai !== 'Đang hoạt động');
        }
        return cards;
    }, [cards, cardFilter]);

    const filteredPackages = useMemo(() => {
        const q = packageSearch.trim().toLowerCase();
        return packages.filter((pkg) => {
            const matchQuery =
                !q ||
                (pkg.tenGoi || '').toLowerCase().includes(q) ||
                (pkg.tenCoSo || '').toLowerCase().includes(q) ||
                (pkg.diaChiCoSo || '').toLowerCase().includes(q);
            const tier = (pkg.hangThe || '').toLowerCase();
            const matchTier =
                tierFilter === 'all' ||
                (tierFilter === 'silver' && (tier.includes('silver') || tier.includes('bạc'))) ||
                (tierFilter === 'gold' && (tier.includes('gold') || tier.includes('vàng'))) ||
                (tierFilter === 'diamond' && (tier.includes('diamond') || tier.includes('kim')));
            return matchQuery && matchTier;
        });
    }, [packages, packageSearch, tierFilter]);

    const handleConfirmAction = async () => {
        if (!confirmModal || !maKH) return;
        try {
            setSubmitting(true);
            setNotice(null);

            if (confirmModal.mode === 'register') {
                const created = await registerMembershipPackage(maKH, confirmModal.item.maGoiThe);
                setNotice({
                    type: 'success',
                    text: `Đăng ký thành công gói "${created.tenGoi}" (Mã thẻ: ${created.maThe}). Ưu đãi giảm ${created.phanTramGiam}% đã sẵn sàng sử dụng!`,
                });
                setActiveTab('cards');
            } else if (confirmModal.mode === 'renew') {
                const renewed = await renewMembershipCard(confirmModal.item.maThe, maKH);
                setNotice({
                    type: 'success',
                    text: `Gia hạn thành công thẻ ${renewed.maThe}. Hạn sử dụng mới đến ${formatDate(renewed.ngayHetHan)} (+20 điểm tích lũy).`,
                });
            }

            setConfirmModal(null);
            await loadMembershipData();
        } catch (err) {
            setNotice({
                type: 'error',
                text:
                    err?.response?.data?.message ||
                    'Thao tác không thành công. Vui lòng kiểm tra lại và thử lại.',
            });
            setConfirmModal(null);
        } finally {
            setSubmitting(false);
        }
    };

    if (!maKH) {
        return <RequireLoginNoticeCustomer />;
    }

    return (
        <div className="max-w-7xl mx-auto py-6 space-y-6">
            {/* Header & Thống kê tổng quan */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                <div>
                    <span className="inline-flex items-center gap-1.5 bg-[#E8F5E9] text-[#146C43] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                        <CreditCard className="w-3.5 h-3.5" />
                        Hội viên SportHub
                    </span>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                        Thẻ Thành Viên
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Quản lý thẻ hội viên, theo dõi ưu đãi giảm giá tự động khi đặt sân và đăng ký gói mới tại các cơ sở.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={loadMembershipData}
                    disabled={loading}
                    className="inline-flex items-center gap-2 self-start lg:self-auto px-4 py-2.5 rounded-xl bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer disabled:opacity-60"
                >
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                    <span>Làm mới</span>
                </button>
            </div>

            {/* 3 Thẻ KPI tóm tắt */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Thẻ đang hoạt động
                        </p>
                        <p className="text-2xl font-extrabold text-gray-900 mt-1">
                            {summary.activeCount}
                            <span className="text-sm font-medium text-gray-400 ml-1.5">
                                / {summary.totalCards} thẻ
                            </span>
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-[#E8F5E9] text-[#146C43] flex items-center justify-center">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Tổng điểm tích lũy
                        </p>
                        <p className="text-2xl font-extrabold text-[#146C43] mt-1">
                            {summary.totalPoints.toLocaleString('vi-VN')}
                            <span className="text-sm font-medium text-gray-400 ml-1.5">điểm</span>
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <Trophy className="w-5 h-5" />
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex items-center justify-between">
                    <div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                            Tổng tiền đã tiết kiệm
                        </p>
                        <p className="text-2xl font-extrabold text-gray-900 mt-1">
                            {formatCurrency(summary.totalSavings)}
                        </p>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <PiggyBank className="w-5 h-5" />
                    </div>
                </div>
            </div>

            {/* Thông báo kết quả thao tác */}
            {notice && (
                <div
                    className={`rounded-2xl p-4 border flex items-start justify-between gap-3 ${
                        notice.type === 'success'
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                            : 'bg-rose-50 border-rose-200 text-rose-900'
                    }`}
                >
                    <div className="flex items-start gap-2.5 text-sm font-medium">
                        {notice.type === 'success' ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        ) : (
                            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                        )}
                        <span>{notice.text}</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => setNotice(null)}
                        className="text-gray-400 hover:text-gray-600 cursor-pointer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Lỗi tải dữ liệu */}
            {error && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex items-center justify-between gap-3 text-rose-800 text-sm">
                    <div className="flex items-center gap-2.5">
                        <AlertCircle className="w-5 h-5 shrink-0" />
                        <span>{error}</span>
                    </div>
                    <button
                        type="button"
                        onClick={loadMembershipData}
                        className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                    >
                        Thử lại
                    </button>
                </div>
            )}

            {/* Thanh điều hướng Tab */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-1.5 inline-flex flex-wrap gap-1">
                <button
                    type="button"
                    onClick={() => setActiveTab('cards')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        activeTab === 'cards'
                            ? 'bg-[#146C43] text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    <CreditCard className="w-4 h-4" />
                    <span>Thẻ của tôi ({cards.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('packages')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        activeTab === 'packages'
                            ? 'bg-[#146C43] text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    <Sparkles className="w-4 h-4" />
                    <span>Gói thẻ đang mở bán ({packages.length})</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('history')}
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
                        activeTab === 'history'
                            ? 'bg-[#146C43] text-white shadow-sm'
                            : 'text-gray-600 hover:bg-gray-100'
                    }`}
                >
                    <History className="w-4 h-4" />
                    <span>Lịch sử áp dụng ({usageHistory.length})</span>
                </button>
            </div>

            {/* Nội dung chính theo Tab */}
            {loading ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="bg-white rounded-3xl border border-gray-100 p-6 h-64 animate-pulse">
                            <div className="h-5 w-40 bg-gray-200 rounded mb-4" />
                            <div className="h-8 w-64 bg-gray-200 rounded mb-3" />
                            <div className="h-4 w-48 bg-gray-100 rounded mb-8" />
                            <div className="h-10 w-full bg-gray-100 rounded-xl" />
                        </div>
                    ))}
                </div>
            ) : (
                <>
                    {/* TAB 1: THẺ CỦA TÔI */}
                    {activeTab === 'cards' && (
                        <div className="space-y-5">
                            {cards.length > 0 && (
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        {[
                                            { key: 'all', label: `Tất cả (${cards.length})` },
                                            {
                                                key: 'active',
                                                label: `Đang hoạt động (${cards.filter((c) => c.trangThai === 'Đang hoạt động').length})`,
                                            },
                                            {
                                                key: 'inactive',
                                                label: `Hết hạn / Khóa (${cards.filter((c) => c.trangThai !== 'Đang hoạt động').length})`,
                                            },
                                        ].map((f) => (
                                            <button
                                                key={f.key}
                                                type="button"
                                                onClick={() => setCardFilter(f.key)}
                                                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                                                    cardFilter === f.key
                                                        ? 'bg-gray-900 text-white'
                                                        : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                                }`}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('packages')}
                                        className="text-sm font-semibold text-[#146C43] hover:underline inline-flex items-center gap-1 cursor-pointer"
                                    >
                                        <span>Đăng ký thêm gói mới</span>
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}

                            {filteredCards.length === 0 ? (
                                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center">
                                    <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#EEF2F6] text-[#146C43] flex items-center justify-center">
                                        <CreditCard className="w-8 h-8" />
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                                        {cards.length === 0
                                            ? 'Bạn chưa có thẻ thành viên nào'
                                            : 'Không có thẻ nào phù hợp bộ lọc'}
                                    </h3>
                                    <p className="text-sm text-gray-500 max-w-md mx-auto mb-5">
                                        Đăng ký gói thẻ hội viên tại cơ sở sân yêu thích để được tự động giảm giá mỗi lần đặt lịch.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab('packages')}
                                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold transition cursor-pointer"
                                    >
                                        <Sparkles className="w-4 h-4" />
                                        <span>Khám phá gói thẻ ngay</span>
                                    </button>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {filteredCards.map((card) => {
                                        const tier = getTierStyle(card.hangThe);
                                        const totalDays = Number(card.thoiHanNgay || 30);
                                        const daysLeft = Number(card.soNgayConLai || 0);
                                        const progressPct =
                                            card.trangThai === 'Đang hoạt động'
                                                ? Math.min(100, Math.max(5, Math.round((daysLeft / totalDays) * 100)))
                                                : 0;
                                        const isLocked = card.trangThai === 'Đã khóa';

                                        return (
                                            <div
                                                key={card.maThe}
                                                className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col"
                                            >
                                                {/* Mặt thẻ điện tử */}
                                                <div
                                                    className={`bg-gradient-to-br ${tier.gradient} text-white p-6 relative overflow-hidden`}
                                                >
                                                    <div className="flex items-start justify-between gap-3">
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                                <span
                                                                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${tier.badge}`}
                                                                >
                                                                    Hạng {tier.label} • Giảm {card.phanTramGiam}%
                                                                </span>
                                                                <span
                                                                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${getCardStatusBadge(card.trangThai)}`}
                                                                >
                                                                    {card.trangThai}
                                                                </span>
                                                            </div>
                                                            <h3 className="text-xl font-extrabold tracking-tight">
                                                                {card.tenGoi}
                                                            </h3>
                                                            <p className={`text-xs mt-1 flex items-center gap-1 ${tier.accentText}`}>
                                                                <MapPin className="w-3.5 h-3.5 shrink-0" />
                                                                <span>{card.tenCoSo}</span>
                                                            </p>
                                                        </div>

                                                        <div className="text-right shrink-0">
                                                            <span className="text-[10px] uppercase tracking-wider text-white/70 block">
                                                                Mã thẻ
                                                            </span>
                                                            <span className="font-mono text-sm font-bold bg-black/20 px-2.5 py-1 rounded-lg inline-block mt-0.5">
                                                                {card.maThe}
                                                            </span>
                                                        </div>
                                                    </div>

                                                    {/* Chỉ số trên thẻ */}
                                                    <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-white/20 text-xs">
                                                        <div>
                                                            <span className="text-white/70 block">Điểm tích lũy</span>
                                                            <span className="text-base font-bold">
                                                                {card.diemTichLuy ?? 0} điểm
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <span className="text-white/70 block">Đã áp dụng</span>
                                                            <span className="text-base font-bold">
                                                                {card.soLanSuDung ?? 0} lượt
                                                            </span>
                                                        </div>
                                                        <div className="text-right">
                                                            <span className="text-white/70 block">Đã tiết kiệm</span>
                                                            <span className="text-base font-bold">
                                                                {formatCurrency(card.tongTienTietKiem)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Chi tiết hiệu lực & hành động */}
                                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between text-xs text-gray-600">
                                                            <span className="inline-flex items-center gap-1.5">
                                                                <Calendar className="w-3.5 h-3.5 text-gray-400" />
                                                                Kích hoạt: <strong>{formatDate(card.ngayKichHoat)}</strong>
                                                            </span>
                                                            <span className="inline-flex items-center gap-1.5">
                                                                <Clock className="w-3.5 h-3.5 text-gray-400" />
                                                                Hết hạn: <strong>{formatDate(card.ngayHetHan)}</strong>
                                                            </span>
                                                        </div>

                                                        <div>
                                                            <div className="flex justify-between text-xs mb-1">
                                                                <span className="text-gray-500">Thời hạn còn lại</span>
                                                                <span className="font-bold text-[#146C43]">
                                                                    {card.trangThai === 'Đang hoạt động'
                                                                        ? `${daysLeft} ngày`
                                                                        : 'Đã hết hiệu lực'}
                                                                </span>
                                                            </div>
                                                            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full ${
                                                                        card.trangThai === 'Đang hoạt động'
                                                                            ? 'bg-[#146C43]'
                                                                            : 'bg-gray-300'
                                                                    }`}
                                                                    style={{ width: `${progressPct}%` }}
                                                                />
                                                            </div>
                                                        </div>

                                                        {card.diaChiCoSo && (
                                                            <p className="text-xs text-gray-500">
                                                                Địa chỉ áp dụng: {card.diaChiCoSo}
                                                            </p>
                                                        )}

                                                        {card.moTaDacQuyen && (
                                                            <div className="bg-[#F8FAFC] rounded-xl p-3 text-xs text-gray-600 leading-relaxed">
                                                                <span className="font-semibold text-gray-800">Đặc quyền: </span>
                                                                {card.moTaDacQuyen}
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => navigate('/customer')}
                                                            className="px-4 py-2 rounded-xl bg-[#EEF2F6] hover:bg-gray-200 text-gray-800 text-xs font-semibold transition cursor-pointer"
                                                        >
                                                            Đặt sân áp dụng ưu đãi
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={isLocked}
                                                            onClick={() =>
                                                                setConfirmModal({ mode: 'renew', item: card })
                                                            }
                                                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-xs font-semibold transition cursor-pointer disabled:bg-gray-300 disabled:cursor-not-allowed"
                                                        >
                                                            {isLocked ? (
                                                                <>
                                                                    <Lock className="w-3.5 h-3.5" />
                                                                    <span>Thẻ đã khóa</span>
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <RefreshCw className="w-3.5 h-3.5" />
                                                                    <span>
                                                                        Gia hạn ({formatCurrency(card.giaGoi)})
                                                                    </span>
                                                                </>
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 2: GÓI THẺ ĐANG MỞ BÁN */}
                    {activeTab === 'packages' && (
                        <div className="space-y-5">
                            {/* Bộ lọc tìm kiếm */}
                            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                                <div className="relative flex-1">
                                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="text"
                                        value={packageSearch}
                                        onChange={(e) => setPackageSearch(e.target.value)}
                                        placeholder="Tìm theo tên gói, tên cơ sở hoặc khu vực..."
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#146C43]/20 focus:border-[#146C43]"
                                    />
                                </div>

                                <div className="flex flex-wrap gap-1.5">
                                    {[
                                        { key: 'all', label: 'Tất cả hạng' },
                                        { key: 'silver', label: 'Silver' },
                                        { key: 'gold', label: 'Gold' },
                                        { key: 'diamond', label: 'Diamond' },
                                    ].map((t) => (
                                        <button
                                            key={t.key}
                                            type="button"
                                            onClick={() => setTierFilter(t.key)}
                                            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                                                tierFilter === t.key
                                                    ? 'bg-[#146C43] text-white'
                                                    : 'bg-[#EEF2F6] text-gray-700 hover:bg-gray-200'
                                            }`}
                                        >
                                            {t.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {filteredPackages.length === 0 ? (
                                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-10 text-center">
                                    <p className="text-sm font-medium text-gray-600">
                                        Không tìm thấy gói thẻ thành viên nào phù hợp.
                                    </p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                    {filteredPackages.map((pkg) => {
                                        const tier = getTierStyle(pkg.hangThe);
                                        const benefits = parseBenefits(pkg.moTaDacQuyen);

                                        return (
                                            <div
                                                key={pkg.maGoiThe}
                                                className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition"
                                            >
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-3">
                                                        <span
                                                            className={`text-xs font-bold px-3 py-1 rounded-full ${tier.pill}`}
                                                        >
                                                            Hạng {tier.label}
                                                        </span>
                                                        <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-emerald-50 text-[#146C43]">
                                                            Giảm {pkg.phanTramGiam}%
                                                        </span>
                                                    </div>

                                                    <h3 className="text-lg font-bold text-gray-900 leading-snug">
                                                        {pkg.tenGoi}
                                                    </h3>
                                                    <p className="text-xs font-medium text-gray-600 mt-1 flex items-center gap-1">
                                                        <MapPin className="w-3.5 h-3.5 text-[#146C43] shrink-0" />
                                                        <span>{pkg.tenCoSo}</span>
                                                    </p>
                                                    {pkg.diaChiCoSo && (
                                                        <p className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
                                                            {pkg.diaChiCoSo}
                                                        </p>
                                                    )}

                                                    <div className="my-4 py-3 border-y border-gray-100 flex items-baseline justify-between">
                                                        <div>
                                                            <span className="text-2xl font-extrabold text-[#146C43]">
                                                                {formatCurrency(pkg.giaGoi)}
                                                            </span>
                                                        </div>
                                                        <span className="text-xs font-semibold text-gray-500">
                                                            Hiệu lực {pkg.thoiHanNgay} ngày
                                                        </span>
                                                    </div>

                                                    <ul className="space-y-2 mb-5">
                                                        {benefits.map((b, idx) => (
                                                            <li
                                                                key={idx}
                                                                className="flex items-start gap-2 text-xs text-gray-600"
                                                            >
                                                                <Check className="w-4 h-4 text-[#146C43] shrink-0 mt-0.5" />
                                                                <span>{b}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {pkg.daSoHuu ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setActiveTab('cards')}
                                                        className="w-full py-2.5 rounded-xl bg-[#E8F5E9] text-[#146C43] text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-100 transition"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4" />
                                                        <span>Đang sở hữu • Xem thẻ</span>
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setConfirmModal({ mode: 'register', item: pkg })
                                                        }
                                                        className="w-full py-2.5 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold transition cursor-pointer"
                                                    >
                                                        Đăng ký gói thẻ
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* TAB 3: LỊCH SỬ ÁP DỤNG THẺ */}
                    {activeTab === 'history' && (
                        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Lịch sử áp dụng thẻ khi đặt sân
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        Hệ thống tự động chọn thẻ hội viên còn hiệu lực có mức giảm cao nhất tại cơ sở khi bạn đặt lịch.
                                    </p>
                                </div>
                            </div>

                            {usageHistory.length === 0 ? (
                                <div className="p-10 text-center">
                                    <p className="text-sm text-gray-500 mb-3">
                                        Bạn chưa có đơn đặt sân nào áp dụng thẻ thành viên.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => navigate('/customer')}
                                        className="px-4 py-2 rounded-xl bg-[#146C43] text-white text-xs font-semibold hover:bg-[#0f5333] transition cursor-pointer"
                                    >
                                        Tìm sân & đặt lịch ngay
                                    </button>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="bg-[#F8FAFC] text-[11px] font-bold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                                                <th className="py-3.5 px-5">Mã đơn</th>
                                                <th className="py-3.5 px-5">Sân & Cơ sở</th>
                                                <th className="py-3.5 px-5">Thời gian chơi</th>
                                                <th className="py-3.5 px-5">Thẻ áp dụng</th>
                                                <th className="py-3.5 px-5 text-right">Đã giảm</th>
                                                <th className="py-3.5 px-5 text-right">Thanh toán</th>
                                                <th className="py-3.5 px-5 text-center">Trạng thái</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 text-sm">
                                            {usageHistory.map((item) => (
                                                <tr key={item.maDatSan} className="hover:bg-gray-50/70">
                                                    <td className="py-3.5 px-5 font-mono text-xs font-bold text-gray-900">
                                                        {item.maDatSan}
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        <div className="font-semibold text-gray-900">{item.tenSan}</div>
                                                        <div className="text-xs text-gray-500">{item.tenCoSo}</div>
                                                    </td>
                                                    <td className="py-3.5 px-5 text-xs text-gray-600">
                                                        <div className="font-medium text-gray-900">
                                                            {formatDate(item.ngayDat)}
                                                        </div>
                                                        <div>
                                                            {item.gioBatDau} - {item.gioKetThuc}
                                                        </div>
                                                    </td>
                                                    <td className="py-3.5 px-5">
                                                        <span className="font-mono text-xs font-semibold text-[#146C43] bg-[#E8F5E9] px-2 py-0.5 rounded">
                                                            {item.maThe}
                                                        </span>
                                                        <div className="text-xs text-gray-500 mt-0.5">{item.tenGoi}</div>
                                                    </td>
                                                    <td className="py-3.5 px-5 text-right font-bold text-emerald-600">
                                                        -{formatCurrency(item.tienGiamGia)}
                                                    </td>
                                                    <td className="py-3.5 px-5 text-right font-semibold text-gray-900">
                                                        {formatCurrency(item.tongThanhToan)}
                                                    </td>
                                                    <td className="py-3.5 px-5 text-center">
                                                        <span
                                                            className={`inline-block text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                                                item.trangThaiDon === 'Đã hủy'
                                                                    ? 'bg-rose-50 text-rose-700'
                                                                    : item.trangThaiDon === 'Đã hoàn thành'
                                                                    ? 'bg-emerald-50 text-emerald-700'
                                                                    : 'bg-blue-50 text-blue-700'
                                                            }`}
                                                        >
                                                            {item.trangThaiDon}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}

            {/* Modal xác nhận đăng ký / gia hạn thẻ */}
            {confirmModal && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl space-y-4">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-[#146C43]">
                                    {confirmModal.mode === 'register'
                                        ? 'Xác nhận đăng ký thẻ'
                                        : 'Xác nhận gia hạn thẻ'}
                                </span>
                                <h3 className="text-lg font-extrabold text-gray-900 mt-0.5">
                                    {confirmModal.item.tenGoi}
                                </h3>
                            </div>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setConfirmModal(null)}
                                className="text-gray-400 hover:text-gray-600 cursor-pointer"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="bg-[#F8FAFC] rounded-2xl p-4 space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Cơ sở áp dụng</span>
                                <span className="font-semibold text-gray-900">{confirmModal.item.tenCoSo}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Mức ưu đãi</span>
                                <span className="font-bold text-[#146C43]">
                                    Giảm {confirmModal.item.phanTramGiam}% mỗi lượt đặt
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Thời hạn cộng thêm</span>
                                <span className="font-semibold text-gray-900">
                                    {confirmModal.item.thoiHanNgay} ngày
                                </span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-gray-200">
                                <span className="font-semibold text-gray-700">Phí gói thẻ</span>
                                <span className="text-lg font-extrabold text-[#146C43]">
                                    {formatCurrency(confirmModal.item.giaGoi)}
                                </span>
                            </div>
                        </div>

                        <p className="text-xs text-gray-500 leading-relaxed">
                            {confirmModal.mode === 'register'
                                ? 'Thẻ thành viên sẽ được kích hoạt ngay sau khi xác nhận và tự động áp dụng giảm giá khi bạn đặt sân tại cơ sở này.'
                                : 'Thẻ sẽ được gia hạn thêm thời hạn mới và cộng thưởng +20 điểm tích lũy hội viên.'}
                        </p>

                        <div className="flex items-center justify-end gap-2.5 pt-2">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => setConfirmModal(null)}
                                className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-semibold transition cursor-pointer disabled:opacity-50"
                            >
                                Hủy
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={handleConfirmAction}
                                className="px-5 py-2.5 rounded-xl bg-[#146C43] hover:bg-[#0f5333] text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
                            >
                                {submitting
                                    ? 'Đang xử lý...'
                                    : confirmModal.mode === 'register'
                                    ? 'Xác nhận đăng ký'
                                    : 'Xác nhận gia hạn'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
