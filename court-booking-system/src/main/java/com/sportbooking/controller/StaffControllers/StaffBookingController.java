package com.sportbooking.controller.StaffControllers;

import com.sportbooking.dto.StaffDTOs.BaoGiaDTO;
import com.sportbooking.dto.StaffDTOs.DonDatSanNhanVienDTO;
import com.sportbooking.dto.StaffDTOs.HuyDonRequest;
import com.sportbooking.dto.StaffDTOs.TaoDonDatSanRequest;
import com.sportbooking.dto.StaffDTOs.ThanhToanRequest;
import com.sportbooking.dto.StaffDTOs.ThongKeNgayDTO;
import com.sportbooking.service.StaffServices.StaffBookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/**
 * API đơn đặt sân cho nhân viên lễ tân: lịch sân, tra cứu, báo giá, tạo đơn tại quầy,
 * nhận sân, thu tiền, trả sân, hủy đơn, thống kê trong ngày.
 */
@RestController
@RequestMapping("/api/staff/{maTaiKhoan}")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StaffBookingController {

    private final StaffBookingService staffBookingService;

    /**
     * GET /api/staff/{maTaiKhoan}/bookings?ngay=2026-12-07 - Lịch đặt sân trong ngày (mặc định hôm nay).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày cần xem (yyyy-MM-dd), không bắt buộc
     * @return các đơn trong ngày
     */
    @GetMapping("/bookings")
    public ResponseEntity<List<DonDatSanNhanVienDTO>> layLichTheoNgay(
            @PathVariable String maTaiKhoan,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngay) {
        LocalDate ngayXem = ngay != null ? ngay : LocalDate.now();
        return ResponseEntity.ok(staffBookingService.layLichTheoNgay(maTaiKhoan, ngayXem));
    }

    /**
     * GET /api/staff/{maTaiKhoan}/bookings/search?tuKhoa=0988123456
     * - Tra cứu đơn theo mã đơn, mã QR, số điện thoại hoặc tên khách.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param tuKhoa     từ khóa
     * @return tối đa 20 đơn khớp
     */
    @GetMapping("/bookings/search")
    public ResponseEntity<List<DonDatSanNhanVienDTO>> traCuuDon(@PathVariable String maTaiKhoan,
                                                                @RequestParam String tuKhoa) {
        return ResponseEntity.ok(staffBookingService.traCuuDon(maTaiKhoan, tuKhoa));
    }

    /**
     * GET /api/staff/{maTaiKhoan}/bookings/{maDatSan} - Chi tiết một đơn.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @return chi tiết đơn
     */
    @GetMapping("/bookings/{maDatSan}")
    public ResponseEntity<DonDatSanNhanVienDTO> layChiTietDon(@PathVariable String maTaiKhoan,
                                                              @PathVariable String maDatSan) {
        return ResponseEntity.ok(staffBookingService.layChiTietDon(maTaiKhoan, maDatSan));
    }

    /**
     * POST /api/staff/{maTaiKhoan}/bookings/quote - Báo giá trước khi tạo đơn (không lưu gì).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param yeuCau     sân, ngày giờ, SĐT khách (không bắt buộc), mã khuyến mãi
     * @return báo giá
     */
    @PostMapping("/bookings/quote")
    public ResponseEntity<BaoGiaDTO> baoGia(@PathVariable String maTaiKhoan,
                                            @Valid @RequestBody TaoDonDatSanRequest yeuCau) {
        return ResponseEntity.ok(staffBookingService.baoGia(maTaiKhoan, yeuCau));
    }

    /**
     * POST /api/staff/{maTaiKhoan}/bookings - Tạo đơn tại quầy (trả về 201 Created).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param yeuCau     thông tin đơn
     * @return đơn vừa tạo
     */
    @PostMapping("/bookings")
    public ResponseEntity<DonDatSanNhanVienDTO> taoDon(@PathVariable String maTaiKhoan,
                                                       @Valid @RequestBody TaoDonDatSanRequest yeuCau) {
        return ResponseEntity.status(HttpStatus.CREATED).body(staffBookingService.taoDon(maTaiKhoan, yeuCau));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/bookings/{maDatSan}/check-in - Nhận sân.
     * Body không bắt buộc; gửi { "phuongThucTT": "..." } nếu thu tiền luôn.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  thông tin thu tiền (có thể bỏ trống)
     * @return đơn sau khi nhận sân
     */
    @PutMapping("/bookings/{maDatSan}/check-in")
    public ResponseEntity<DonDatSanNhanVienDTO> checkIn(@PathVariable String maTaiKhoan,
                                                        @PathVariable String maDatSan,
                                                        @Valid @RequestBody(required = false) ThanhToanRequest thanhToan) {
        return ResponseEntity.ok(staffBookingService.checkIn(maTaiKhoan, maDatSan, thanhToan));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/bookings/{maDatSan}/payment - Thu tiền đơn.
     * Body: { "phuongThucTT": "Chuyển khoản VietQR", "maGiaoDich": "..." }
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  phương thức và mã giao dịch
     * @return đơn sau khi thu tiền
     */
    @PutMapping("/bookings/{maDatSan}/payment")
    public ResponseEntity<DonDatSanNhanVienDTO> thuTien(@PathVariable String maTaiKhoan,
                                                        @PathVariable String maDatSan,
                                                        @Valid @RequestBody ThanhToanRequest thanhToan) {
        return ResponseEntity.ok(staffBookingService.thuTien(maTaiKhoan, maDatSan, thanhToan));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/bookings/{maDatSan}/check-out - Trả sân.
     * Body bắt buộc nếu đơn chưa thanh toán: { "phuongThucTT": "..." }
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  thông tin thu tiền (có thể bỏ trống nếu đã thanh toán)
     * @return đơn sau khi trả sân
     */
    @PutMapping("/bookings/{maDatSan}/check-out")
    public ResponseEntity<DonDatSanNhanVienDTO> checkOut(@PathVariable String maTaiKhoan,
                                                         @PathVariable String maDatSan,
                                                         @Valid @RequestBody(required = false) ThanhToanRequest thanhToan) {
        return ResponseEntity.ok(staffBookingService.checkOut(maTaiKhoan, maDatSan, thanhToan));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/bookings/{maDatSan}/cancel - Hủy đơn chưa nhận sân.
     * Body: { "lyDo": "Khách báo bận đột xuất" }
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param yeuCau     lý do hủy
     * @return đơn sau khi hủy
     */
    @PutMapping("/bookings/{maDatSan}/cancel")
    public ResponseEntity<DonDatSanNhanVienDTO> huyDon(@PathVariable String maTaiKhoan,
                                                       @PathVariable String maDatSan,
                                                       @Valid @RequestBody HuyDonRequest yeuCau) {
        return ResponseEntity.ok(staffBookingService.huyDon(maTaiKhoan, maDatSan, yeuCau));
    }

    /**
     * GET /api/staff/{maTaiKhoan}/summary?ngay=2026-12-07 - Thống kê nhanh trong ngày (mặc định hôm nay).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày thống kê (yyyy-MM-dd), không bắt buộc
     * @return số liệu tổng quan
     */
    @GetMapping("/summary")
    public ResponseEntity<ThongKeNgayDTO> thongKeNgay(
            @PathVariable String maTaiKhoan,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngay) {
        LocalDate ngayXem = ngay != null ? ngay : LocalDate.now();
        return ResponseEntity.ok(staffBookingService.thongKeNgay(maTaiKhoan, ngayXem));
    }
}
