// ===== Voucher, Gói thẻ thành viên & Hội viên (DỮ LIỆU MẪU) =====
import { hashDigits, hashUnit } from './formatServiceOwner';

const DAY = 86400000;

// ---------- Voucher ----------
export const VOUCHER_STATUS = {
    dang_chay: { label: 'Đang chạy', badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
    len_lich: { label: 'Lên lịch', badge: 'bg-sky-50 text-sky-700', dot: 'bg-sky-500' },
    tam_dung: { label: 'Tạm dừng', badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
    het_han: { label: 'Hết hạn', badge: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' },
};

export const VOUCHER_SPORTS = [
    { key: 'all', label: 'Tất cả môn' },
    { key: 'bong_da', label: 'Bóng đá' },
    { key: 'pickleball', label: 'Pickleball' },
    { key: 'cau_long', label: 'Cầu lông' },
];

export const TIME_WINDOWS = [
    { key: 'all', label: 'Cả ngày' },
    { key: 'sang', label: 'Sáng 06:00 – 10:30' },
    { key: 'thap_diem', label: 'Thấp điểm 06:00 – 16:00' },
    { key: 'toi', label: 'Tối 17:00 – 22:00' },
];

// usedThisMonth: 58 + 46 + 38 = 142 lượt dùng, khớp thẻ "Khuyến mãi kích cầu" ở trang Tổng quan
export const createVoucherSeeds = (now) => {
    const t = now.getTime();
    return [
        { code: 'SPORTHUB10', title: 'Giảm 10% mọi đơn đặt sân', type: 'percent', value: 10, maxDiscount: 100000, minOrder: 0, limit: 200, perCustomer: 3, used: 58, usedThisMonth: 58, sports: ['all'], timeWindow: 'all', startAt: t - 20 * DAY, endAt: t + 40 * DAY, status: 'dang_chay', revenueThisMonth: 21.4, discountThisMonth: 3.02 },
        { code: 'CHAOHE50K', title: 'Chào hè giảm 50.000đ', type: 'amount', value: 50000, maxDiscount: 0, minOrder: 300000, limit: 100, perCustomer: 1, used: 92, usedThisMonth: 46, sports: ['all'], timeWindow: 'all', startAt: t - 45 * DAY, endAt: t + 10 * DAY, status: 'dang_chay', revenueThisMonth: 18.9, discountThisMonth: 2.3 },
        { code: 'SANGSOM20', title: 'Dậy sớm chơi thể thao -20%', type: 'percent', value: 20, maxDiscount: 80000, minOrder: 0, limit: 150, perCustomer: 4, used: 38, usedThisMonth: 38, sports: ['bong_da', 'pickleball'], timeWindow: 'sang', startAt: t - 12 * DAY, endAt: t + 50 * DAY, status: 'dang_chay', revenueThisMonth: 9.7, discountThisMonth: 2.66 },
        { code: 'KHACHMOI30K', title: 'Khách mới giảm 30.000đ', type: 'amount', value: 30000, maxDiscount: 0, minOrder: 150000, limit: 300, perCustomer: 1, used: 120, usedThisMonth: 0, sports: ['all'], timeWindow: 'all', startAt: t - 90 * DAY, endAt: t + 90 * DAY, status: 'tam_dung', revenueThisMonth: 0, discountThisMonth: 0 },
        { code: 'CUOITUAN15', title: 'Cuối tuần sôi động -15%', type: 'percent', value: 15, maxDiscount: 120000, minOrder: 0, limit: 120, perCustomer: 2, used: 0, usedThisMonth: 0, sports: ['bong_da'], timeWindow: 'all', startAt: t + 11 * DAY, endAt: t + 41 * DAY, status: 'len_lich', revenueThisMonth: 0, discountThisMonth: 0 },
        { code: 'TRUNGTHU25', title: 'Trung thu đoàn viên -25%', type: 'percent', value: 25, maxDiscount: 150000, minOrder: 0, limit: 75, perCustomer: 1, used: 75, usedThisMonth: 0, sports: ['all'], timeWindow: 'toi', startAt: t - 70 * DAY, endAt: t - 40 * DAY, status: 'het_han', revenueThisMonth: 0, discountThisMonth: 0 },
    ];
};

// ---------- Gói thẻ thành viên ----------
export const PACKAGE_TIERS = {
    bac: { label: 'Hạng Bạc', card: 'from-[#146C43] to-[#0E4D30]', chip: 'bg-white/15' },
    vang: { label: 'Hạng Vàng', card: 'from-[#B7791F] to-[#7C4A03]', chip: 'bg-white/15' },
    kim_cuong: { label: 'Hạng Kim cương', card: 'from-[#1F2937] to-[#0B1220]', chip: 'bg-white/10' },
};

export const PACKAGE_KINDS = {
    sessions: 'Theo số buổi',
    unlimited: 'Không giới hạn khung sáng',
    discount: 'Giảm giá mọi lượt',
};

// active: thẻ đang hoạt động (tổng 48) · soldThisMonth × price = 34.2tr, khớp trang Tổng quan
export const PACKAGE_SEEDS = [
    { id: 'PK-01', name: 'Thẻ 10 buổi Cầu lông', sport: 'cau_long', tier: 'bac', kind: 'sessions', sessions: 10, discount: 0, price: 1200000, validityDays: 60, active: 21, soldThisMonth: 9, onSale: true, benefits: ['10 lượt chơi bất kỳ khung giờ', 'Miễn phí thuê vợt', 'Tích 5% điểm thưởng'] },
    { id: 'PK-02', name: 'Thẻ tháng Pickleball', sport: 'pickleball', tier: 'bac', kind: 'unlimited', sessions: 0, discount: 10, price: 1800000, validityDays: 30, active: 14, soldThisMonth: 6, onSale: true, benefits: ['Không giới hạn khung 06:00 – 10:30', 'Giảm 10% các khung khác', 'Gửi xe miễn phí'] },
    { id: 'PK-03', name: 'Thẻ Vàng Bóng đá', sport: 'bong_da', tier: 'vang', kind: 'discount', sessions: 0, discount: 15, price: 4200000, validityDays: 90, active: 9, soldThisMonth: 3, onSale: true, benefits: ['Giảm 15% mọi khung giờ', 'Ưu tiên giữ sân giờ vàng', '2 thùng nước miễn phí mỗi tháng'] },
    { id: 'PK-04', name: 'Thẻ VIP Kim cương', sport: 'all', tier: 'kim_cuong', kind: 'discount', sessions: 0, discount: 25, price: 9000000, validityDays: 180, active: 4, soldThisMonth: 0, onSale: true, benefits: ['Giảm 25% toàn bộ các sân', 'Đặt trước 14 ngày', 'Phòng thay đồ VIP', 'Quà tặng sinh nhật'] },
];

// ---------- Hội viên (sinh tự động, ổn định qua mỗi lần tải) ----------
const LAST_NAMES = ['Nguyễn', 'Trần', 'Lê', 'Phạm', 'Hoàng', 'Vũ', 'Đặng', 'Bùi', 'Đỗ', 'Hồ', 'Ngô', 'Dương'];
const MIDDLE_NAMES = ['Văn', 'Thị', 'Minh', 'Quốc', 'Thu', 'Hữu', 'Thanh', 'Ngọc', 'Đức', 'Gia'];
const FIRST_NAMES = ['An', 'Bình', 'Châu', 'Dũng', 'Giang', 'Hà', 'Hải', 'Hùng', 'Khoa', 'Lan', 'Long', 'Mai', 'Nam', 'Ngân', 'Phong', 'Quân', 'Sơn', 'Tâm', 'Thảo', 'Trung', 'Tuấn', 'Vy', 'Yến', 'Đạt'];

const pick = (list, seed) => list[Math.floor(hashUnit(seed) * list.length)];

const makeMember = (pkg, index, now, expired) => {
    const seed = `${pkg.id}-${index}${expired ? '-x' : ''}`;
    const t = now.getTime();
    let expiresAt;
    if (expired) expiresAt = t - Math.ceil(2 + hashUnit(`e-${seed}`) * 20) * DAY;
    else if (index % 6 === 0) expiresAt = t + (2 + (index % 5)) * DAY; // sắp hết hạn
    else expiresAt = t + Math.ceil(8 + hashUnit(`e-${seed}`) * (pkg.validityDays - 8)) * DAY;
    return {
        id: `TV-${pkg.id.slice(-2)}${String(index + (expired ? 50 : 1)).padStart(2, '0')}`,
        name: `${pick(LAST_NAMES, `l-${seed}`)} ${pick(MIDDLE_NAMES, `m-${seed}`)} ${pick(FIRST_NAMES, `f-${seed}`)}`,
        phone: `09${hashDigits(`p-${seed}`, 8)}`,
        packageId: pkg.id,
        joinedAt: expiresAt - pkg.validityDays * DAY,
        expiresAt,
        remainingSessions: pkg.kind === 'sessions' ? (expired ? 0 : 1 + Math.floor(hashUnit(`s-${seed}`) * 9)) : null,
        points: Math.floor(hashUnit(`pt-${seed}`) * 900) + 100,
    };
};

export const createMemberSeeds = (now) => {
    const members = [];
    PACKAGE_SEEDS.forEach((pkg) => {
        for (let i = 0; i < pkg.active; i += 1) members.push(makeMember(pkg, i, now, false));
    });
    // Một vài thẻ đã hết hạn để minh họa nút "Gia hạn"
    members.push(makeMember(PACKAGE_SEEDS[0], 0, now, true));
    members.push(makeMember(PACKAGE_SEEDS[1], 1, now, true));
    members.push(makeMember(PACKAGE_SEEDS[2], 2, now, true));
    return members;
};

export const MEMBER_STATUS = {
    con_han: { label: 'Còn hạn', badge: 'bg-emerald-50 text-emerald-700' },
    sap_het_han: { label: 'Sắp hết hạn', badge: 'bg-amber-50 text-amber-700' },
    het_han: { label: 'Hết hạn', badge: 'bg-gray-100 text-gray-500' },
};

export const getMemberStatus = (member, now) => {
    const left = member.expiresAt - now.getTime();
    if (left <= 0) return 'het_han';
    if (left <= 7 * DAY) return 'sap_het_han';
    return 'con_han';
};
