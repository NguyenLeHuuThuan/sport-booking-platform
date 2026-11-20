package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

/**
 * Bảng BaoCaoViPham - Báo cáo vi phạm nội dung bài đăng cộng đồng
 * TrangThai: Chờ xử lý | Đã xử lý | Bỏ qua
 */
@Entity
@Table(name = "BaoCaoViPham")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaoCaoViPham {

    @Id
    @Column(name = "MaBaoCao", length = 20, nullable = false)
    private String maBaoCao;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaBaiDang", nullable = false)
    private BaiDangCongDong baiDang;

    /** Tài khoản gửi báo cáo vi phạm */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan_BaoCao", nullable = false)
    private TaiKhoan taiKhoanBaoCao;

    /** Admin xử lý báo cáo (nullable – chưa xử lý) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaAdmin_XuLy")
    private TaiKhoan adminXuLy;

    @Column(name = "LyDoViPham", length = 100, nullable = false)
    private String lyDoViPham;

    @Column(name = "MoTaChiTiet", length = 255)
    private String moTaChiTiet;

    @Column(name = "BangChungHinhAnh", length = 255)
    private String bangChungHinhAnh;

    @Column(name = "HuongXuLy", length = 100)
    private String huongXuLy;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Chờ xử lý'")
    private String trangThai;   // Chờ xử lý | Đã xử lý | Bỏ qua
}
