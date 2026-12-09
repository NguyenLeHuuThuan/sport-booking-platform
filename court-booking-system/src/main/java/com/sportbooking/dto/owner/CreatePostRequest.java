package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu tạo bài đăng cộng đồng từ Chủ sân.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePostRequest {
    private String maChuSan;
    private String maCoSo;
    private String type;
    private String title;
    private String content;
    private String sport;
    private String voucher;
}
