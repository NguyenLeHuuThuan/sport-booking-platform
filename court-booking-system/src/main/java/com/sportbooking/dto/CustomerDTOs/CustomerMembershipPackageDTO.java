package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerMembershipPackageDTO {
    private String maGoiThe;
    private String maCoSo;
    private String tenCoSo;
    private String diaChiCoSo;
    private String tenGoi;
    private String hangThe;
    private BigDecimal giaGoi;
    private Integer thoiHanNgay;
    private Integer phanTramGiam;
    private String moTaDacQuyen;
    private String trangThai;
    private Boolean daSoHuu;
}
