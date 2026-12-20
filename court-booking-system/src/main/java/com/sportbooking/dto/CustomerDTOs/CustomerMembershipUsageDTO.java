package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerMembershipUsageDTO {
    private String maDatSan;
    private String maThe;
    private String tenGoi;
    private String tenCoSo;
    private String tenSan;
    private LocalDate ngayDat;
    private String gioBatDau;
    private String gioKetThuc;
    private BigDecimal tienGiamGia;
    private BigDecimal tongThanhToan;
    private String trangThaiDon;
}
