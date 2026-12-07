package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

/**
 * Yêu cầu tạo gói thẻ thành viên mới cho cơ sở.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePackageRequest {
    private String maChuSan;
    private String maCoSo;
    private String name;
    private String tier;
    private String kind;
    private Integer sessions;
    private Integer discount;
    private BigDecimal price;
    private Integer validityDays;
    private List<String> benefits;
}
