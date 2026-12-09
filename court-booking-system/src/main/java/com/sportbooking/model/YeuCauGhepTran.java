package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;

/**
 * Bảng YeuCauGhepTran - Yêu cầu tham gia bài đăng ghép trận của cộng đồng
 * TrangThai: Chờ duyệt | Đã chấp nhận | Từ chối | Đã hủy
 */
@Entity
@Table(name = "YeuCauGhepTran")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class YeuCauGhepTran {

    @Id
    @Column(name = "MaYeuCau", length = 20, nullable = false)
    private String maYeuCau;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaBaiDang", nullable = false)
    private BaiDangCongDong baiDang;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaKhachHang", nullable = false)
    private KhachHang khachHang;

    @Column(name = "LoiNhan", length = 255)
    private String loiNhan;

    @Column(name = "ThoiGianGui", nullable = false)
    private LocalDateTime thoiGianGui;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Chờ duyệt'")
    private String trangThai;   // Chờ duyệt | Đã chấp nhận | Từ chối | Đã hủy
}
