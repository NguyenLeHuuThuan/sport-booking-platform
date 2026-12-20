import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ChatSidebarCustomer from '../components/ChatSidebarCustomer';
import ChatWindowCustomer from '../components/ChatWindowCustomer';
import ChatInfoPanelCustomer from '../components/ChatInfoPanelCustomer';
import RequireLoginNoticeCustomer from '../components/RequireLoginNoticeCustomer';
import { authService } from '../../auth/services/authService';
import {
    getCustomerConversations,
    getConversationMessages,
    sendCustomerMessage,
} from '../services/messageService';

// Định dạng thời gian gửi tin nhắn (VD: 14:32 hoặc 25/10 nếu khác ngày)
const formatMessageTime = (isoTime) => {
    if (!isoTime) return '';
    const date = new Date(isoTime);
    if (Number.isNaN(date.getTime())) return '';

    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();

    return isToday
        ? date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
        : date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
};

// Chuẩn hóa MessageDTO từ Backend sang cấu trúc hiển thị của ChatWindowCustomer
const mapMessageDto = (dto, currentAccountId) => ({
    id: dto.maTinNhan || `${dto.senderID}-${dto.sendTime}`,
    sender: dto.senderID === currentAccountId ? 'me' : 'them',
    text: dto.content || '',
    attachment: dto.attachment || null,
    time: formatMessageTime(dto.sendTime),
    readStatus: Boolean(dto.readStatus),
});

// Gom nhóm danh sách MessageSenderDTO từ API thành các cuộc hội thoại cho ChatSidebarCustomer
const groupMessagesToConversations = (messages, currentAccountId) => {
    const map = new Map();

    messages.forEach((msg) => {
        const isMeSender = msg.maTaiKhoanGui === currentAccountId;
        const partnerId = isMeSender ? msg.maTaiKhoanNhan : msg.maTaiKhoanGui;
        if (!partnerId) return;

        const partnerName = isMeSender ? msg.tenNguoiNhan : msg.tenNguoiGui;
        const isOwnerOrStaff =
            partnerId.startsWith('STF-') || partnerId.startsWith('OWN-');

        const msgDate = msg.thoiGianGui ? new Date(msg.thoiGianGui) : new Date(0);
        const existing = map.get(partnerId);
        const unreadIncrement = !isMeSender && !msg.trangThaiDoc ? 1 : 0;

        if (!existing || msgDate > existing.rawTime) {
            map.set(partnerId, {
                id: partnerId,
                name: partnerName || partnerId,
                avatar: !isMeSender && msg.anhNguoiGui ? msg.anhNguoiGui : existing?.avatar || null,
                isOnline: true,
                role: isOwnerOrStaff ? 'owner' : 'player',
                subtitle: isOwnerOrStaff ? 'Quản lý / Hỗ trợ sân' : 'Bạn giao lưu',
                lastMessage: msg.noiDung || (msg.tepDinhKem ? '[Tệp đính kèm]' : ''),
                lastTime: formatMessageTime(msg.thoiGianGui),
                rawTime: msgDate,
                unreadCount: (existing?.unreadCount || 0) + unreadIncrement,
                messages: existing?.messages || [],
            });
        } else {
            // Cập nhật số tin chưa đọc và avatar nếu gặp tin nhắn cũ hơn từ người đối diện
            existing.unreadCount += unreadIncrement;
            if (!existing.avatar && !isMeSender && msg.anhNguoiGui) {
                existing.avatar = msg.anhNguoiGui;
            }
        }
    });

    // Sắp xếp hội thoại có tin nhắn mới nhất lên đầu danh sách
    return Array.from(map.values()).sort((a, b) => b.rawTime - a.rawTime);
};

const MessagePageCustomer = () => {
    const [searchParams] = useSearchParams();
    const targetPartnerId = searchParams.get('partnerId') || '';
    const targetPartnerName = searchParams.get('partnerName') || '';

    // Lấy thông tin tài khoản đang đăng nhập
    const currentUser = authService.getCurrentUser();
    const maTaiKhoan = currentUser?.maTaiKhoan || '';
    const maKhachHang = currentUser?.maKhachHang || '';

    const [conversations, setConversations] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [showInfoPanel, setShowInfoPanel] = useState(true);
    const [loadingConversations, setLoadingConversations] = useState(false);

    // Tải danh sách hội thoại từ Backend khi đã đăng nhập
    useEffect(() => {
        if (!maTaiKhoan) return;

        let isMounted = true;
        const fetchConversations = async () => {
            setLoadingConversations(true);
            try {
                // Truyền maKhachHang hoặc maTaiKhoan
                const data = await getCustomerConversations(maKhachHang || maTaiKhoan);
                if (!isMounted) return;

                const rawList = Array.isArray(data) ? data : [];

                const formattedList =
                    rawList.length > 0 && rawList[0].maTinNhan !== undefined
                        ? groupMessagesToConversations(rawList, maTaiKhoan)
                        : rawList;

                let finalConversations = formattedList;
                if (targetPartnerId && !formattedList.some((c) => c.id === targetPartnerId)) {
                    const isOwnerOrStaff =
                        targetPartnerId.startsWith('STF-') || targetPartnerId.startsWith('OWN-');
                    finalConversations = [
                        {
                            id: targetPartnerId,
                            name: targetPartnerName || targetPartnerId,
                            avatar: null,
                            isOnline: true,
                            role: isOwnerOrStaff ? 'owner' : 'player',
                            subtitle: isOwnerOrStaff ? 'Quản lý / Chủ cơ sở sân' : 'Bạn giao lưu',
                            lastMessage: 'Bắt đầu cuộc trò chuyện mới',
                            lastTime: '',
                            rawTime: new Date(),
                            unreadCount: 0,
                            messages: [],
                        },
                        ...formattedList,
                    ];
                }

                setConversations(finalConversations);
                setSelectedId((prev) => targetPartnerId || prev || (finalConversations[0]?.id ?? null));
            } catch (error) {
                console.error('Không thể tải danh sách hội thoại:', error);
                if (isMounted) setConversations([]);
            } finally {
                if (isMounted) setLoadingConversations(false);
            }
        };

        fetchConversations();
        return () => {
            isMounted = false;
        };
    }, [maTaiKhoan, maKhachHang, targetPartnerId, targetPartnerName]);

    // Tải lịch sử tin nhắn & tự động nhận tin nhắn mới mỗi 3 giây
    useEffect(() => {
        if (!maTaiKhoan || !selectedId) return;

        let isMounted = true;
        const fetchMessages = async () => {
            try {
                const data = await getConversationMessages(maTaiKhoan, selectedId);
                if (!isMounted) return;

                const mappedMessages = (Array.isArray(data) ? data : []).map((dto) =>
                    mapMessageDto(dto, maTaiKhoan)
                );

                setConversations((prev) =>
                    prev.map((item) => {
                        if (item.id !== selectedId) return item;
                        const lastMsg = mappedMessages[mappedMessages.length - 1];
                        return {
                            ...item,
                            messages: mappedMessages,
                            lastMessage: lastMsg ? lastMsg.text : item.lastMessage,
                            lastTime: lastMsg ? lastMsg.time : item.lastTime,
                        };
                    })
                );
            } catch (error) {
                console.error('Không thể tải nội dung cuộc trò chuyện:', error);
            }
        };

        fetchMessages(); // Gọi ngay lập tức khi vừa chọn hội thoại
        const intervalId = setInterval(fetchMessages, 3000); // Tự động nhận tin mới mỗi 3s

        return () => {
            isMounted = false;
            clearInterval(intervalId);
        };
    }, [maTaiKhoan, selectedId]);

    // Nếu chưa đăng nhập thì hiển thị thông báo yêu cầu đăng nhập
    if (!currentUser) {
        return <RequireLoginNoticeCustomer />;
    }

    const selectedConversation = conversations.find((c) => c.id === selectedId) || null;

    // Chọn hội thoại & đánh dấu đã đọc trên giao diện
    const handleSelectConversation = (conv) => {
        setSelectedId(conv.id);
        setConversations((prev) =>
            prev.map((item) =>
                item.id === conv.id ? { ...item, unreadCount: 0 } : item
            )
        );
    };

    // Gửi tin nhắn mới (cập nhật giao diện ngay lập tức + gọi API lưu DB)
    const handleSendMessage = async (receiverId, text) => {
        if (!maTaiKhoan) {
            alert('Không tìm thấy mã tài khoản đăng nhập. Vui lòng đăng nhập lại bằng tài khoản thật từ hệ thống.');
            return;
        }
        if (!receiverId || !text.trim()) return;

        const now = new Date();
        const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(
            now.getMinutes()
        ).padStart(2, '0')}`;

        const optimisticMsg = {
            id: `temp-${Date.now()}`,
            sender: 'me',
            text,
            time: timeStr,
            readStatus: false,
        };

        setConversations((prev) =>
            prev.map((item) =>
                item.id === receiverId
                    ? {
                        ...item,
                        lastMessage: text,
                        lastTime: timeStr,
                        messages: [...(item.messages || []), optimisticMsg],
                    }
                    : item
            )
        );

        try {
            const savedDto = await sendCustomerMessage({
                senderID: maTaiKhoan,
                receiverID: receiverId,
                content: text,
            });
            if (savedDto?.maTinNhan) {
                const mapped = mapMessageDto(savedDto, maTaiKhoan);
                setConversations((prev) =>
                    prev.map((item) =>
                        item.id === receiverId
                            ? {
                                ...item,
                                messages: (item.messages || []).map((m) =>
                                    m.id === optimisticMsg.id ? mapped : m
                                ),
                            }
                            : item
                    )
                );
            }
        } catch (error) {
            console.error('Không thể gửi tin nhắn lên máy chủ:', error);
            // Xóa tin nhắn tạm nếu lưu CSDL thất bại và báo lỗi rõ cho người dùng
            setConversations((prev) =>
                prev.map((item) =>
                    item.id === receiverId
                        ? {
                            ...item,
                            messages: (item.messages || []).filter(
                                (m) => m.id !== optimisticMsg.id
                            ),
                        }
                        : item
                )
            );
            alert(error.message || 'Không thể gửi tin nhắn lên máy chủ.');
        }
    };

    return (
        <div className="max-w-7xl mx-auto h-[calc(100vh-112px)] bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex">
            {/* Cột 1: Danh sách hội thoại */}
            <ChatSidebarCustomer
                conversations={conversations}
                selectedId={selectedId}
                loading={loadingConversations}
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