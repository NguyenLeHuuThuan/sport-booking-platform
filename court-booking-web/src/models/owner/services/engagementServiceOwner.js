// ===== Đánh giá, Bài đăng cộng đồng, Hỗ trợ Admin, Thông báo & Cài đặt cơ sở (DỮ LIỆU MẪU) =====
import { OWNER_PATHS } from '../routes/ownerPaths';

const MIN = 60000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// ---------- Đánh giá ----------
// Phân bố toàn bộ 128 đánh giá (trung bình 4.6) - các đánh giá bên dưới là những cái mới nhất
export const RATING_DISTRIBUTION = { 5: 94, 4: 22, 3: 7, 2: 3, 1: 2 };

export const REVIEW_ASPECTS = [
    { label: 'Mặt sân đẹp', count: 54, positive: true },
    { label: 'Nhân viên thân thiện', count: 41, positive: true },
    { label: 'Giá hợp lý', count: 33, positive: true },
    { label: 'Bãi gửi xe chật giờ cao điểm', count: 12, positive: false },
    { label: 'Đèn sân A3 hơi tối', count: 6, positive: false },
];

export const REPLY_TEMPLATES = [
    { label: 'Cảm ơn', text: 'Cảm ơn bạn đã tin chọn A-Sport Complex! Hẹn gặp lại bạn ở những trận đấu tiếp theo nhé.' },
    { label: 'Xin lỗi & khắc phục', text: 'A-Sport xin lỗi vì trải nghiệm chưa trọn vẹn. Chúng tôi đã ghi nhận và đang khắc phục ngay trong tuần này.' },
    { label: 'Mời quay lại', text: 'Cảm ơn góp ý của bạn! Tặng bạn mã SPORTHUB10 giảm 10% cho lần đặt sân tới, mong được đón tiếp bạn.' },
];

export const createReviewSeeds = (now) => {
    const t = now.getTime();
    return [
        { id: 'DG-301', customer: 'Phạm Văn Hùng', courtId: 'A3', rating: 2, text: 'Đèn góc sân A3 chập chờn, đá buổi tối hơi khó nhìn. Bãi gửi xe giờ cao điểm cũng chật.', at: t - 3 * HOUR, reply: null, reported: false },
        { id: 'DG-300', customer: 'Nguyễn Minh Tuấn', courtId: 'A1', rating: 5, text: 'Mặt cỏ mới đá rất êm, nhân viên lễ tân hỗ trợ nhiệt tình. Sẽ quay lại!', at: t - 6 * HOUR, reply: null, reported: false },
        { id: 'DG-299', customer: 'CLB Pickleball Star', courtId: 'D1', rating: 5, text: 'Sân pickleball chuẩn, lưới căng đẹp, có chỗ ngồi chờ thoáng mát.', at: t - 1 * DAY, reply: { text: 'Cảm ơn CLB đã đồng hành cùng A-Sport! Hẹn gặp lại ở giải A-Sport Cup sắp tới nhé.', at: t - 20 * HOUR }, reported: false },
        { id: 'DG-298', customer: 'Lê Hoàng Long', courtId: 'C2', rating: 4, text: 'Thảm cầu lông tốt nhưng điều hòa hơi yếu vào buổi trưa.', at: t - 1 * DAY - 4 * HOUR, reply: null, reported: false },
        { id: 'DG-297', customer: 'Trần Thu Hà', courtId: 'B1', rating: 5, text: 'Sân 5 trong nhà rất tiện, trời mưa vẫn đá được. Giá hợp lý.', at: t - 2 * DAY, reply: { text: 'Cảm ơn chị Hà! A-Sport luôn sẵn sàng phục vụ dù nắng hay mưa.', at: t - 2 * DAY + 5 * HOUR }, reported: false },
        { id: 'DG-296', customer: 'Đỗ Quang Vinh', courtId: 'A2', rating: 3, text: 'Sân ổn nhưng giá giờ vàng hơi cao so với khu vực.', at: t - 3 * DAY, reply: { text: 'Cảm ơn góp ý của anh! Khung sáng đang có mã SANGSOM20 giảm 20%, anh tham khảo nhé.', at: t - 3 * DAY + 8 * HOUR }, reported: false },
        { id: 'DG-295', customer: 'Hoàng Gia Bảo', courtId: 'D2', rating: 5, text: 'Lớp pickleball buổi sáng ở D2 rất vui, huấn luyện viên dễ thương.', at: t - 4 * DAY, reply: { text: 'Cảm ơn Bảo! Lớp sáng thứ 7 vẫn còn chỗ đó nha.', at: t - 4 * DAY + 3 * HOUR }, reported: false },
        { id: 'DG-294', customer: 'Vũ Ngọc Anh', courtId: 'C1', rating: 4, text: 'Thảm Yonex đánh rất sướng, chỉ mong có thêm chỗ để đồ.', at: t - 5 * DAY, reply: { text: 'Cảm ơn bạn! Tủ để đồ mới sẽ được lắp trong tháng này.', at: t - 5 * DAY + 6 * HOUR }, reported: false },
        { id: 'DG-293', customer: 'FC VNP Group', courtId: 'A2', rating: 5, text: 'Tổ chức giao hữu công ty rất chuyên nghiệp, có khán đài cho đồng nghiệp cổ vũ.', at: t - 6 * DAY, reply: { text: 'Cảm ơn FC VNP Group, hẹn gặp lại ở trận tháng sau!', at: t - 6 * DAY + 2 * HOUR }, reported: false },
        { id: 'DG-292', customer: 'Tài khoản ẩn danh', courtId: 'B2', rating: 1, text: 'Sân tệ!!! Đừng ai đặt!!! (bình luận lặp lại nhiều lần từ một tài khoản mới tạo)', at: t - 7 * DAY, reply: null, reported: false },
    ];
};

// ---------- Bài đăng cộng đồng ----------
export const POST_TYPES = {
    khuyen_mai: { label: 'Khuyến mãi', badge: 'bg-amber-50 text-amber-700' },
    giai_dau: { label: 'Giải đấu', badge: 'bg-sky-50 text-sky-700' },
    thong_bao: { label: 'Thông báo', badge: 'bg-slate-100 text-slate-700' },
    ghep_tran: { label: 'Tuyển ghép trận', badge: 'bg-emerald-50 text-emerald-700' },
};

export const POST_STATUS = {
    da_dang: { label: 'Đã đăng', badge: 'bg-emerald-50 text-emerald-700' },
    cho_duyet: { label: 'Chờ Admin duyệt', badge: 'bg-sky-50 text-sky-700' },
    tu_choi: { label: 'Bị từ chối', badge: 'bg-red-50 text-red-600' },
    da_go: { label: 'Đã gỡ', badge: 'bg-gray-100 text-gray-500' },
};

// Ảnh bìa dạng dải màu (không cần tải ảnh từ ngoài)
export const COVER_PRESETS = [
    { key: 'forest', label: 'Rừng xanh', cls: 'from-[#146C43] to-[#0B3D26]' },
    { key: 'ocean', label: 'Đại dương', cls: 'from-[#1D4ED8] to-[#0891B2]' },
    { key: 'sunset', label: 'Hoàng hôn', cls: 'from-[#F59E0B] to-[#DC2626]' },
    { key: 'night', label: 'Sân đêm', cls: 'from-[#111827] to-[#374151]' },
];

export const createPostSeeds = (now) => {
    const t = now.getTime();
    return [
        { id: 'BV-58', type: 'giai_dau', title: 'Giải Pickleball mở rộng A-Sport Cup 2026', content: 'Giải dành cho các cặp đôi trình độ trung bình - khá. Tổng giải thưởng 20 triệu đồng, đăng ký trước ngày 30 tại quầy lễ tân hoặc nhắn tin cho fanpage.', cover: 'ocean', voucher: '', status: 'da_dang', views: 1840, likes: 226, comments: 48, at: t - 2 * DAY, pinned: true },
        { id: 'BV-57', type: 'khuyen_mai', title: 'Dậy sớm chơi thể thao - giảm 20% khung sáng', content: 'Từ 06:00 đến 10:30 mỗi ngày, nhập mã SANGSOM20 để được giảm 20% tiền sân bóng đá và pickleball.', cover: 'sunset', voucher: 'SANGSOM20', status: 'da_dang', views: 1250, likes: 132, comments: 21, at: t - 5 * DAY, pinned: false },
        { id: 'BV-56', type: 'thong_bao', title: 'Tạm ngưng sân cầu lông C4 để thay thảm', content: 'Sân C4 tạm ngưng nhận khách đến cuối tuần để thay thảm thi đấu mới. Các đơn đã đặt đã được chuyển sang sân C3.', cover: 'night', voucher: '', status: 'da_dang', views: 640, likes: 38, comments: 6, at: t - 6 * DAY, pinned: false },
        { id: 'BV-55', type: 'khuyen_mai', title: 'Giảm 50% giờ vàng cho khách mới', content: 'Giảm ngay 50% khung 17:00 - 22:00 cho khách đặt lần đầu.', cover: 'forest', voucher: 'KHACHMOI30K', status: 'tu_choi', rejectReason: 'Mức giảm trong bài (50%) không khớp với voucher đính kèm (30.000đ).', views: 0, likes: 0, comments: 0, at: t - 9 * DAY, pinned: false },
    ];
};

// ---------- Trò chuyện với Admin ----------
export const ADMIN_AGENT = { name: 'Hoàng Minh Trí', role: 'Quản trị viên SportSlot' };

export const TICKET_CATEGORIES = {
    duyet_san: 'Phê duyệt sân',
    doi_soat: 'Đối soát doanh thu',
    bao_cao: 'Báo cáo vi phạm',
    khac: 'Hỏi đáp khác',
};

export const TICKET_STATUS = {
    dang_xu_ly: { label: 'Đang xử lý', badge: 'bg-sky-50 text-sky-700' },
    cho_phan_hoi: { label: 'Chờ bạn phản hồi', badge: 'bg-amber-50 text-amber-700' },
    da_giai_quyet: { label: 'Đã giải quyết', badge: 'bg-emerald-50 text-emerald-700' },
};

export const TICKET_PRIORITY = {
    thap: { label: 'Thấp', badge: 'bg-slate-100 text-slate-600' },
    trung_binh: { label: 'Trung bình', badge: 'bg-amber-50 text-amber-700' },
    cao: { label: 'Cao', badge: 'bg-red-50 text-red-600' },
};

export const ADMIN_AUTO_REPLIES = [
    'Admin đã nhận được tin nhắn, sẽ phản hồi anh trong vòng 2 giờ làm việc ạ.',
    'Cảm ơn anh đã cung cấp thông tin, bộ phận phụ trách đang kiểm tra ạ.',
];

export const createTicketSeeds = (now) => {
    const t = now.getTime();
    const tickets = [
        {
            id: 'YC-1042', topic: 'Phê duyệt sân Pickleball D3', category: 'duyet_san', priority: 'cao', status: 'cho_phan_hoi', unread: 1, createdAt: t - 2 * DAY,
            messages: [
                { from: 'owner', text: 'Chào Admin, cơ sở vừa đăng ký thêm sân Pickleball D3, nhờ Admin kiểm tra hồ sơ giúp.', at: t - 2 * DAY },
                { from: 'admin', text: 'Chào anh Nam, hồ sơ đã nhận. Admin sẽ kiểm tra giấy phép và ảnh thực tế trong 24 - 48 giờ.', at: t - 2 * DAY + 40 * MIN },
                { from: 'admin', text: 'Ảnh mặt sân D3 hơi tối, anh bổ sung giúp em 2 ảnh chụp ban ngày nhé.', at: t - 3 * HOUR },
            ],
        },
        {
            id: 'YC-1039', topic: 'Đối soát doanh thu tháng trước', category: 'doi_soat', priority: 'trung_binh', status: 'da_giai_quyet', unread: 0, createdAt: t - 6 * DAY,
            messages: [
                { from: 'owner', text: 'Admin kiểm tra giúp số tiền đối soát tháng trước, bên em thấy lệch 1 đơn hoàn tiền.', at: t - 6 * DAY },
                { from: 'admin', text: 'Đã kiểm tra, đơn BK-8871 hoàn tiền nhưng chưa trừ phí cổng thanh toán. Admin đã điều chỉnh, tổng đối soát cuối cùng là 142.250.000đ.', at: t - 5 * DAY },
                { from: 'owner', text: 'Đã khớp rồi, cảm ơn Admin!', at: t - 5 * DAY + 2 * HOUR },
            ],
        },
        {
            id: 'YC-1035', topic: 'Báo cáo tài khoản đặt sân ảo', category: 'bao_cao', priority: 'cao', status: 'dang_xu_ly', unread: 0, createdAt: t - 8 * DAY,
            messages: [
                { from: 'owner', text: 'Có tài khoản liên tục giữ chỗ giờ vàng rồi không thanh toán, ảnh hưởng khách thật.', at: t - 8 * DAY },
                { from: 'admin', text: 'Admin đã tạm khóa chức năng giữ chỗ của tài khoản này và đang xác minh thêm.', at: t - 7 * DAY },
            ],
        },
        {
            id: 'YC-1028', topic: 'Hỏi về phí nền tảng năm 2026', category: 'khac', priority: 'thap', status: 'da_giai_quyet', unread: 0, createdAt: t - 15 * DAY,
            messages: [
                { from: 'owner', text: 'Năm 2026 phí nền tảng có thay đổi không Admin?', at: t - 15 * DAY },
                { from: 'admin', text: 'Phí nền tảng giữ nguyên 5% trên mỗi đơn thanh toán online, đơn trả tại quầy không tính phí ạ.', at: t - 15 * DAY + 3 * HOUR },
            ],
        },
    ];
    return tickets.map((ticket) => ({
        ...ticket,
        messages: ticket.messages.map((m, i) => ({ id: `${ticket.id}-${i + 1}`, ...m })),
    }));
};

// ---------- Thông báo ----------
export const createNotificationSeeds = (now) => {
    const t = now.getTime();
    return [
        { id: 'TB-5', type: 'review', title: 'Đánh giá 2★ mới cần phản hồi', body: 'Phạm Văn Hùng đánh giá Sân 7 - A3: "Đèn góc sân chập chờn..."', at: t - 3 * HOUR, link: OWNER_PATHS.reviews, read: false },
        { id: 'TB-4', type: 'admin', title: 'Admin yêu cầu bổ sung hồ sơ', body: 'Hồ sơ duyệt sân Pickleball D3 cần thêm 2 ảnh chụp ban ngày.', at: t - 3 * HOUR - 5 * MIN, link: OWNER_PATHS.adminChat, read: false },
        { id: 'TB-3', type: 'voucher', title: 'Voucher sắp hết lượt', body: 'CHAOHE50K đã dùng 92/100 lượt, cân nhắc tăng hạn mức.', at: t - 7 * HOUR, link: OWNER_PATHS.vouchers, read: false },
        { id: 'TB-2', type: 'member', title: 'Thẻ thành viên sắp hết hạn', body: 'Một số hội viên còn dưới 7 ngày sử dụng, gửi nhắc gia hạn ngay.', at: t - 10 * HOUR, link: OWNER_PATHS.memberships, read: false },
        { id: 'TB-1', type: 'revenue', title: 'Đối soát tháng trước hoàn tất', body: 'Tổng doanh thu đối soát: 142.250.000đ.', at: t - 5 * DAY, link: OWNER_PATHS.dashboard, read: true },
    ];
};

// ---------- Cài đặt cơ sở ----------
export const FACILITY_SEED = {
    name: 'A-Sport Complex',
    ownerTitle: 'Chủ đầu tư A-Sport Complex',
    address: 'Số 8 Lê Đức Thọ, Mỹ Đình 2, Nam Từ Liêm, Hà Nội',
    hotline: '1900 8899',
    email: 'lienhe@asport.vn',
    open: '06:00',
    close: '24:00',
    description: 'Cụm sân thể thao 13 sân gồm bóng đá mini, cầu lông và pickleball, có bãi gửi xe rộng và căng tin phục vụ đến 24:00.',
};

export const POLICY_SEED = {
    holdMinutes: 10,
    depositPercent: 50,
    freeCancelHours: 24,
    refundPercent: 80,
    lateCheckinMinutes: 15,
};

export const BANK_SEED = {
    bankName: 'Vietcombank',
    accountNumber: '0451000123456',
    accountName: 'LE HOANG NAM',
    cycle: 'Hằng tuần (Thứ Hai)',
};

export const NOTIFY_SETTING_SEED = [
    { key: 'lowRating', label: 'Đánh giá từ 3 sao trở xuống', desc: 'Báo ngay để phản hồi khách kịp thời', enabled: true },
    { key: 'bookingCancel', label: 'Đơn đặt bị hủy', desc: 'Kèm lý do hủy và số tiền hoàn', enabled: true },
    { key: 'voucherLimit', label: 'Voucher sắp hết lượt', desc: 'Khi đã dùng trên 90% hạn mức', enabled: true },
    { key: 'weeklyReport', label: 'Báo cáo doanh thu hằng tuần', desc: 'Gửi qua email mỗi sáng Thứ Hai', enabled: false },
    { key: 'adminMessage', label: 'Tin nhắn từ Admin', desc: 'Phê duyệt sân, đối soát, cảnh báo vi phạm', enabled: true },
];

export const STAFF_SEED = [
    { code: 'NV-8824', name: 'Trần Minh Tuấn', role: 'Lễ tân', shift: 'Ca Chiều', phone: '0901234567', active: true },
    { code: 'NV-8825', name: 'Lê Thu Hà', role: 'Lễ tân', shift: 'Ca Sáng', phone: '0912345670', active: true },
    { code: 'NV-8826', name: 'Phạm Đức Long', role: 'Kỹ thuật sân', shift: 'Ca Sáng', phone: '0923456701', active: true },
    { code: 'NV-8827', name: 'Ngô Bảo Châu', role: 'Lễ tân', shift: 'Ca Đêm', phone: '0934567012', active: false },
];
