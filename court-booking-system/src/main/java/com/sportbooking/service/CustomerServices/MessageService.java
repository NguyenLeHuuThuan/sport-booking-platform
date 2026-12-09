package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;

import java.util.List;

public interface MessageService {
    List<MessageDTO> getConversation(String user1, String user2);
    List<MessageSenderDTO> getSentMessagesByCustomer(String maKhachHang);
    MessageDTO sendMessage(MessageDTO messageDTO);
}
