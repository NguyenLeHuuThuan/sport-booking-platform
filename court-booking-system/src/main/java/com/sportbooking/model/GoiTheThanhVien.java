package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.math.BigDecimal;
import java.util.List;

/**
 * Bảng GoiTheThanhVien - Gói thẻ hội viên do cơ sở phát hành
 * HangThe: Silver | Gold | Diamond (tự do)
 * TrangThai: Đang mở bán | Ngừng phát hành
 */
@Entity
@Table(name = "GoiTheThanhVien")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GoiTheThanhVien {

    @Id
    @Column(name = "MaGoiThe", length = 20, nullable = false)
    private String maGoiThe;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaCoSo", nullable = false)
    private CoSoSan coSoSan;

    @Column(name = "TenGoi", length = 100, nullable = false)
    private String tenGoi;

    @Column(name = "HangThe", length = 50, nullable = false)
    private String hangThe;

    @Column(name = "GiaGoi", nullable = false, precision = 18, scale = 2)
    private BigDecimal giaGoi;      // >= 0

    @Column(name = "ThoiHanNgay", nullable = false)
    private Integer thoiHanNgay;    // > 0

    @Column(name = "PhanTramGiam", nullable = false)
    @ColumnDefault("10")
    private Integer phanTramGiam;   // 1 – 50

    @Column(name = "MoTaDacQuyen", columnDefinition = "NVARCHAR(MAX)")
    private String moTaDacQuyen;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang mở bán'")
    private String trangThai;       // Đang mở bán | Ngừng phát hành

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "goiThe", fetch = FetchType.LAZY)
    private List<TheThanhVien> danhSachThe;
}
