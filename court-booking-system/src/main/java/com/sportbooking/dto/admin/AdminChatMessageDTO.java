package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminChatMessageDTO {
    private String id;
    private String sender; // "admin" | "owner"
    private String senderName;
    private String text;
    private String attachment;
    private String time;
    private LocalDateTime sentAt;
    private boolean read;
}
