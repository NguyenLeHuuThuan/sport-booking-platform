package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.util.List;

/**
 * Bảng KhachHang - Thông tin hồ sơ khách hàng (người chơi đặt sân)
 */
@Entity
@Table(name = "KhachHang")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KhachHang {

    @Id
    @Column(name = "MaKhachHang", length = 20, nullable = false)
    private String maKhachHang;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan", nullable = false, unique = true)
    private TaiKhoan taiKhoan;

    @Column(name = "HoTen", length = 100, nullable = false)
    private String hoTen;

    @Column(name = "BietDanh", length = 50)
    private String bietDanh;

    @Column(name = "SoDienThoai", length = 15, nullable = false, unique = true)
    private String soDienThoai;

    @Column(name = "Email", length = 100, nullable = false, unique = true)
    private String email;

    @Column(name = "MonTheThaoYeuThich", length = 100)
    private String monTheThaoYeuThich;

    @Column(name = "TrinhDoKyThuat", length = 100)
    private String trinhDoKyThuat;

    @Column(name = "DiemUyTin", nullable = false, precision = 3, scale = 1)
    @ColumnDefault("99.9")
    private BigDecimal diemUyTin;   // 0.0 – 99.9

    @Column(name = "AnhDaiDien", length = 255)
    private String anhDaiDien;

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "khachHang", fetch = FetchType.LAZY)
    private List<TheThanhVien> danhSachThe;

    @OneToMany(mappedBy = "khachHang", fetch = FetchType.LAZY)
    private List<DonDatSan> danhSachDonDat;

    @OneToMany(mappedBy = "khachHang", fetch = FetchType.LAZY)
    private List<DanhGia> danhSachDanhGia;

    @OneToMany(mappedBy = "khachHang", fetch = FetchType.LAZY)
    private List<YeuCauGhepTran> danhSachYeuCau;


}
