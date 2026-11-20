package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;

import java.util.List;

/**
 * Bảng VaiTro - Phân quyền hệ thống (ADMIN, CHUSAN, NHANVIEN, KHACHHANG)
 */
@Entity
@Table(name = "VaiTro")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VaiTro {

    @Id
    @Column(name = "MaVaiTro", length = 20, nullable = false)
    private String maVaiTro;

    @Column(name = "TenVaiTro", length = 50, nullable = false, unique = true)
    private String tenVaiTro;

    @Column(name = "MoTa", length = 255)
    private String moTa;

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "vaiTro", fetch = FetchType.LAZY)
    private List<TaiKhoan> danhSachTaiKhoan;
}
