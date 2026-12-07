import { useState } from 'react';
import ChatSidebarCustomer from '../components/ChatSidebarCustomer';
import ChatWindowCustomer from '../components/ChatWindowCustomer';
import ChatInfoPanelCustomer from '../components/ChatInfoPanelCustomer';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';

const INITIAL_CONVERSATIONS = [
    {
        id: 1,
        name: 'Quản lý Sân Cầu Lông Dương Gia',
        role: 'owner',
        subtitle: 'Chủ cụm sân • 8 sân thảm PVC',
        phone: '0905 123 456',
        isOnline: true,
        unreadCount: 2,
        lastTime: '14:32',
        lastMessage: 'Dạ sân số 3 tối nay khung 19h-21h vẫn còn trống ạ!',
        avatar:
            'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=150&q=80',
        pinnedContext: {
            tag: 'Hỏi lịch sân',
            title: 'Sân Cầu Lông Dương Gia - Sân số 3',
            time: '19:00 - 21:00 Hôm nay',
            price: '120.000đ/giờ',
        },
        courtInfo: {
            name: 'Cụm Sân Cầu Lông Dương Gia',
            address: '180 Triều Khúc, Thanh Xuân, Hà Nội',
            openHours: '05:30 - 23:00 hàng ngày',
            courtSurface: 'Thảm Yonex tiêu chuẩn thi đấu',
            image:
                'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=600&q=80',
        },
        messages: [
            {
                id: 101,
                sender: 'them',
                text: 'Chào bạn Minh, Sân Cầu Lông Dương Gia có thể hỗ trợ gì cho bạn ạ?',
                time: '14:28',
            },
            {
                id: 102,
                sender: 'me',
                text: 'Chào shop, tối nay khung 19h - 21h bên mình còn trống sân thảm nào gần cửa gió không ạ?',
                time: '14:30',
            },
            {
                id: 103,
                sender: 'them',
                text: 'Dạ sân số 3 tối nay khung 19h-21h vẫn còn trống ạ! Sân này thoáng và ánh sáng đèn chống chói mới lắp.',
                time: '14:32',
            },
        ],
    },
    {
        id: 2,
        name: 'Hoàng Nam (CLB Cầu Lông Bách Khoa)',
        role: 'player',
        subtitle: 'Trình độ Khá • Đánh đôi Nam / Nam-Nữ',
        phone: '0912 888 999',
        isOnline: true,
        unreadCount: 0,
        lastTime: '11:15',
        lastMessage: 'Tối thứ 5 chia tiền cầu ống Hải Yến nhé ông!',
        avatar:
            'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        pinnedContext: {
            tag: 'Kèo giao lưu',
            title: 'Ghép nhóm 6 người - Sân số 2',
            time: '18:00 - 20:00 Thứ Năm',
            price: 'Chia đều ~55k/người',
        },
        courtInfo: {
            name: 'Sân Cầu Lông T Sport',
            address: 'Ngõ 45 Lê Thanh Nghị, Hai Bà Trưng',
            openHours: '06:00 - 22:30 hàng ngày',
            courtSurface: 'Thảm PVC xanh chuẩn BWF',
            image:
                'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=600&q=80',
        },
        messages: [
            {
                id: 201,
                sender: 'me',
                text: 'Thứ 5 này nhóm ông đủ người chưa, cho tui xin 2 slot qua giao lưu với.',
                time: '11:10',
            },
            {
                id: 202,
                sender: 'them',
                text: 'Đang thiếu đúng 2 tay vợt luôn! Tối thứ 5 chia tiền cầu ống Hải Yến nhé ông!',
                time: '11:15',
            },
        ],
    },
    {
        id: 3,
        name: 'Lễ tân Sân Cầu Lông Green Court',
        role: 'owner',
        subtitle: 'Hỗ trợ đặt sân cố định tháng',
        phone: '0988 777 666',
        isOnline: false,
        unreadCount: 0,
        lastTime: 'Hôm qua',
        lastMessage: 'Bên em đã xác nhận giữ lịch cố định thứ 3-5-7 cho anh rồi ạ.',
        avatar:
            'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80',
        pinnedContext: null,
        courtInfo: {
            name: 'Sân Cầu Lông Green Court',
            address: '24 Nguyễn Văn Linh, Hải Châu, Đà Nẵng',
            openHours: '05:00 - 23:00 hàng ngày',
            courtSurface: '6 sân thảm tiêu chuẩn',
            image:
                'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=600&q=80',
        },
        messages: [
            {
                id: 301,
                sender: 'them',
                text: 'Bên em đã xác nhận giữ lịch cố định thứ 3-5-7 cho anh rồi ạ.',
                time: 'Hôm qua',
            },
        ],
    },
];

const MessagePageCustomer = () => {
    const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
    const [selectedId, setSelectedId] = useState(INITIAL_CONVERSATIONS[0].id);
    const [showInfoPanel, setShowInfoPanel] = useState(true);

    // Kiểm tra trạng thái đăng nhập: nếu chưa đăng nhập thì hiển thị thông báo "Bạn chưa có tài khoản"
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
        return <RequireLoginNoticeCustomer />;
    }

    const selectedConversation = conversations.find((c) => c.id === selectedId);

    // Chọn hội thoại & đánh dấu đã đọc
    const handleSelectConversation = (conv) => {
        setSelectedId(conv.id);
        setConversations((prev) =>
            prev.map((item) =>
                item.id === conv.id ? { ...item, unreadCount: 0 } : item
            )
        );
    };

    // Gửi tin nhắn mới
    const handleSendMessage = (convId, text) => {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
            now.getMinutes()
        ).padStart(2, '0')}`;

        const newMsg = {
            id: Date.now(),
            sender: 'me',
            text,
            time: timeStr,
        };

        setConversations((prev) =>
            prev.map((item) =>
                item.id === convId
                    ? {
                        ...item,
                        lastMessage: text,
                        lastTime: timeStr,
                        messages: [...item.messages, newMsg],
                    }
                    : item
            )
        );
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-112px)] bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex">
            {/* Cột 1: Danh sách hội thoại */}
            <ChatSidebarCustomer
                conversations={conversations}
                selectedId={selectedId}
                onSelectConversation={handleSelectConversation}
            />

            {/* Cột 2: Khung chat trực tiếp */}
            <ChatWindowCustomer
                conversation={selectedConversation}
                onSendMessage={handleSendMessage}
                showInfoPanel={showInfoPanel}
                onToggleInfoPanel={() => setShowInfoPanel(!showInfoPanel)}
            />

            {/* Cột 3: Chi tiết sân & Kèo đấu */}
            {showInfoPanel && (
                <ChatInfoPanelCustomer conversation={selectedConversation} />
            )}
        </div>
    );
};

export default MessagePageCustomer;