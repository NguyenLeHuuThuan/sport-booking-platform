package com.sportbooking.controller.StaffControllers;

import com.sportbooking.dto.StaffDTOs.CapNhatTrangThaiSanRequest;
import com.sportbooking.dto.StaffDTOs.SanNhanVienDTO;
import com.sportbooking.service.StaffServices.StaffCourtService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

/**
 * API sân của cơ sở nơi nhân viên làm việc.
 */
@RestController
@RequestMapping("/api/staff/{maTaiKhoan}/courts")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StaffCourtController {

    private final StaffCourtService staffCourtService;

    /**
     * GET /api/staff/{maTaiKhoan}/courts - Danh sách sân của cơ sở kèm bảng giá khung giờ.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return danh sách sân
     */
    @GetMapping
    public ResponseEntity<List<SanNhanVienDTO>> layDanhSachSan(@PathVariable String maTaiKhoan) {
        return ResponseEntity.ok(staffCourtService.layDanhSachSan(maTaiKhoan));
    }

    /**
     * GET /api/staff/{maTaiKhoan}/courts/available?ngay=2026-12-07&amp;gioBatDau=18:00&amp;gioKetThuc=19:30
     * - Các sân còn trống trong khung giờ.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày chơi (yyyy-MM-dd)
     * @param gioBatDau  giờ bắt đầu (HH:mm)
     * @param gioKetThuc giờ kết thúc (HH:mm)
     * @return các sân còn trống
     */
    @GetMapping("/available")
    public ResponseEntity<List<SanNhanVienDTO>> timSanTrong(
            @PathVariable String maTaiKhoan,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngay,
            @RequestParam @DateTimeFormat(pattern = "HH:mm", fallbackPatterns = "HH:mm:ss") LocalTime gioBatDau,
            @RequestParam @DateTimeFormat(pattern = "HH:mm", fallbackPatterns = "HH:mm:ss") LocalTime gioKetThuc) {
        return ResponseEntity.ok(staffCourtService.timSanTrong(maTaiKhoan, ngay, gioBatDau, gioKetThuc));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/courts/{maSan}/status - Chuyển sân sang "Bảo trì" hoặc mở lại "Trống".
     * Body: { "trangThai": "Bảo trì" }
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maSan      mã sân
     * @param yeuCau     trạng thái mới
     * @return sân sau khi cập nhật
     */
    @PutMapping("/{maSan}/status")
    public ResponseEntity<SanNhanVienDTO> capNhatTrangThai(@PathVariable String maTaiKhoan,
                                                           @PathVariable String maSan,
                                                           @Valid @RequestBody CapNhatTrangThaiSanRequest yeuCau) {
        return ResponseEntity.ok(staffCourtService.capNhatTrangThai(maTaiKhoan, maSan, yeuCau));
    }
}
