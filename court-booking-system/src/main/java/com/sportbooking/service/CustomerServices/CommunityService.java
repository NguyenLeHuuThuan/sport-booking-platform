package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CommunityCommentDTO;
import com.sportbooking.dto.CustomerDTOs.CommunityCommentRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostCreateRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;

import java.util.List;

public interface CommunityService {
    List<CommunityPostDTO> getCommunityPosts();
    CommunityPostDTO createPost(CommunityPostCreateRequest request);
    CommunityCommentDTO addComment(CommunityCommentRequest request);
    void deleteComment(String maYeuCau, String maKhachHang);
}
