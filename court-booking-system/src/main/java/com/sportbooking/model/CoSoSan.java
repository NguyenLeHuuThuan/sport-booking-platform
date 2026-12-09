package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalTime;
import java.util.List;

/**
 * Bảng CoSoSan - Cơ sở / địa điểm sân thể thao
 * TrangThaiDuyet: Chờ duyệt | Đã duyệt | Từ chối | Tạm ngưng
 */
@Entity
@Table(name = "CoSoSan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoSoSan {

    @Id
    @Column(name = "MaCoSo", length = 20, nullable = false)
    private String maCoSo;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaChuSan", nullable = false)
    private ChuSan chuSan;

    /** Admin duyệt hồ sơ cơ sở (FK → TaiKhoan) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaAdmin_Duyet")
    private TaiKhoan adminDuyet;

    /** Phường/Xã (FK → PhuongXa) — địa chỉ chuẩn hóa */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaPhuongXa", nullable = false)
    private PhuongXa phuongXa;

    @Column(name = "TenCoSo", length = 150, nullable = false)
    private String tenCoSo;

    @Column(name = "DiaChiChiTiet", length = 255, nullable = false)
    private String diaChiChiTiet;

    @Column(name = "SoDienThoai", length = 15, nullable = false)
    private String soDienThoai;

    @Column(name = "GiayPhepKinhDoanh", length = 255)
    private String giayPhepKinhDoanh;

    @Column(name = "GioMoCua", nullable = false)
    @ColumnDefault("'05:00:00'")
    private LocalTime gioMoCua;

    @Column(name = "GioDongCua", nullable = false)
    @ColumnDefault("'23:00:00'")
    private LocalTime gioDongCua;

    @Column(name = "HinhAnh", length = 255)
    private String hinhAnh;

    @Column(name = "TrangThaiDuyet", length = 50, nullable = false)
    @ColumnDefault("N'Chờ duyệt'")
    private String trangThaiDuyet;   // Chờ duyệt | Đã duyệt | Từ chối | Tạm ngưng

    @Column(name = "LyDoTuChoi", length = 255)
    private String lyDoTuChoi;

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "coSoSan", fetch = FetchType.LAZY)
    private List<NhanVien> danhSachNhanVien;

    @OneToMany(mappedBy = "coSoSan", fetch = FetchType.LAZY)
    private List<SanTheThao> danhSachSan;

    @OneToMany(mappedBy = "coSoSan", fetch = FetchType.LAZY)
    private List<GoiTheThanhVien> danhSachGoiThe;

    @OneToMany(mappedBy = "coSoSan", fetch = FetchType.LAZY)
    private List<KhuyenMai> danhSachKhuyenMai;
}
