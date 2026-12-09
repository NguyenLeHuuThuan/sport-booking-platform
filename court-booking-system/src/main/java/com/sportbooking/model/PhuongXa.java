package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

/**
 * Bảng PhuongXa - Phường / Xã thuộc Tỉnh / Thành phố
 */
@Entity
@Table(name = "PhuongXa")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PhuongXa {

    @Id
    @Column(name = "MaPhuongXa", length = 20, nullable = false)
    private String maPhuongXa;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTinhThanh", nullable = false)
    private TinhThanh tinhThanh;

    @Column(name = "TenPhuongXa", length = 100, nullable = false)
    private String tenPhuongXa;

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "phuongXa", fetch = FetchType.LAZY)
    private List<CoSoSan> danhSachCoSo;
}
