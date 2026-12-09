package com.sportbooking.dto.StaffDTOs;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * Dữ liệu khi nhân viên hủy một đơn. Ví dụ JSON: { "lyDo": "Khách báo bận đột xuất" }
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HuyDonRequest {

    @NotBlank(message = "Vui lòng nhập lý do hủy")
    @Size(max = 255, message = "Lý do hủy tối đa 255 ký tự")
    private String lyDo; // Lý do hủy đơn
}
