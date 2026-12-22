package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * DTO hiển thị danh sách bài đăng cộng đồng cho Admin kiểm duyệt.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminCommunityPostDTO {
    private String maBaiDang;
    private String tieuDe;
    private String loaiBaiDang;
    private String monTheThao;
    private String trinhDoMongMuon;
    private Integer soLuongCanTuyen;
    private String mucChiaSeChiPhi;
    private String noiDung;
    private String hinhAnh;
    private LocalDateTime ngayDang;
    private String trangThai;

    private String maTaiKhoanDang;
    private String tenDangNhapDang;
}