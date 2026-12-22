package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Dữ liệu Admin gửi lên khi xử lý một báo cáo vi phạm.
 * hanhDong nhận 1 trong 3 giá trị:
 * - "BAN_7_DAYS" (Cấm đăng bài 7 ngày)
 * - "DELETE_AND_WARN" (Xóa bài & Cảnh cáo)
 * - "IGNORE" (Bỏ qua báo cáo, giữ bài)
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminHandleReportRequestDTO {
    private String maAdminXuLy;
    private String hanhDong;
}