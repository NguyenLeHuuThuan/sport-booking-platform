package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * Yêu cầu tạo mới chương trình khuyến mãi (Voucher) cho cơ sở.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateVoucherRequest {
    private String maChuSan;
    private String maCoSo;
    private String code;
    private String title;
    private String type;
    private BigDecimal value;
    private BigDecimal maxDiscount;
    private BigDecimal minOrder;
    private Integer limit;
    private Long startAt;
    private Long endAt;
}
