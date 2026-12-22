package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminChatMessageDTO;
import com.sportbooking.dto.admin.AdminChatThreadDTO;
import com.sportbooking.dto.admin.AdminSendMessageRequestDTO;

import java.util.List;

public interface AdminChatService {

    List<AdminChatThreadDTO> getChatThreads(String maAdmin);

    List<AdminChatMessageDTO> getConversationMessages(String maAdmin, String ownerAccountId);

    AdminChatMessageDTO sendMessage(AdminSendMessageRequestDTO request);

    void markThreadAsRead(String maAdmin, String ownerAccountId);
}
