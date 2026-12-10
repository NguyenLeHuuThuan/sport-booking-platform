package com.sportbooking.dto.CustomerDTOs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * DTO hiển thị một bình luận / lời nhắn trao đổi thuộc bài đăng cộng đồng
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommunityCommentDTO {
    private String id;
    private String maKhachHang;
    private String author;
    private String badge;
    private String avatar;
    private String content;
    private LocalDateTime time;
    private String status;
}
