package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Yêu cầu cập nhật thông tin hoặc trạng thái sân thể thao.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateCourtRequest {
    private String maChuSan;
    private String maCoSo;
    private String name;
    private String type;
    private String description;
    private String status;
    private BigDecimal price;
}
