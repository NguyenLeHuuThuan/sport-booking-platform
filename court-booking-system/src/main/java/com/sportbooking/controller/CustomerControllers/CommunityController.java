package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;
import com.sportbooking.service.CustomerServices.CommunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Controller cung cấp dữ liệu bài đăng cộng đồng và phần bình luận cho khách hàng xem
 */
@RestController
@RequestMapping("/api/community")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping("/posts")
    public ResponseEntity<List<CommunityPostDTO>> getCommunityPosts() {
        return ResponseEntity.ok(communityService.getCommunityPosts());
    }
}
