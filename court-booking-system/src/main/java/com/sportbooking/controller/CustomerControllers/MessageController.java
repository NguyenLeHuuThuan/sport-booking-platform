package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.service.CustomerServices.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Controller
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @GetMapping("/conversation")
    public ResponseEntity<List<MessageDTO>> getAllMessage(@RequestParam String user1, @RequestParam String user2) {
        List<MessageDTO> messages = messageService.getConversation(user1, user2);

        return ResponseEntity.ok(messages);
    }

    @GetMapping("/sent/{maKhachHang}")
    public ResponseEntity<List<MessageSenderDTO>> getSentMessagesByCustomer(@PathVariable String maKhachHang) {
        List<MessageSenderDTO> sentMessages = messageService.getSentMessagesByCustomer(maKhachHang);
        return ResponseEntity.ok(sentMessages);
    }
}
