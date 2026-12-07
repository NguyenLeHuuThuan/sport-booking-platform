package com.sportbooking.dto.StaffDTOs;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

/**
 * Dữ liệu khi nhân viên chuyển sân sang bảo trì hoặc mở lại. Ví dụ JSON: { "trangThai": "Bảo trì" }
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CapNhatTrangThaiSanRequest {

    @NotBlank(message = "Vui lòng chọn trạng thái sân")
    private String trangThai; // Chỉ nhận "Trống" hoặc "Bảo trì"
}
