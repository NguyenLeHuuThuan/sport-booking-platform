package com.sportbooking.dto.admin;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;


/**
 * DTO hiển thị một thẻ báo cáo vi phạm trên trang Quản lý cộng đồng của Admin.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminViolationReportDTO {
    private String maBaoCao;
    private String lyDoViPham;
    private String moTaChiTiet;
    private String bangChungHinhAnh;
    private String huongXuLy;
    private String trangThai;

    // Thông tin bài đăng bị báo cáo
    private String maBaiDang;
    private String tieuDeBaiDang;
    private String noiDungBaiDang;
    private String monTheThao;
    private String trangThaiBaiDang;
    private LocalDateTime ngayDangBai;

    // Thông tin người báo cáo
    private String maTaiKhoanBaoCao;
    private String tenDangNhapBaoCao;

    // Thông tin chủ bài đăng (người bị tố cáo)
    private String maTaiKhoanBiToCao;
    private String tenDangNhapBiToCao;
}
