package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

/**
 * Bảng TinNhan - Chat nội bộ giữa các tài khoản (khách ↔ nhân viên ↔ chủ sân ↔ admin)
 */
@Entity
@Table(name = "TinNhan")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TinNhan {

    @Id
    @Column(name = "MaTinNhan", length = 20, nullable = false)
    private String maTinNhan;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan_Gui", nullable = false)
    private TaiKhoan nguoiGui;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan_Nhan", nullable = false)
    private TaiKhoan nguoiNhan;

    @Column(name = "NoiDung", nullable = false, columnDefinition = "NVARCHAR(MAX)")
    private String noiDung;

    @Column(name = "TepDinhKem", length = 255)
    private String tepDinhKem;

    @Column(name = "ThoiGianGui", nullable = false)
    private LocalDateTime thoiGianGui;

    @Column(name = "TrangThaiDoc", nullable = false)
    @ColumnDefault("0")
    private Boolean trangThaiDoc;
}
