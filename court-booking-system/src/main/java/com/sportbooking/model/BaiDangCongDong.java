package com.sportbooking.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Bảng BaiDangCongDong - Bài đăng tìm đối / tuyển thành viên trên cộng đồng
 * LoaiBaiDang: Tìm đối giao lưu | Tuyển thành viên lẻ
 * TrangThai: Đang tìm đối | Đã đủ người | Đã hủy | Bị khóa
 */
@Entity
@Table(name = "BaiDangCongDong")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BaiDangCongDong {

    @Id
    @Column(name = "MaBaiDang", length = 20, nullable = false)
    private String maBaiDang;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaTaiKhoan_Dang", nullable = false)
    private TaiKhoan taiKhoanDang;

    /** Null = bài đăng chưa gắn với đơn đặt sân cụ thể */
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MaDatSan", unique = true)
    private DonDatSan donDatSan;

    @Column(name = "LoaiBaiDang", length = 50, nullable = false)
    @ColumnDefault("N'Tìm đối giao lưu'")
    private String loaiBaiDang;     // Tìm đối giao lưu | Tuyển thành viên lẻ

    @Column(name = "TieuDe", length = 200, nullable = false)
    private String tieuDe;

    @Column(name = "MonTheThao", length = 50, nullable = false)
    private String monTheThao;

    @Column(name = "TrinhDoMongMuon", length = 100)
    private String trinhDoMongMuon;

    @Column(name = "SoLuongCanTuyen", nullable = false)
    @ColumnDefault("2")
    private Integer soLuongCanTuyen;    // > 0

    @Column(name = "MucChiaSeChiPhi", length = 100)
    private String mucChiaSeChiPhi;

    @Column(name = "NoiDung", columnDefinition = "NVARCHAR(MAX)")
    private String noiDung;

    @Column(name = "HinhAnh", length = 255)
    private String hinhAnh;

    @Column(name = "NgayDang", nullable = false)
    private LocalDateTime ngayDang;

    @Column(name = "TrangThai", length = 50, nullable = false)
    @ColumnDefault("N'Đang tìm đối'")
    private String trangThai;   // Đang tìm đối | Đã đủ người | Đã hủy | Bị khóa

    // ===================== QUAN HỆ =====================
    @OneToMany(mappedBy = "baiDang", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<YeuCauGhepTran> danhSachYeuCau;

    @OneToMany(mappedBy = "baiDang", fetch = FetchType.LAZY, cascade = CascadeType.ALL)
    private List<BaoCaoViPham> danhSachBaoCao;
}
