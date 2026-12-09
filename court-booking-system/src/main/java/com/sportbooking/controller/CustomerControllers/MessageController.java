package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.service.CustomerServices.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(
        origins = "*",
        allowedHeaders = "*",
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        }
)
public class MessageController {

    @Autowired
    private MessageService messageService;

    @GetMapping("/conversation")
    public ResponseEntity<List<MessageDTO>> getAllMessage(@RequestParam String user1, @RequestParam String user2) {
        List<MessageDTO> messages = messageService.getConversation(user1, user2);

        return ResponseEntity.ok(messages);
    }

    /**
     * Lấy danh sách hội thoại / tin nhắn theo mã khách hàng
     * @param maKhachHang
     * @return
     */
    @GetMapping("/sent/{maKhachHang}")
    public ResponseEntity<List<MessageSenderDTO>> getSentMessagesByCustomer(@PathVariable String maKhachHang) {
        List<MessageSenderDTO> sentMessages = messageService.getSentMessagesByCustomer(maKhachHang);
        return ResponseEntity.ok(sentMessages);
    }

    /**
     * gửi tin nhắn đi
     * @param messageDTO
     * @return
     */
    @PostMapping("/send")
    public ResponseEntity<?> sendMessage(@RequestBody MessageDTO messageDTO) {
        if (messageDTO.getSenderID() == null || messageDTO.getReceiverID() == null
                || messageDTO.getContent() == null || messageDTO.getContent().trim().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Thiếu thông tin người gửi, người nhận hoặc nội dung."));
        }

        try {
            MessageDTO savedMessage = messageService.sendMessage(messageDTO);
            return ResponseEntity.ok(savedMessage);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Lỗi lưu tin nhắn vào CSDL: " + e.getMessage()));
        }
    }
}
