package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Bảng TaiKhoan - Tài khoản đăng nhập hệ thống
 * Trạng thái: Đang mở | Đã khóa | Chờ kích hoạt
 */
@Entity
@Table(name = "TaiKhoan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaiKhoan {

    @Id
    @Column(name = "MaTaiKhoan", length = 20, nullable = false)
    private String maTaiKhoan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaVaiTro", nullable = false)
    private VaiTro vaiTro;

    @Column(name = "TenDangNhap", length = 50, nullable = false, unique = true)
    private String tenDangNhap;

    @Column(name = "MatKhau", length = 255, nullable = false)
    private String matKhau;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang mở'")
    private String trangThai;   // Đang mở | Đã khóa | Chờ kích hoạt

    @Column(name = "OTP", length = 10)
    private String otp;

    @Column(name = "NgayThamGia", nullable = false)
    private LocalDateTime ngayThamGia;

    // ===================== QUAN HỆ =====================
    @OneToOne(mappedBy = "taiKhoan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private KhachHang khachHang;

    @OneToOne(mappedBy = "taiKhoan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private ChuSan chuSan;

    @OneToOne(mappedBy = "taiKhoan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private NhanVien nhanVien;

    @OneToMany(mappedBy = "taiKhoan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<ThongBao> danhSachThongBao;

    @OneToMany(mappedBy = "nguoiGui", fetch = FetchType.LAZY)
    private List<TinNhan> tinNhanDaGui;

    @OneToMany(mappedBy = "nguoiNhan", fetch = FetchType.LAZY)
    private List<TinNhan> tinNhanDaNhan;

    @OneToMany(mappedBy = "taiKhoanDang", fetch = FetchType.LAZY)
    private List<BaiDangCongDong> baiDang;

    @OneToMany(mappedBy = "taiKhoanTao", fetch = FetchType.LAZY)
    private List<KhuyenMai> khuyenMaiDaTao;

    // Admin duyệt CoSoSan
    @OneToMany(mappedBy = "adminDuyet", fetch = FetchType.LAZY)
    private List<CoSoSan> coSoDaDuyet;

    // Admin / User báo cáo vi phạm
    @OneToMany(mappedBy = "taiKhoanBaoCao", fetch = FetchType.LAZY)
    private List<BaoCaoViPham> baoCaoDaGui;

    @OneToMany(mappedBy = "adminXuLy", fetch = FetchType.LAZY)
    private List<BaoCaoViPham> baoCaoDaXuLy;
}
