package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.LocalTime;

/**
 * Bảng BangGiaKhungGio - Bảng giá chi tiết theo khung giờ của từng sân
 * LoaiKhungGio: Ngày thường | Giờ vàng | Cuối tuần | Ngày lễ
 */
@Entity
@Table(name = "BangGiaKhungGio")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BangGiaKhungGio {

    @Id
    @Column(name = "MaKhungGio", length = 20, nullable = false)
    private String maKhungGio;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaSan", nullable = false)
    private SanTheThao sanTheThao;

    @Column(name = "GioBatDau", nullable = false)
    private LocalTime gioBatDau;

    @Column(name = "GioKetThuc", nullable = false)
    private LocalTime gioKetThuc;   // > GioBatDau

    @Column(name = "LoaiKhungGio", length = 50, nullable = false)
    @ColumnDefault("N'Ngày thường'")
    private String loaiKhungGio;    // Ngày thường | Giờ vàng | Cuối tuần | Ngày lễ

    @Column(name = "DonGia", nullable = false, precision = 18, scale = 2)
    private BigDecimal donGia;      // >= 0
}
