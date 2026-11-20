package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Bảng DonDatSan - Đơn đặt sân thể thao (trung tâm nghiệp vụ hệ thống)
 * TrangThaiDon: Chờ thanh toán | Chờ thanh toán tại quầy | Đã thanh toán
 *               | Đang sử dụng | Đã hoàn thành | Đã hủy
 */
@Entity
@Table(name = "DonDatSan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonDatSan {

    @Id
    @Column(name = "MaDatSan", length = 20, nullable = false)
    private String maDatSan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKhachHang", nullable = false)
    private KhachHang khachHang;

    /** Null = khách tự đặt online */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaNhanVien_Tao")
    private NhanVien nhanVienTao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaSan", nullable = false)
    private SanTheThao sanTheThao;

    /** Null = không áp dụng khuyến mãi */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKhuyenMai")
    private KhuyenMai khuyenMai;

    /** Null = khách không dùng thẻ thành viên */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaThe")
    private TheThanhVien theThanhVien;

    @Column(name = "NgayDat", nullable = false)
    private LocalDate ngayDat;

    @Column(name = "GioBatDau", nullable = false)
    private LocalTime gioBatDau;

    @Column(name = "GioKetThuc", nullable = false)
    private LocalTime gioKetThuc;   // > GioBatDau

    @Column(name = "ThoiGianHetHanGiuCho")
    private LocalDateTime thoiGianHetHanGiuCho;

    @Column(name = "MaQRCheckIn", length = 100)
    private String maQRCheckIn;

    @Column(name = "GioCheckIn")
    private LocalDateTime gioCheckIn;

    @Column(name = "GioCheckOut")
    private LocalDateTime gioCheckOut;

    @Column(name = "TongTienGoc", nullable = false, precision = 18, scale = 2)
    private BigDecimal tongTienGoc;

    @Column(name = "TienGiamGia", nullable = false, precision = 18, scale = 2)
    @ColumnDefault("0")
    private BigDecimal tienGiamGia;

    @Column(name = "TongThanhToan", nullable = false, precision = 18, scale = 2)
    private BigDecimal tongThanhToan;

    @Column(name = "GhiChu", length = 255)
    private String ghiChu;

    @Column(name = "TrangThaiDon", length = 50, nullable = false)
    @ColumnDefault("N'Chờ thanh toán'")
    private String trangThaiDon;
    // Chờ thanh toán | Chờ thanh toán tại quầy | Đã thanh toán
    // | Đang sử dụng | Đã hoàn thành | Đã hủy

    @Column(name = "LyDoHuy", length = 255)
    private String lyDoHuy;

    // ===================== QUAN HỆ =====================
    @OneToOne(mappedBy = "donDatSan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private HoaDon hoaDon;

    @OneToOne(mappedBy = "donDatSan", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private DanhGia danhGia;

    @OneToOne(mappedBy = "donDatSan", fetch = FetchType.LAZY)
    private BaiDangCongDong baiDangCongDong;
}
