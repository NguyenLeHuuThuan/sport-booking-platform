package com.sportbooking.dto.CustomerDTOs;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO hiển thị bài đăng cộng đồng kèm danh sách bình luận trao đổi
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommunityPostDTO {
    private String id;
    private String authorName;
    private String authorAvatar;
    private String sportTag;
    private String postType;
    private String title;
    private LocalDateTime postedAt;
    private String matchSchedule;
    private String statusLabel;
    private String desiredLevel;
    private Integer playersNeeded;
    private String costShare;
    private String content;
    private String stadiumName;
    private String stadiumAddress;
    private String stadiumImage;
    private List<CommunityCommentDTO> comments;
}
