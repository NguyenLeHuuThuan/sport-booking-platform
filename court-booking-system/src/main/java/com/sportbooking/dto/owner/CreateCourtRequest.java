package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Yêu cầu tạo sân thể thao mới thuộc cơ sở của Chủ sân.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateCourtRequest {
    private String maChuSan;
    private String maCoSo;
    private String name;
    private String type;
    private String description;
    private BigDecimal price;
}
