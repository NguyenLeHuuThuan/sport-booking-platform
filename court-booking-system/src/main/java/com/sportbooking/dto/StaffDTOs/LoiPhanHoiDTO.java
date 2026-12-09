package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.time.LocalDateTime;

/**
 * Nội dung trả về khi API nhân viên gặp lỗi, để frontend hiển thị thông báo cho người dùng.
 * Ví dụ: { "trangThai": 409, "loi": "Conflict", "thongBao": "Sân đã có người đặt...", "thoiGian": "..." }
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoiPhanHoiDTO {
    private Integer trangThai;      // Mã HTTP
    private String loi;             // Tên lỗi HTTP
    private String thongBao;        // Nội dung lỗi tiếng Việt
    private LocalDateTime thoiGian; // Thời điểm xảy ra lỗi
}
