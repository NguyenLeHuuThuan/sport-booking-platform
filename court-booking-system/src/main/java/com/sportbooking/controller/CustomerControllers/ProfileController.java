package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.ChangePasswordDTO;
import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.service.CustomerServices.ProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Controller quản lý toàn bộ API Hồ sơ Khách hàng (Profile)
 * Base URL: /api/profile
 */
@RestController
@RequestMapping("/api/profile")
@CrossOrigin("*")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    /**
     * API lấy thông tin chi tiết hồ sơ khách hàng theo mã khách hàng
     * GET /api/profile/customer?maKH=KH001
     */
    @GetMapping("customer")
    public ResponseEntity<?> getCustomerById(@RequestParam String maKH) {
        try {
            ProfileDTO profileDTO = profileService.getProfileCustomerById(maKH);
            return ResponseEntity.ok(profileDTO);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * API cập nhật thông tin cá nhân & sở thích thể thao của khách hàng
     * PUT /api/profile/updateCustomer
     */
    @PutMapping("updateCustomer")
    public ResponseEntity<?> updateProfile(@Valid @RequestBody ProfileDTO dto) {
        try {
            ProfileDTO updatedProfile = profileService.updateProfile(dto);
            return ResponseEntity.ok(updatedProfile);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * API đổi mật khẩu đăng nhập của khách hàng
     * PUT /api/profile/change-password
     */
    @PutMapping("change-password")
    public ResponseEntity<?> changePassword(@Valid @RequestBody ChangePasswordDTO dto) {
        try {
            profileService.changePassword(dto);
            return ResponseEntity.ok(Map.of("message", "Đổi mật khẩu thành công!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    /**
     * API cập nhật ảnh đại diện khách hàng
     * PUT /api/profile/avatar
     */
    @PutMapping("avatar")
    public ResponseEntity<?> updateAvatar(@RequestBody Map<String, String> payload) {
        try {
            String maKH = payload.get("maKhachHang");
            String avatar = payload.get("avatar");
            String updatedAvatar = profileService.updateAvatar(maKH, avatar);
            return ResponseEntity.ok(Map.of(
                    "message", "Cập nhật ảnh đại diện thành công!",
                    "avatar", updatedAvatar
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}
