package com.sportbooking.controller.AdminControllers;

import com.sportbooking.dto.admin.AdminCommunityPostDTO;
import com.sportbooking.dto.admin.AdminHandleReportRequestDTO;
import com.sportbooking.dto.admin.AdminViolationReportDTO;
import com.sportbooking.service.AdminServices.AdminCommunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Controller cung cấp API Quản lý cộng đồng cho trang Admin.
 */
@RestController
@RequestMapping("/api/admin/community")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class AdminCommunityController {

    private final AdminCommunityService adminCommunityService;

    /**
     * Lấy số lượng badge hiển thị trên 2 tab (số báo cáo mới & tổng số bài đăng).
     */
    @GetMapping("/summary")
    public ResponseEntity<?> getCommunitySummary() {
        Map<String, Long> summary = new HashMap<>();
        summary.put("pendingReportsCount", adminCommunityService.countPendingReports());
        summary.put("totalPostsCount", adminCommunityService.countTotalPosts());
        return ResponseEntity.ok(summary);
    }

    /**
     * Lấy danh sách báo cáo vi phạm đang chờ xử lý.
     * Ví dụ: GET /api/admin/community/reports?lyDo=Spam
     */
    @GetMapping("/reports")
    public ResponseEntity<List<AdminViolationReportDTO>> getPendingReports(
            @RequestParam(required = false, defaultValue = "ALL") String lyDo
    ) {
        return ResponseEntity.ok(adminCommunityService.getPendingReports(lyDo));
    }

    /**
     * Xử lý một báo cáo vi phạm (Cấm đăng bài 7 ngày / Xóa bài & Cảnh cáo / Bỏ qua).
     * Ví dụ: PUT /api/admin/community/reports/BC-001/handle
     */
    @PutMapping("/reports/{maBaoCao}/handle")
    public ResponseEntity<?> handleReport(
            @PathVariable String maBaoCao,
            @RequestBody AdminHandleReportRequestDTO request) {
        adminCommunityService.handleViolationReport(maBaoCao, request);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Xử lý báo cáo vi phạm thành công.");
        return ResponseEntity.ok(res);
    }

    /**
     * Lấy danh sách bài đăng cộng đồng.
     * Ví dụ: GET /api/admin/community/posts?trangThai=ALL&keyword=bong
     */
    @GetMapping("/posts")
    public ResponseEntity<List<AdminCommunityPostDTO>> getAllPosts(
            @RequestParam(required = false, defaultValue = "ALL") String trangThai,
            @RequestParam(required = false, defaultValue = "") String keyword
    ) {
        return ResponseEntity.ok(adminCommunityService.getAllPosts(trangThai, keyword));
    }

    /**
     * Khóa hoặc mở lại bài đăng cộng đồng.
     * Ví dụ: PUT /api/admin/community/posts/BD-104/status?trangThai=Bị khóa
     */
    @PutMapping("/posts/{maBaiDang}/status")
    public ResponseEntity<?> updatePostStatus(
            @PathVariable String maBaiDang,
            @RequestParam String trangThai
    ) {
        adminCommunityService.updatePostStatus(maBaiDang, trangThai);
        Map<String, String> res = new HashMap<>();
        res.put("message", "Cập nhật trạng thái bài đăng thành công.");
        return ResponseEntity.ok(res);
    }
}