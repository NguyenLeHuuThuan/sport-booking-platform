package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.CommunityCommentRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostCreateRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;
import com.sportbooking.service.CustomerServices.CommunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller quản lý bài đăng cộng đồng và bình luận của khách hàng
 */
@RestController
@RequestMapping("/api/community")
@CrossOrigin(
        origins = "*",
        allowedHeaders = "*",
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        }
)
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @GetMapping("/posts")
    public ResponseEntity<List<CommunityPostDTO>> getCommunityPosts() {
        return ResponseEntity.ok(communityService.getCommunityPosts());
    }

    @PostMapping("/posts")
    public ResponseEntity<?> createPost(@RequestBody CommunityPostCreateRequest request) {
        try {
            return ResponseEntity.ok(communityService.createPost(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi đăng bài cộng đồng: " + e.getMessage()));
        }
    }

    @PostMapping("/comments")
    public ResponseEntity<?> addComment(@RequestBody CommunityCommentRequest request) {
        try {
            return ResponseEntity.ok(communityService.addComment(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi lưu bình luận: " + e.getMessage()));
        }
    }

    @DeleteMapping("/comments/{maYeuCau}")
    public ResponseEntity<?> deleteComment(
            @PathVariable String maYeuCau,
            @RequestParam String maKhachHang) {
        try {
            communityService.deleteComment(maYeuCau, maKhachHang);
            return ResponseEntity.ok(Map.of("message", "Xóa bình luận thành công!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi xóa bình luận: " + e.getMessage()));
        }
    }
}
