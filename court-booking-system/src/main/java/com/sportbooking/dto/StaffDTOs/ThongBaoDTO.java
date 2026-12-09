package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.time.LocalDateTime;

/**
 * Một thông báo gửi đến tài khoản nhân viên.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ThongBaoDTO {
    private String maThongBao;      // Mã thông báo
    private String tieuDe;          // Tiêu đề
    private String noiDung;         // Nội dung
    private LocalDateTime thoiGian; // Thời điểm gửi
    private Boolean daDoc;          // Đã đọc chưa
}
