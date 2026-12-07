package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Một đoạn thời gian trong đơn có cùng đơn giá (dùng để giải thích cách tính tiền sân).
 * Ví dụ đặt 16:00 - 18:00 có thể gồm 16:00 - 17:00 giá thường và 17:00 - 18:00 giờ vàng.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DoanGiaDTO {
    private LocalTime tuGio;        // Giờ bắt đầu đoạn
    private LocalTime denGio;       // Giờ kết thúc đoạn
    private Integer soPhut;         // Độ dài đoạn (phút)
    private String loaiGia;         // Loại khung giờ hoặc "Giá tham khảo"
    private BigDecimal donGiaMotGio;// Đơn giá 1 giờ của đoạn
    private BigDecimal thanhTien;   // Tiền của đoạn (làm tròn đến đồng)
}
