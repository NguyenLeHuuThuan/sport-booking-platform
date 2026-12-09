package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Bảng HoaDon - Hóa đơn thanh toán (1-1 với DonDatSan)
 * TrangThaiTT: Chờ thanh toán | Đã thanh toán | Đã hoàn tiền
 */
@Entity
@Table(name = "HoaDon")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HoaDon {

    @Id
    @Column(name = "MaHoaDon", length = 20, nullable = false)
    private String maHoaDon;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDatSan", nullable = false, unique = true)
    private DonDatSan donDatSan;

    @Column(name = "TongTien", nullable = false, precision = 18, scale = 2)
    private BigDecimal tongTien;    // >= 0

    @Column(name = "PhuongThucTT", length = 50, nullable = false)
    private String phuongThucTT;    // Chuyển khoản VietQR | Ví điện tử MoMo | Tiền mặt tại quầy…

    @Column(name = "MaGiaoDich", length = 100)
    private String maGiaoDich;

    @Column(name = "NgayThanhToan")
    private LocalDateTime ngayThanhToan;

    @Column(name = "TrangThaiTT", length = 50, nullable = false)
    @ColumnDefault("N'Chờ thanh toán'")
    private String trangThaiTT;     // Chờ thanh toán | Đã thanh toán | Đã hoàn tiền
}
