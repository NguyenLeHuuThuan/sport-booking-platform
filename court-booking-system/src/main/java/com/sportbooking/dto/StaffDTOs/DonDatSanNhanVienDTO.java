package com.sportbooking.dto.StaffDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * Thông tin một đơn đặt sân hiển thị cho nhân viên (lịch sân, tra cứu, check-in).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DonDatSanNhanVienDTO {
    private String maDatSan;                    // Mã đơn, ví dụ "SHB-20261025-089"
    private String maQRCheckIn;                 // Mã QR khách đưa khi nhận sân

    private String maSan;                       // Mã sân
    private String tenSan;                      // Tên sân
    private String monTheThao;                  // Môn thể thao của sân
    private String tenLoaiSan;                  // Tên loại sân

    private LocalDate ngayDat;                  // Ngày chơi
    private LocalTime gioBatDau;                // Giờ bắt đầu
    private LocalTime gioKetThuc;               // Giờ kết thúc

    private String maKhachHang;                 // Mã khách hàng
    private String tenKhachHang;                // Họ tên khách
    private String soDienThoaiKhach;            // Số điện thoại khách

    private String nguonDat;                    // "Tại quầy" (nhân viên tạo) hoặc "Online" (khách tự đặt)
    private String maNhanVienTao;               // Mã nhân viên tạo đơn (null nếu khách tự đặt)
    private String tenNhanVienTao;              // Tên nhân viên tạo đơn

    private String maCodeKhuyenMai;             // Mã khuyến mãi đã áp dụng
    private String maThe;                       // Mã thẻ thành viên đã áp dụng

    private BigDecimal tongTienGoc;             // Tiền sân trước giảm giá
    private BigDecimal tienGiamGia;             // Tổng tiền được giảm
    private BigDecimal tongThanhToan;           // Số tiền khách phải trả
    private BigDecimal conPhaiThu;              // Số tiền nhân viên còn phải thu (0 nếu đã trả hoặc đã hủy)

    private String trangThaiDon;                // Trạng thái đơn
    private String maHoaDon;                    // Mã hóa đơn
    private String trangThaiThanhToan;          // Chờ thanh toán | Đã thanh toán | Đã hoàn tiền
    private String phuongThucTT;                // Phương thức thanh toán
    private LocalDateTime ngayThanhToan;        // Thời điểm thanh toán

    private LocalDateTime thoiGianHetHanGiuCho; // Hạn giữ chỗ của đơn online chưa thanh toán
    private LocalDateTime gioCheckIn;           // Thời điểm khách nhận sân
    private LocalDateTime gioCheckOut;          // Thời điểm khách trả sân

    private String ghiChu;                      // Ghi chú của đơn
    private String lyDoHuy;                     // Lý do hủy (nếu đã hủy)
}
