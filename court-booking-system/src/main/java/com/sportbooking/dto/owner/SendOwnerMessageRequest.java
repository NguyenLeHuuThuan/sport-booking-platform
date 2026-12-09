package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu gửi tin nhắn từ Chủ sân tới Quản trị viên hệ thống.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SendOwnerMessageRequest {
    private String maChuSan;
    private String maCoSo;
    private String topic;
    private String text;
    private String attachment;
}
