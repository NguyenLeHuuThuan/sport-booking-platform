package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminCommunityPostDTO;
import com.sportbooking.dto.admin.AdminHandleReportRequestDTO;
import com.sportbooking.dto.admin.AdminViolationReportDTO;

import java.util.List;

/**
 * Service xử lý nghiệp vụ Quản lý cộng đồng dành cho Admin.
 */
public interface AdminCommunityService {

    /**
     * Lấy danh sách báo cáo vi phạm đang chờ xử lý, có thể lọc theo lý do.
     */
    List<AdminViolationReportDTO> getPendingReports(String lyDo);

    /**
     * Admin xử lý một báo cáo vi phạm (Cấm đăng bài / Xóa bài & cảnh cáo / Bỏ qua).
     */
    void handleViolationReport(String maBaoCao, AdminHandleReportRequestDTO request);

    /**
     * Lấy danh sách tất cả bài đăng cộng đồng (có thể lọc theo trạng thái và từ khóa).
     */
    List<AdminCommunityPostDTO> getAllPosts(String trangThai, String keyword);

    /**
     * Cập nhật trạng thái bài đăng (ví dụ: khóa bài "Bị khóa" hoặc mở lại "Đang tìm đối").
     */
    void updatePostStatus(String maBaiDang, String trangThaiMoi);

    /**
     * Đếm nhanh số lượng báo cáo chờ xử lý và tổng số bài đăng để hiển thị badge trên tab.
     */
    long countPendingReports();
    long countTotalPosts();
}