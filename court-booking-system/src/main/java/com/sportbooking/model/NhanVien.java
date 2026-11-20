package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.util.List;

/**
 * Bảng NhanVien - Nhân viên lễ tân / điều phối tại một cơ sở sân
 */
@Entity
@Table(name = "NhanVien")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NhanVien {

    @Id
    @Column(name = "MaNhanVien", length = 20, nullable = false)
    private String maNhanVien;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan", nullable = false, unique = true)
    private TaiKhoan taiKhoan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaCoSo", nullable = false)
    private CoSoSan coSoSan;

    @Column(name = "HoTen", length = 100, nullable = false)
    private String hoTen;

    @Column(name = "SoDienThoai", length = 15, nullable = false)
    private String soDienThoai;

    @Column(name = "Email", length = 100, nullable = false)
    private String email;

    @Column(name = "CaTruc", length = 50, nullable = false)
    private String caTruc;

    @Column(name = "PhanQuyen", length = 100, nullable = false)
    @ColumnDefault("N'Lễ tân điều phối'")
    private String phanQuyen;

    // ===================== QUAN HỆ =====================
    /** Các đơn đặt sân do nhân viên này tạo tại quầy */
    @OneToMany(mappedBy = "nhanVienTao", fetch = FetchType.LAZY)
    private List<DonDatSan> donDatSanDaTao;
}
