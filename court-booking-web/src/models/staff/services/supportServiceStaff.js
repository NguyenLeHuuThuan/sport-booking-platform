// ===== Hỗ trợ khách hàng: hội thoại & mẫu trả lời nhanh (DỮ LIỆU MẪU) =====

export const SUPPORT_TOPICS = {
    doi_gio: { label: 'Đổi giờ', badge: 'bg-sky-50 text-sky-700' },
    hoi_lich: { label: 'Hỏi lịch trống', badge: 'bg-emerald-50 text-emerald-700' },
    hoan_tien: { label: 'Hoàn tiền', badge: 'bg-amber-50 text-amber-700' },
    khac: { label: 'Khác', badge: 'bg-slate-100 text-slate-600' },
};

export const QUICK_REPLIES = [
    'Dạ SportHub xin chào, em có thể hỗ trợ gì cho anh/chị ạ?',
    'Dạ khung giờ này sân vẫn còn trống, anh/chị muốn em giữ chỗ luôn không ạ?',
    'Dạ em đã ghi nhận yêu cầu đổi giờ, em kiểm tra lịch và phản hồi trong 5 phút ạ.',
    'Dạ anh/chị vui lòng cho em xin mã booking để em kiểm tra nhé.',
    'Dạ tiền cọc sẽ được hoàn về tài khoản trong 1-3 ngày làm việc ạ.',
];

export const createConversationSeeds = (now) => {
    const ago = (minutes) => now.getTime() - minutes * 60000;

    const conversations = [
        {
            id: 'HT-1',
            customer: 'Chị Lan Hương',
            phone: '0909666000',
            channel: 'App SportHub',
            topic: 'doi_gio',
            unread: 2,
            messages: [
                { from: 'customer', text: 'Chào em, chị có đơn #SHB-082 sân cầu lông C2 hôm nay.', at: ago(14) },
                { from: 'customer', text: 'Nhóm chị đến muộn, em đổi giúp chị sang khung muộn hơn được không?', at: ago(12) },
            ],
        },
        {
            id: 'HT-2',
            customer: 'Khách vãng lai',
            phone: '0938555666',
            channel: 'Website',
            topic: 'hoi_lich',
            unread: 1,
            messages: [{ from: 'customer', text: 'Shop ơi tối nay sân 7 người còn khung nào trống không ạ?', at: ago(6) }],
        },
        {
            id: 'HT-3',
            customer: 'FC Sunrise',
            phone: '0912888111',
            channel: 'App SportHub',
            topic: 'hoi_lich',
            unread: 1,
            messages: [
                { from: 'staff', text: 'Dạ SportHub xin chào, em có thể hỗ trợ gì cho anh ạ?', at: ago(50) },
                { from: 'customer', text: 'Bên mình muốn đặt cố định sân A1 tối thứ 4 hàng tuần thì giá thế nào em?', at: ago(25) },
            ],
        },
        {
            id: 'HT-4',
            customer: 'Hoàng Nam',
            phone: '0923111222',
            channel: 'Hotline',
            topic: 'hoan_tien',
            unread: 0,
            messages: [
                { from: 'customer', text: 'Hôm trước mình hủy đơn trước 24h, khi nào được hoàn cọc vậy bạn?', at: ago(180) },
                { from: 'staff', text: 'Dạ tiền cọc sẽ được hoàn về tài khoản trong 1-3 ngày làm việc ạ.', at: ago(170) },
                { from: 'customer', text: 'Ok cảm ơn bạn nhé!', at: ago(165) },
            ],
        },
        {
            id: 'HT-5',
            customer: 'Anh Đức',
            phone: '0908555000',
            channel: 'App SportHub',
            topic: 'khac',
            unread: 0,
            messages: [
                { from: 'customer', text: 'Em ơi anh để quên áo khoác ở sân C1 tối qua, em kiểm tra giúp anh với.', at: ago(300) },
                { from: 'staff', text: 'Dạ em đã tìm thấy và để ở quầy lễ tân, anh qua nhận giúp em nhé.', at: ago(290) },
            ],
        },
    ];

    return conversations.map((c) => ({
        ...c,
        messages: c.messages.map((m, i) => ({ id: `${c.id}-${i + 1}`, ...m })),
    }));
};
