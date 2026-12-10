package com.sportbooking.dto.CustomerDTOs;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Payload gửi bình luận / lời nhắn mới lên bài đăng cộng đồng
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CommunityCommentRequest {
    private String maBaiDang;
    private String maKhachHang;
    private String noiDung;
}
