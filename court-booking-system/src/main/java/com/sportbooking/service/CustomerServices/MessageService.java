package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;

import java.util.List;

public interface MessageService {
    List<MessageDTO> getConversation(String user1, String user2);
    MessageDTO sendMessage(MessageDTO message);
}
