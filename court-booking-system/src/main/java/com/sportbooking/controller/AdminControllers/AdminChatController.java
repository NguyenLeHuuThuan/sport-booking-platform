package com.sportbooking.controller.AdminControllers;

import com.sportbooking.dto.admin.AdminChatMessageDTO;
import com.sportbooking.dto.admin.AdminChatThreadDTO;
import com.sportbooking.dto.admin.AdminSendMessageRequestDTO;
import com.sportbooking.service.AdminServices.AdminChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller cung cấp API Chat hỗ trợ Chủ sân cho trang Admin.
 */
@RestController
@RequestMapping("/api/admin/chat")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class AdminChatController {

    private final AdminChatService adminChatService;

    /**
     * Lấy danh sách hội thoại giữa Admin và các Chủ sân.
     */
    @GetMapping("/threads")
    public ResponseEntity<List<AdminChatThreadDTO>> getThreads(
            @RequestParam(required = false) String maAdmin
    ) {
        return ResponseEntity.ok(adminChatService.getChatThreads(maAdmin));
    }

    /**
     * Lấy lịch sử tin nhắn giữa Admin và một Chủ sân, đồng thời đánh dấu đã đọc.
     */
    @GetMapping("/threads/{ownerAccountId}/messages")
    public ResponseEntity<?> getMessages(
            @PathVariable String ownerAccountId,
            @RequestParam(required = false) String maAdmin
    ) {
        try {
            List<AdminChatMessageDTO> messages = adminChatService.getConversationMessages(maAdmin, ownerAccountId);
            return ResponseEntity.ok(messages);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Admin gửi tin nhắn phản hồi tới Chủ sân.
     */
    @PostMapping("/messages")
    public ResponseEntity<?> sendMessage(@RequestBody AdminSendMessageRequestDTO request) {
        try {
            AdminChatMessageDTO created = adminChatService.sendMessage(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * Đánh dấu các tin nhắn từ Chủ sân gửi cho Admin là đã đọc.
     */
    @PutMapping("/threads/{ownerAccountId}/read")
    public ResponseEntity<?> markAsRead(
            @PathVariable String ownerAccountId,
            @RequestParam(required = false) String maAdmin
    ) {
        try {
            adminChatService.markThreadAsRead(maAdmin, ownerAccountId);
            return ResponseEntity.ok(Map.of("message", "Đã đánh dấu đã đọc."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
