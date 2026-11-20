package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Bảng KhuyenMai - Chương trình khuyến mãi (theo cơ sở hoặc toàn hệ thống)
 * LoaiGiamGia: Tiền mặt | Phần trăm
 * TrangThai: Đang áp dụng | Hết lượt | Hết hạn | Tạm dừng
 */
@Entity
@Table(name = "KhuyenMai")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KhuyenMai {

    @Id
    @Column(name = "MaKhuyenMai", length = 20, nullable = false)
    private String maKhuyenMai;

    /** Null = áp dụng toàn hệ thống */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaCoSo")
    private CoSoSan coSoSan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan_Tao", nullable = false)
    private TaiKhoan taiKhoanTao;

    @Column(name = "MaCode", length = 50, nullable = false, unique = true)
    private String maCode;

    @Column(name = "TenChuongTrinh", length = 100, nullable = false)
    private String tenChuongTrinh;

    @Column(name = "PhamViApDung", length = 50, nullable = false)
    @ColumnDefault("N'Theo cơ sở'")
    private String phamViApDung;    // Theo cơ sở | Toàn hệ thống

    @Column(name = "LoaiGiamGia", length = 50, nullable = false)
    @ColumnDefault("N'Tiền mặt'")
    private String loaiGiamGia;     // Tiền mặt | Phần trăm

    @Column(name = "GiaTriGiam", nullable = false, precision = 18, scale = 2)
    private BigDecimal giaTriGiam;  // > 0

    @Column(name = "GiamToiDa", precision = 18, scale = 2)
    private BigDecimal giamToiDa;

    @Column(name = "DonToiThieu", nullable = false, precision = 18, scale = 2)
    @ColumnDefault("0")
    private BigDecimal donToiThieu;

    @Column(name = "NgayBatDau", nullable = false)
    private LocalDate ngayBatDau;

    @Column(name = "NgayKetThuc", nullable = false)
    private LocalDate ngayKetThuc;  // >= NgayBatDau

    @Column(name = "SoLuotToiDa", nullable = false)
    @ColumnDefault("100")
    private Integer soLuotToiDa;

    @Column(name = "SoLuotDaDung", nullable = false)
    @ColumnDefault("0")
    private Integer soLuotDaDung;   // <= SoLuotToiDa

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang áp dụng'")
    private String trangThai;       // Đang áp dụng | Hết lượt | Hết hạn | Tạm dừng

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "khuyenMai", fetch = FetchType.LAZY)
    private List<DonDatSan> donDatSans;
}
