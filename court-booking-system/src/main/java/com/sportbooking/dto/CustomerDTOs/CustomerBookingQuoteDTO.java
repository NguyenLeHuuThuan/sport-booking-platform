package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerBookingQuoteDTO {
    private BigDecimal tongTienGoc;
    private BigDecimal tienGiamGia;
    private BigDecimal tongThanhToan;
    private Integer soPhut;
    private String tenTheThanhVien;
    private Integer phanTramGiam;
}
