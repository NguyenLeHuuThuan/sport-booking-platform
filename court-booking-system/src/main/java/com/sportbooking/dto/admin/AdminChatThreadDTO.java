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
public class AdminChatThreadDTO {
    private String id; // MaTaiKhoan của chủ sân (VD: OWN-101)
    private String maChuSan;
    private String ownerName;
    private String ownerCode;
    private String initials;
    private String facilityName;
    private String location;
    private boolean verified;
    private boolean isOnline;
    private String filterGroup; // "urgent" | "pending" | "normal"
    private String tagType;     // "pending" | "approved" | "slot"
    private String tagLabel;
    private String secondaryTag;
    private String lastMessage;
    private String lastTime;
    private LocalDateTime lastMessageAt;
    private long unreadCount;
}
