package com.sportbooking.service;

import com.sportbooking.dto.owner.*;

import java.util.List;
import java.util.Map;

/**
 * Giao diện dịch vụ nghiệp vụ cho phân hệ Chủ sân.
 */
public interface OwnerService {

    /**
     * Tổng hợp toàn bộ dữ liệu điều hành của cơ sở thuộc Chủ sân.
     */
    Map<String, Object> getOverview(String maChuSan, String maCoSo);

    /**
     * Đăng ký sân thể thao mới trong cơ sở.
     */
    Map<String, Object> createCourt(CreateCourtRequest request);

    /**
     * Cập nhật thông tin hoặc tạm ngưng / mở lại sân thể thao.
     */
    Map<String, Object> updateCourt(String id, UpdateCourtRequest request);

    /**
     * Lưu bảng giá theo 5 khung giờ cho ngày thường và cuối tuần vào BangGiaKhungGio.
     */
    Map<String, Object> savePrices(SavePricesRequest request);

    /**
     * Cập nhật giờ mở cửa / đóng cửa của cơ sở sân.
     */
    Map<String, Object> saveOpening(SaveOpeningRequest request);

    /**
     * Tạo mới voucher khuyến mãi cho cơ sở.
     */
    Map<String, Object> createVoucher(CreateVoucherRequest request);

    /**
     * Tạm dừng hoặc kích hoạt lại voucher khuyến mãi.
     */
    Map<String, Object> toggleVoucher(String code);

    /**
     * Xóa hoặc tạm dừng voucher nếu đã phát sinh đơn đặt.
     */
    Map<String, Object> deleteVoucher(String code);

    /**
     * Tạo gói thẻ thành viên mới cho cơ sở.
     */
    Map<String, Object> createPackage(CreatePackageRequest request);

    /**
     * Bật / tắt trạng thái mở bán gói thẻ thành viên.
     */
    Map<String, Object> togglePackage(String id);

    /**
     * Gia hạn thời hạn thẻ thành viên cho hội viên.
     */
    Map<String, Object> renewMember(String id);

    /**
     * Phản hồi công khai đánh giá của khách hàng.
     */
    Map<String, Object> replyReview(String id, ReplyReviewRequest request);

    /**
     * Báo cáo vi phạm và tạm ẩn đánh giá khách hàng.
     */
    Map<String, Object> reportReview(String id);

    /**
     * Tạo bài đăng cộng đồng từ Chủ sân.
     */
    Map<String, Object> createPost(CreatePostRequest request);

    /**
     * Gỡ bài đăng cộng đồng của Chủ sân.
     */
    Map<String, Object> removePost(String id);

    /**
     * Cập nhật thông tin cơ sở sân thể thao.
     */
    Map<String, Object> updateFacility(UpdateFacilityRequest request);

    /**
     * Tạo tài khoản nhân viên mới cho cơ sở.
     */
    Map<String, Object> createStaff(CreateStaffRequest request);

    /**
     * Khóa hoặc mở lại tài khoản nhân viên thuộc cơ sở.
     */
    Map<String, Object> toggleStaffActive(String code);

    /**
     * Đánh dấu một thông báo đã đọc.
     */
    Map<String, Object> markNotificationRead(String id);

    /**
     * Đánh dấu tất cả thông báo của Chủ sân là đã đọc.
     */
    Map<String, Object> markAllNotificationsRead(String maChuSan, String maCoSo);

    /**
     * Lấy lịch sử tin nhắn giữa Chủ sân và Quản trị viên.
     */
    List<Map<String, Object>> getMessages(String maChuSan, String maCoSo);

    /**
     * Gửi tin nhắn từ Chủ sân tới Quản trị viên.
     */
    Map<String, Object> sendMessage(SendOwnerMessageRequest request);

    /**
     * Đánh dấu các tin nhắn từ Quản trị viên gửi tới Chủ sân là đã đọc.
     */
    Map<String, Object> markMessagesRead(String maChuSan, String maCoSo);
}
