package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.util.List;

/**
 * Bảng TinhThanh - Tỉnh / Thành phố
 * LoaiDonVi: Tỉnh | Thành phố trực thuộc TW
 */
@Entity
@Table(name = "TinhThanh")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TinhThanh {

    @Id
    @Column(name = "MaTinhThanh", length = 20, nullable = false)
    private String maTinhThanh;

    @Column(name = "TenTinhThanh", length = 100, nullable = false, unique = true)
    private String tenTinhThanh;

    @Column(name = "LoaiDonVi", length = 50, nullable = false)
    @ColumnDefault("N'Tỉnh'")
    private String loaiDonVi;   // Tỉnh | Thành phố trực thuộc TW

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "tinhThanh", fetch = FetchType.LAZY)
    private List<PhuongXa> danhSachPhuongXa;
}
