package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

/**
 * Bảng LoaiSan - Danh mục loại sân (Cầu lông, Pickleball, Bóng đá 5, Bóng đá 7, Tennis…)
 */
@Entity
@Table(name = "LoaiSan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoaiSan {

    @Id
    @Column(name = "MaLoaiSan", length = 20, nullable = false)
    private String maLoaiSan;

    @Column(name = "TenLoai", length = 100, nullable = false)
    private String tenLoai;

    @Column(name = "MonTheThao", length = 50, nullable = false)
    private String monTheThao;

    @Column(name = "MoTa", length = 255)
    private String moTa;

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "loaiSan", fetch = FetchType.LAZY)
    private List<SanTheThao> danhSachSan;
}
