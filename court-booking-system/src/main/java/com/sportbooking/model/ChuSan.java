package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.util.List;

/**
 * Bảng ChuSan - Hồ sơ chủ đầu tư / chủ sân thể thao
 * Trạng thái: Đang hoạt động | Tạm ngưng | Đã khóa
 */
@Entity
@Table(name = "ChuSan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ChuSan {

    @Id
    @Column(name = "MaChuSan", length = 20, nullable = false)
    private String maChuSan;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan", nullable = false, unique = true)
    private TaiKhoan taiKhoan;

    @Column(name = "HoTen", length = 100, nullable = false)
    private String hoTen;

    @Column(name = "SoDienThoai", length = 15, nullable = false)
    private String soDienThoai;

    @Column(name = "Email", length = 100, nullable = false, unique = true)
    private String email;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang hoạt động'")
    private String trangThai;   // Đang hoạt động | Tạm ngưng | Đã khóa

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "chuSan", fetch = FetchType.LAZY)
    private List<CoSoSan> danhSachCoSo;
}
