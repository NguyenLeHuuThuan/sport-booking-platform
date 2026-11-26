package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDate;
import java.util.List;

/**
 * Bảng TheThanhVien - Thẻ hội viên của khách hàng tại một cơ sở
 * TrangThai: Đang hoạt động | Hết hạn | Đã khóa
 */
@Entity
@Table(name = "TheThanhVien")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TheThanhVien {

    @Id
    @Column(name = "MaThe", length = 20, nullable = false)
    private String maThe;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKhachHang", nullable = false)
    private KhachHang khachHang;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaGoiThe", nullable = false)
    private GoiTheThanhVien goiThe;

    @Column(name = "NgayKichHoat", nullable = false)
    private LocalDate ngayKichHoat;

    @Column(name = "NgayHetHan", nullable = false)
    private LocalDate ngayHetHan;   // > NgayKichHoat

    @Column(name = "DiemTichLuy", nullable = false)
    @ColumnDefault("0")
    private Integer diemTichLuy;    // >= 0

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang hoạt động'")
    private String trangThai;       // Đang hoạt động | Hết hạn | Đã khóa

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "theThanhVien", fetch = FetchType.LAZY)
    private List<DonDatSan> donDatSans;
}
