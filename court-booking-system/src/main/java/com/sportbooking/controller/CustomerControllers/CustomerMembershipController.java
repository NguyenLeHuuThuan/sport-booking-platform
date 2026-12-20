package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.CustomerMembershipCardDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipPackageDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipRegisterRequest;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipUsageDTO;
import com.sportbooking.service.CustomerServices.CustomerMembershipService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller quản lý Thẻ thành viên & Gói hội viên cho khách hàng
 */
@RestController
@RequestMapping("/api/customer/memberships")
@CrossOrigin(
        origins = "*",
        allowedHeaders = "*",
        methods = {
                RequestMethod.GET,
                RequestMethod.POST,
                RequestMethod.PUT,
                RequestMethod.DELETE,
                RequestMethod.OPTIONS
        }
)
@RequiredArgsConstructor
public class CustomerMembershipController {

    private final CustomerMembershipService membershipService;

    @GetMapping("/my-cards")
    public ResponseEntity<List<CustomerMembershipCardDTO>> getMyCards(@RequestParam String maKH) {
        return ResponseEntity.ok(membershipService.getMyMembershipCards(maKH));
    }

    @GetMapping("/packages")
    public ResponseEntity<List<CustomerMembershipPackageDTO>> getPackages(
            @RequestParam(required = false, defaultValue = "") String maKH) {
        return ResponseEntity.ok(membershipService.getAvailablePackages(maKH));
    }

    @GetMapping("/usage-history")
    public ResponseEntity<List<CustomerMembershipUsageDTO>> getUsageHistory(@RequestParam String maKH) {
        return ResponseEntity.ok(membershipService.getUsageHistory(maKH));
    }

    @PostMapping("/register")
    public ResponseEntity<?> registerPackage(@RequestBody CustomerMembershipRegisterRequest request) {
        try {
            return ResponseEntity.ok(membershipService.registerPackage(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi đăng ký thẻ thành viên: " + e.getMessage()));
        }
    }

    @PutMapping("/renew/{maThe}")
    public ResponseEntity<?> renewCard(
            @PathVariable String maThe,
            @RequestParam String maKH) {
        try {
            return ResponseEntity.ok(membershipService.renewCard(maThe, maKH));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi gia hạn thẻ thành viên: " + e.getMessage()));
        }
    }
}
