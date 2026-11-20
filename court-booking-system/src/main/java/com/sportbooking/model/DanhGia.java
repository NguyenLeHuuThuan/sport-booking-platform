package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

/**
 * Bảng DanhGia - Đánh giá / nhận xét sau khi sử dụng sân (1-1 với DonDatSan)
 * SoSao: 1 – 5
 * TrangThai: Hiển thị | Đã ẩn
 */
@Entity
@Table(name = "DanhGia")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DanhGia {

    @Id
    @Column(name = "MaDanhGia", length = 20, nullable = false)
    private String maDanhGia;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDatSan", nullable = false, unique = true)
    private DonDatSan donDatSan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKhachHang", nullable = false)
    private KhachHang khachHang;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaSan", nullable = false)
    private SanTheThao sanTheThao;

    @Column(name = "SoSao", nullable = false)
    private Integer soSao;          // 1 – 5

    @Column(name = "NoiDung", length = 255)
    private String noiDung;

    @Column(name = "HinhAnh", length = 255)
    private String hinhAnh;

    @Column(name = "NgayDanhGia", nullable = false)
    private LocalDateTime ngayDanhGia;

    @Column(name = "PhanHoiChuSan", length = 255)
    private String phanHoiChuSan;

    @Column(name = "NgayPhanHoi")
    private LocalDateTime ngayPhanHoi;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Hiển thị'")
    private String trangThai;       // Hiển thị | Đã ẩn
}
