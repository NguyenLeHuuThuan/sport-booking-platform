package com.sportbooking.controller;

import com.sportbooking.dto.owner.*;
import com.sportbooking.exception.OwnerException;
import com.sportbooking.service.OwnerService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller cho toàn bộ nghiệp vụ Chủ sân:
 * tổng quan, sân & bảng giá khung giờ, giờ mở cửa, voucher, gói thẻ hội viên, đánh giá, bài đăng, nhân viên, thông báo & chat Admin.
 */
@RestController
@RequestMapping("/api/owner")
@CrossOrigin(origins = "*")
public class OwnerController {

    private final OwnerService ownerService;

    public OwnerController(OwnerService ownerService) {
        this.ownerService = ownerService;
    }

    /**
     * Lấy toàn bộ dữ liệu tổng quan và danh mục của cơ sở Chủ sân.
     */
    @GetMapping("/overview")
    public ResponseEntity<Map<String, Object>> getOverview(
            @RequestParam(required = false) String maChuSan,
            @RequestParam(required = false) String maCoSo
    ) {
        return ResponseEntity.ok(ownerService.getOverview(maChuSan, maCoSo));
    }

    /**
     * Đăng ký sân thể thao mới trong cơ sở.
     */
    @PostMapping("/courts")
    public ResponseEntity<Map<String, Object>> createCourt(@RequestBody CreateCourtRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.createCourt(request));
    }

    /**
     * Cập nhật thông tin hoặc tạm ngưng / mở lại sân thể thao.
     */
    @PutMapping("/courts/{id}")
    public ResponseEntity<Map<String, Object>> updateCourt(
            @PathVariable String id,
            @RequestBody UpdateCourtRequest request
    ) {
        return ResponseEntity.ok(ownerService.updateCourt(id, request));
    }

    /**
     * Lưu bảng giá theo khung giờ (ngày thường và cuối tuần) vào CSDL.
     */
    @PutMapping("/prices")
    public ResponseEntity<Map<String, Object>> savePrices(@RequestBody SavePricesRequest request) {
        return ResponseEntity.ok(ownerService.savePrices(request));
    }

    /**
     * Lưu giờ mở cửa / đóng cửa của cơ sở sân.
     */
    @PutMapping("/opening")
    public ResponseEntity<Map<String, Object>> saveOpening(@RequestBody SaveOpeningRequest request) {
        return ResponseEntity.ok(ownerService.saveOpening(request));
    }

    /**
     * Tạo voucher khuyến mãi mới cho cơ sở.
     */
    @PostMapping("/vouchers")
    public ResponseEntity<Map<String, Object>> createVoucher(@RequestBody CreateVoucherRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.createVoucher(request));
    }

    /**
     * Tạm dừng hoặc kích hoạt lại voucher khuyến mãi.
     */
    @PutMapping("/vouchers/{code}/toggle")
    public ResponseEntity<Map<String, Object>> toggleVoucher(@PathVariable String code) {
        return ResponseEntity.ok(ownerService.toggleVoucher(code));
    }

    /**
     * Xóa hoặc chuyển tạm dừng voucher khuyến mãi.
     */
    @DeleteMapping("/vouchers/{code}")
    public ResponseEntity<Map<String, Object>> deleteVoucher(@PathVariable String code) {
        return ResponseEntity.ok(ownerService.deleteVoucher(code));
    }

    /**
     * Tạo gói thẻ thành viên mới.
     */
    @PostMapping("/packages")
    public ResponseEntity<Map<String, Object>> createPackage(@RequestBody CreatePackageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.createPackage(request));
    }

    /**
     * Bật / tắt mở bán gói thẻ thành viên.
     */
    @PutMapping("/packages/{id}/toggle")
    public ResponseEntity<Map<String, Object>> togglePackage(@PathVariable String id) {
        return ResponseEntity.ok(ownerService.togglePackage(id));
    }

    /**
     * Gia hạn thẻ thành viên cho hội viên.
     */
    @PostMapping("/members/{id}/renew")
    public ResponseEntity<Map<String, Object>> renewMember(@PathVariable String id) {
        return ResponseEntity.ok(ownerService.renewMember(id));
    }

    /**
     * Phản hồi công khai đánh giá khách hàng.
     */
    @PostMapping("/reviews/{id}/reply")
    public ResponseEntity<Map<String, Object>> replyReview(
            @PathVariable String id,
            @RequestBody ReplyReviewRequest request
    ) {
        return ResponseEntity.ok(ownerService.replyReview(id, request));
    }

    /**
     * Báo cáo vi phạm và tạm ẩn đánh giá khách hàng.
     */
    @PostMapping("/reviews/{id}/report")
    public ResponseEntity<Map<String, Object>> reportReview(@PathVariable String id) {
        return ResponseEntity.ok(ownerService.reportReview(id));
    }

    /**
     * Tạo bài đăng cộng đồng từ Chủ sân.
     */
    @PostMapping("/posts")
    public ResponseEntity<Map<String, Object>> createPost(@RequestBody CreatePostRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.createPost(request));
    }

    /**
     * Gỡ bài đăng cộng đồng của Chủ sân.
     */
    @DeleteMapping("/posts/{id}")
    public ResponseEntity<Map<String, Object>> removePost(@PathVariable String id) {
        return ResponseEntity.ok(ownerService.removePost(id));
    }

    /**
     * Cập nhật thông tin cơ sở sân thể thao.
     */
    @PutMapping("/facility")
    public ResponseEntity<Map<String, Object>> updateFacility(@RequestBody UpdateFacilityRequest request) {
        return ResponseEntity.ok(ownerService.updateFacility(request));
    }

    /**
     * Tạo tài khoản nhân viên mới cho cơ sở.
     */
    @PostMapping("/staff")
    public ResponseEntity<Map<String, Object>> createStaff(@RequestBody CreateStaffRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.createStaff(request));
    }

    /**
     * Khóa hoặc mở lại tài khoản nhân viên thuộc cơ sở.
     */
    @PutMapping("/staff/{code}/toggle")
    public ResponseEntity<Map<String, Object>> toggleStaffActive(@PathVariable String code) {
        return ResponseEntity.ok(ownerService.toggleStaffActive(code));
    }

    /**
     * Đánh dấu một thông báo đã đọc.
     */
    @PutMapping("/notifications/{id}/read")
    public ResponseEntity<Map<String, Object>> markNotificationRead(@PathVariable String id) {
        return ResponseEntity.ok(ownerService.markNotificationRead(id));
    }

    /**
     * Đánh dấu tất cả thông báo của Chủ sân đã đọc.
     */
    @PutMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Object>> markAllNotificationsRead(
            @RequestParam(required = false) String maChuSan,
            @RequestParam(required = false) String maCoSo
    ) {
        return ResponseEntity.ok(ownerService.markAllNotificationsRead(maChuSan, maCoSo));
    }

    /**
     * Lấy lịch sử tin nhắn giữa Chủ sân và Quản trị viên.
     */
    @GetMapping("/messages")
    public ResponseEntity<List<Map<String, Object>>> getMessages(
            @RequestParam(required = false) String maChuSan,
            @RequestParam(required = false) String maCoSo
    ) {
        return ResponseEntity.ok(ownerService.getMessages(maChuSan, maCoSo));
    }

    /**
     * Gửi tin nhắn từ Chủ sân tới Quản trị viên.
     */
    @PostMapping("/messages")
    public ResponseEntity<Map<String, Object>> sendMessage(@RequestBody SendOwnerMessageRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ownerService.sendMessage(request));
    }

    /**
     * Đánh dấu các tin nhắn từ Quản trị viên gửi tới Chủ sân là đã đọc.
     */
    @PutMapping("/messages/read")
    public ResponseEntity<Map<String, Object>> markMessagesRead(
            @RequestParam(required = false) String maChuSan,
            @RequestParam(required = false) String maCoSo
    ) {
        return ResponseEntity.ok(ownerService.markMessagesRead(maChuSan, maCoSo));
    }

    /**
     * Xử lý ngoại lệ nghiệp vụ Chủ sân, trả JSON { "message": "..." }.
     */
    @ExceptionHandler(OwnerException.class)
    public ResponseEntity<Map<String, String>> handleOwnerException(OwnerException ex) {
        return ResponseEntity.status(ex.getStatus()).body(Map.of("message", ex.getMessage()));
    }

    /**
     * Xử lý dữ liệu JSON gửi lên không hợp lệ.
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> handleInvalidBody() {
        return ResponseEntity.badRequest().body(Map.of("message", "Dữ liệu gửi lên không hợp lệ."));
    }
}
