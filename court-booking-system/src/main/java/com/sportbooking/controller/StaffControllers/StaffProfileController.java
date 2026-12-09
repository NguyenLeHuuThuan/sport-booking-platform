package com.sportbooking.controller.StaffControllers;

import com.sportbooking.dto.StaffDTOs.HoSoNhanVienDTO;
import com.sportbooking.dto.StaffDTOs.ThongBaoDTO;
import com.sportbooking.service.StaffServices.StaffProfileService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/**
 * API hồ sơ và thông báo của nhân viên.
 * {maTaiKhoan} là mã tài khoản đăng nhập của nhân viên, ví dụ "STF-8824".
 */
@RestController
@RequestMapping("/api/staff/{maTaiKhoan}")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class StaffProfileController {

    private final StaffProfileService staffProfileService;

    /**
     * GET /api/staff/{maTaiKhoan}/profile - Hồ sơ nhân viên và cơ sở làm việc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return hồ sơ nhân viên
     */
    @GetMapping("/profile")
    public ResponseEntity<HoSoNhanVienDTO> layHoSo(@PathVariable String maTaiKhoan) {
        return ResponseEntity.ok(staffProfileService.layHoSo(maTaiKhoan));
    }

    /**
     * GET /api/staff/{maTaiKhoan}/notifications - Danh sách thông báo, mới nhất trước.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return danh sách thông báo
     */
    @GetMapping("/notifications")
    public ResponseEntity<List<ThongBaoDTO>> layThongBao(@PathVariable String maTaiKhoan) {
        return ResponseEntity.ok(staffProfileService.layThongBao(maTaiKhoan));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/notifications/{maThongBao}/read - Đánh dấu một thông báo đã đọc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maThongBao mã thông báo
     * @return thông báo sau khi cập nhật
     */
    @PutMapping("/notifications/{maThongBao}/read")
    public ResponseEntity<ThongBaoDTO> danhDauDaDoc(@PathVariable String maTaiKhoan, @PathVariable String maThongBao) {
        return ResponseEntity.ok(staffProfileService.danhDauDaDoc(maTaiKhoan, maThongBao));
    }

    /**
     * PUT /api/staff/{maTaiKhoan}/notifications/read-all - Đánh dấu tất cả thông báo đã đọc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return số thông báo được cập nhật, ví dụ { "soThongBaoDaCapNhat": 3 }
     */
    @PutMapping("/notifications/read-all")
    public ResponseEntity<Map<String, Integer>> danhDauTatCaDaDoc(@PathVariable String maTaiKhoan) {
        int soCapNhat = staffProfileService.danhDauTatCaDaDoc(maTaiKhoan);
        return ResponseEntity.ok(Map.of("soThongBaoDaCapNhat", soCapNhat));
    }
}
