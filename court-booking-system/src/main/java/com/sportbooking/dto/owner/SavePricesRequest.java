package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * Yêu cầu lưu bảng giá theo khung giờ (đơn vị nghìn đồng) cho ngày thường và cuối tuần.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SavePricesRequest {
    private String maChuSan;
    private String maCoSo;
    private Map<String, List<BigDecimal>> weekday;
    private Map<String, List<BigDecimal>> weekend;
}
