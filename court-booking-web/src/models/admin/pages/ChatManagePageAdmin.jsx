import React, { useState } from 'react';
import AdminChatSidebarAdmin from '../components/AdminChatSidebarAdmin';
import AdminChatWindowAdmin from '../components/AdminChatWindowAdmin';

const INITIAL_OWNER_THREADS = [
    {
        id: 1,
        initials: 'LH',
        facilityName: 'Cụm Sân A-Sport Mỹ Đình',
        ownerName: 'Lê Hoàng Nam',
        ownerCode: '#OWN-104',
        location: 'Hà Nội',
        verified: true,
        isOnline: true,
        lastTime: '2 phút',
        lastMessage: 'Em gửi biên bản thẩm định dàn đèn sân A3 rồi ạ...',
        tagType: 'pending',
        tagLabel: 'Chờ duyệt sân',
        filterGroup: 'pending',
        unreadCount: 2,
        messages: [
            {
                id: 101,
                sender: 'owner',
                time: '09:18 AM',
                text: 'Chào Ban quản trị SportsSlot, bên em vừa hoàn tất lắp mới hệ thống đèn cao áp LED cho cụm 4 sân Tennis và 2 sân Pickleball mới ở cơ sở Mỹ Đình. Em gửi biên bản đo độ rọi 500 Lux tiêu chuẩn kèm hình ảnh thực tế thi công mặt sân để nhờ Admin kích hoạt hiển thị cho khách đặt sớm nhé!',
            },
            {
                id: 102,
                sender: 'owner',
                time: '09:19 AM',
                pdfAttachment: {
                    fileName: 'Bien_ban_kiem_dinh_den_chieu_sang_500lux.pdf',
                    meta: 'Tài liệu thẩm định • 2.4 MB',
                },
                imageAttachments: [
                    {
                        url: 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=600&q=80',
                        caption: 'Sân A3 - Thảm Acrylic chuẩn thi đấu',
                    },
                    {
                        url: 'https://images.unsplash.com/photo-1518605368461-1ee7e33f2587?auto=format&fit=crop&w=600&q=80',
                        caption: 'Trụ đèn Mast LED 400W & Tủ nguồn',
                    },
                ],
            },
            {
                id: 103,
                sender: 'admin',
                time: '09:22 AM (Vừa gửi)',
                text: 'Chào anh Nam, đội kỹ thuật SportsSlot đã nhận đủ file kiểm định độ rọi sáng và hình ảnh thực tế. Hệ thống đang tiến hành phê duyệt kích hoạt sân A3 cho cơ sở Mỹ Đình của mình nhé!',
            },
        ],
    },
    {
        id: 2,
        initials: 'GP',
        facilityName: 'Green Pickleball Club Tây Hồ',
        ownerName: 'Vũ Quốc Hưng',
        ownerCode: '#OWN-218',
        location: 'Hà Nội',
        verified: false,
        isOnline: true,
        lastTime: '15 phút',
        lastMessage:
            'Cho hỏi chu kỳ đối soát ví tiền tuần này bên em nhận vào thứ mấy...',
        tagType: 'approved',
        tagLabel: 'Đã duyệt hoạt động',
        secondaryTag: '#Ví Sân',
        filterGroup: 'urgent',
        unreadCount: 0,
        messages: [
            {
                id: 201,
                sender: 'owner',
                time: '09:05 AM',
                text: 'Chào Admin, cho mình hỏi chu kỳ đối soát ví tiền tuần này bên cụm sân Tây Hồ nhận vào thứ mấy vậy ạ?',
            },
        ],
    },
    {
        id: 3,
        initials: 'DG',
        facilityName: 'CLB Cầu Lông Dương Gia',
        ownerName: 'Dương Minh Đức',
        ownerCode: '#OWN-092',
        location: 'Hà Nội',
        verified: true,
        isOnline: false,
        lastTime: '1 giờ',
        lastMessage:
            'Sân em muốn đăng ký thêm 2 thảm mới mở rộng quy mô...',
        tagType: 'slot',
        tagLabel: 'Thêm slot sân',
        filterGroup: 'pending',
        unreadCount: 0,
        messages: [
            {
                id: 301,
                sender: 'owner',
                time: '08:15 AM',
                text: 'Sân em vừa trải thêm 2 thảm Yonex mới ở khu B, Admin hướng dẫn em cập nhật thêm slot sân trên hệ thống với ạ.',
            },
        ],
    },
    {
        id: 4,
        initials: 'TN',
        facilityName: 'SVĐ Mini Thống Nhất',
        ownerName: 'Trần Thanh Phong',
        ownerCode: '#OWN-311',
        location: 'TP.HCM',
        verified: false,
        isOnline: false,
        lastTime: 'Hôm qua',
        lastMessage:
            'Thắc mắc về mức phí hoa hồng 8% cho đơn đặt trực tuyến cuối tuần...',
        tagType: 'fee',
        tagLabel: 'Chính sách biểu phí',
        filterGroup: 'urgent',
        unreadCount: 0,
        messages: [
            {
                id: 401,
                sender: 'owner',
                time: 'Hôm qua, 16:40',
                text: 'Admin giải thích giúp mình biểu phí hoa hồng áp dụng cho khung giờ vàng cuối tuần nhé.',
            },
        ],
    },
];

const ChatManagePageAdmin = () => {
    const [threads, setThreads] = useState(INITIAL_OWNER_THREADS);
    const [selectedId, setSelectedId] = useState(INITIAL_OWNER_THREADS[0].id);

    const selectedThread = threads.find((t) => t.id === selectedId);

    const handleSelectThread = (item) => {
        setSelectedId(item.id);
        setThreads((prev) =>
            prev.map((t) => (t.id === item.id ? { ...t, unreadCount: 0 } : t))
        );
    };

    const handleSendMessage = (threadId, text) => {
        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
            now.getMinutes()
        ).padStart(2, '0')} (Vừa gửi)`;

        const newMessage = {
            id: Date.now(),
            sender: 'admin',
            time: timeStr,
            text,
        };

        setThreads((prev) =>
            prev.map((t) =>
                t.id === threadId
                    ? {
                        ...t,
                        lastMessage: text,
                        lastTime: 'Vừa xong',
                        messages: [...t.messages, newMessage],
                    }
                    : t
            )
        );
    };

    return (
        <div className="max-w-[1440px] mx-auto h-[calc(100vh-128px)] bg-white rounded-3xl border border-gray-200/70 shadow-sm overflow-hidden flex">
            {/* Cột trái: Danh sách kênh hỗ trợ chủ sân */}
            <AdminChatSidebarAdmin
                threads={threads}
                selectedId={selectedId}
                onSelectThread={handleSelectThread}
            />

            {/* Cột phải: Khung chat trực tiếp với Chủ sân */}
            <AdminChatWindowAdmin
                thread={selectedThread}
                onSendMessage={handleSendMessage}
            />
        </div>
    );
};

export default ChatManagePageAdmin;