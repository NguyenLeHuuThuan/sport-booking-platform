package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;

import java.util.List;

public interface CommunityService {
    List<CommunityPostDTO> getCommunityPosts();
}
