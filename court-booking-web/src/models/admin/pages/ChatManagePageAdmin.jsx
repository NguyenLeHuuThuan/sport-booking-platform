import { useState, useEffect, useCallback } from 'react';
import AdminChatSidebarAdmin from '../components/AdminChatSidebarAdmin';
import AdminChatWindowAdmin from '../components/AdminChatWindowAdmin';
import {
    getAdminChatThreads,
    getAdminChatMessages,
    sendAdminChatMessage,
} from '../services/adminChatService';

const getCurrentAdminId = () => {
    try {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        return user?.maTaiKhoan || 'ADMIN-001';
    } catch {
        return 'ADMIN-001';
    }
};

const ChatManagePageAdmin = () => {
    const [threads, setThreads] = useState([]);
    const [selectedId, setSelectedId] = useState(null);
    const [messagesByThread, setMessagesByThread] = useState({});
    const [loadingThreads, setLoadingThreads] = useState(true);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [sending, setSending] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const adminId = getCurrentAdminId();
    const selectedThread = threads.find((t) => t.id === selectedId) || null;
    const selectedMessages = selectedId ? messagesByThread[selectedId] || [] : [];

    const fetchThreads = useCallback(
        async (silent = false) => {
            if (!silent) setLoadingThreads(true);
            try {
                const data = await getAdminChatThreads(adminId);
                const list = Array.isArray(data) ? data : [];
                setThreads(list);
                setErrorMessage('');
                setSelectedId((prev) => {
                    if (prev && list.some((t) => t.id === prev)) return prev;
                    return list.length > 0 ? list[0].id : null;
                });
            } catch (err) {
                console.error(err);
                if (!silent) {
                    setErrorMessage(err.message || 'Không thể tải danh sách hội thoại.');
                }
            } finally {
                if (!silent) setLoadingThreads(false);
            }
        },
        [adminId]
    );

    const fetchMessages = useCallback(
        async (threadId, silent = false) => {
            if (!threadId) return;
            if (!silent) setLoadingMessages(true);
            try {
                const data = await getAdminChatMessages(threadId, adminId);
                const list = Array.isArray(data) ? data : [];
                setMessagesByThread((prev) => ({
                    ...prev,
                    [threadId]: list,
                }));
                setThreads((prev) =>
                    prev.map((t) => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
                );
                setErrorMessage('');
            } catch (err) {
                console.error(err);
                if (!silent) {
                    setErrorMessage(err.message || 'Không thể tải lịch sử tin nhắn.');
                }
            } finally {
                if (!silent) setLoadingMessages(false);
            }
        },
        [adminId]
    );

    useEffect(() => {
        fetchThreads(false);
    }, [fetchThreads]);

    useEffect(() => {
        if (selectedId) {
            fetchMessages(selectedId, false);
        }
    }, [selectedId, fetchMessages]);

    // Tự động đồng bộ tin nhắn mới mỗi 5 giây
    useEffect(() => {
        const timer = setInterval(() => {
            fetchThreads(true);
            if (selectedId) {
                fetchMessages(selectedId, true);
            }
        }, 5000);
        return () => clearInterval(timer);
    }, [selectedId, fetchThreads, fetchMessages]);

    const handleSelectThread = (item) => {
        setSelectedId(item.id);
        setThreads((prev) =>
            prev.map((t) => (t.id === item.id ? { ...t, unreadCount: 0 } : t))
        );
    };

    const handleSendMessage = async (threadId, text, attachment = null) => {
        if (!threadId || (!text?.trim() && !attachment?.trim())) return;
        setSending(true);
        try {
            const savedMessage = await sendAdminChatMessage({
                maAdmin: adminId,
                receiverAccountId: threadId,
                text: text?.trim() || '',
                attachment: attachment?.trim() || null,
            });

            setMessagesByThread((prev) => ({
                ...prev,
                [threadId]: [...(prev[threadId] || []), savedMessage],
            }));

            setThreads((prev) =>
                prev.map((t) =>
                    t.id === threadId
                        ? {
                              ...t,
                              lastMessage: savedMessage.text,
                              lastTime: savedMessage.time || 'Vừa xong',
                          }
                        : t
                )
            );
            setErrorMessage('');
        } catch (err) {
            console.error(err);
            setErrorMessage(err.message || 'Gửi tin nhắn thất bại.');
        } finally {
            setSending(false);
        }
    };

    return (
        <div className="max-w-[1440px] mx-auto h-[calc(100vh-128px)] bg-white rounded-3xl border border-gray-200/70 shadow-sm overflow-hidden flex flex-col">
            {errorMessage && (
                <div className="bg-red-50 border-b border-red-100 px-5 py-2 text-xs font-medium text-red-600 flex items-center justify-between">
                    <span>{errorMessage}</span>
                    <button
                        type="button"
                        onClick={() => setErrorMessage('')}
                        className="text-red-500 hover:text-red-700 font-bold"
                    >
                        Đóng
                    </button>
                </div>
            )}

            <div className="flex-1 flex min-h-0">
                {/* Cột trái: Danh sách kênh hỗ trợ chủ sân */}
                <AdminChatSidebarAdmin
                    threads={threads}
                    selectedId={selectedId}
                    loading={loadingThreads}
                    onSelectThread={handleSelectThread}
                />

                {/* Cột phải: Khung chat trực tiếp với Chủ sân */}
                <AdminChatWindowAdmin
                    thread={selectedThread}
                    messages={selectedMessages}
                    loadingMessages={loadingMessages}
                    sending={sending}
                    onSendMessage={handleSendMessage}
                />
            </div>
        </div>
    );
};

export default ChatManagePageAdmin;
