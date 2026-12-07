package com.sportbooking.dto.StaffDTOs;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

/**
 * Dữ liệu nhân viên gửi lên khi tạo đơn tại quầy hoặc xem báo giá.
 * Ví dụ JSON:
 * <pre>
 * {
 *   "maSan": "PB-D1",
 *   "ngayDat": "2026-12-07",
 *   "gioBatDau": "18:00",
 *   "gioKetThuc": "19:30",
 *   "soDienThoaiKhach": "0988123456",
 *   "maKhuyenMai": "WELCOME50K",
 *   "thanhToanNgay": true,
 *   "phuongThucTT": "Tiền mặt tại quầy",
 *   "ghiChu": "Khách quen"
 * }
 * </pre>
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TaoDonDatSanRequest {

    @NotBlank(message = "Vui lòng chọn sân")
    private String maSan;            // Mã sân cần đặt

    @NotNull(message = "Vui lòng chọn ngày đặt")
    private LocalDate ngayDat;       // Ngày chơi (yyyy-MM-dd)

    @NotNull(message = "Vui lòng chọn giờ bắt đầu")
    private LocalTime gioBatDau;     // Giờ bắt đầu (HH:mm)

    @NotNull(message = "Vui lòng chọn giờ kết thúc")
    private LocalTime gioKetThuc;    // Giờ kết thúc (HH:mm)

    @Size(max = 15, message = "Số điện thoại tối đa 15 ký tự")
    private String soDienThoaiKhach; // SĐT khách (bắt buộc khi tạo đơn, không bắt buộc khi xem báo giá)

    @Size(max = 50, message = "Mã khuyến mãi tối đa 50 ký tự")
    private String maKhuyenMai;      // Mã code khuyến mãi khách đưa (không bắt buộc)

    private Boolean thanhToanNgay;   // true = khách trả tiền ngay khi đặt

    @Size(max = 50, message = "Phương thức thanh toán tối đa 50 ký tự")
    private String phuongThucTT;     // Mặc định "Tiền mặt tại quầy"

    @Size(max = 100, message = "Mã giao dịch tối đa 100 ký tự")
    private String maGiaoDich;       // Mã giao dịch chuyển khoản/ví (nếu có)

    @Size(max = 255, message = "Ghi chú tối đa 255 ký tự")
    private String ghiChu;           // Ghi chú cho đơn
}
