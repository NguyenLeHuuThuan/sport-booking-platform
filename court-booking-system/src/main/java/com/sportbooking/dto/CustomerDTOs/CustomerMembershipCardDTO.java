package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerMembershipCardDTO {
    private String maThe;
    private String maGoiThe;
    private String tenGoi;
    private String hangThe;
    private String maCoSo;
    private String tenCoSo;
    private String diaChiCoSo;
    private Integer phanTramGiam;
    private BigDecimal giaGoi;
    private Integer thoiHanNgay;
    private String moTaDacQuyen;
    private LocalDate ngayKichHoat;
    private LocalDate ngayHetHan;
    private Long soNgayConLai;
    private Integer diemTichLuy;
    private String trangThai;
    private Integer soLanSuDung;
    private BigDecimal tongTienTietKiem;
}
