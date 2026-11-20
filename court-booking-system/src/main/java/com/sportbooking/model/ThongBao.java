package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

/**
 * Bảng ThongBao - Thông báo hệ thống gửi đến tài khoản
 */
@Entity
@Table(name = "ThongBao")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ThongBao {

    @Id
    @Column(name = "MaThongBao", length = 20, nullable = false)
    private String maThongBao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan", nullable = false)
    private TaiKhoan taiKhoan;

    @Column(name = "TieuDe", length = 150, nullable = false)
    private String tieuDe;

    @Column(name = "NoiDung", length = 255, nullable = false)
    private String noiDung;

    @Column(name = "ThoiGian", nullable = false)
    private LocalDateTime thoiGian;

    @Column(name = "DaDoc", nullable = false)
    @ColumnDefault("0")
    private Boolean daDoc;
}
