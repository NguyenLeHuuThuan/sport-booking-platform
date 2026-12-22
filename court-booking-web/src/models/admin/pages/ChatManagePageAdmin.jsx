import { useState } from 'react';
import AdminChatSidebarAdmin from '../components/AdminChatSidebarAdmin';
import AdminChatWindowAdmin from '../components/AdminChatWindowAdmin';

const ChatManagePageAdmin = () => {
    const [threads, setThreads] = useState([]);
    const [selectedId, setSelectedId] = useState(null);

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