package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.util.List;

/**
 * Bảng SanTheThao - Sân thể thao cụ thể thuộc một cơ sở
 * TrangThai: Trống | Đang sử dụng | Bảo trì
 */
@Entity
@Table(name = "SanTheThao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SanTheThao {

    @Id
    @Column(name = "MaSan", length = 20, nullable = false)
    private String maSan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaCoSo", nullable = false)
    private CoSoSan coSoSan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaLoaiSan", nullable = false)
    private LoaiSan loaiSan;

    @Column(name = "TenSan", length = 100, nullable = false)
    private String tenSan;

    @Column(name = "GiaThueThamKhao", nullable = false, precision = 18, scale = 2)
    private BigDecimal giaThueThamKhao;   // >= 0

    @Column(name = "MoTa", length = 255)
    private String moTa;

    @Column(name = "HinhAnh", length = 255)
    private String hinhAnh;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Trống'")
    private String trangThai;   // Trống | Đang sử dụng | Bảo trì

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "sanTheThao", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<BangGiaKhungGio> bangGiaKhungGios;

    @OneToMany(mappedBy = "sanTheThao", fetch = FetchType.LAZY)
    private List<DonDatSan> donDatSans;

    @OneToMany(mappedBy = "sanTheThao", fetch = FetchType.LAZY)
    private List<DanhGia> danhGias;
}
