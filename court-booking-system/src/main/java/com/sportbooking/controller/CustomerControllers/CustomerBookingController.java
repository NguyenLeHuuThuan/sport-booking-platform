package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.*;
import com.sportbooking.service.CustomerServices.CustomerBookingService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Controller xử lý quy trình đặt sân & xem lịch đặt của khách hàng
 */
@RestController
@RequestMapping("/api/customer/bookings")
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
public class CustomerBookingController {

    private final CustomerBookingService customerBookingService;

    @GetMapping("/facilities")
    public ResponseEntity<List<CustomerFacilityDTO>> getFacilities() {
        return ResponseEntity.ok(customerBookingService.getFacilitiesWithCourts());
    }

    @GetMapping("/slots")
    public ResponseEntity<List<CustomerBookedSlotDTO>> getBookedSlots(
            @RequestParam String maSan,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate ngayDat) {
        return ResponseEntity.ok(customerBookingService.getBookedSlots(maSan, ngayDat));
    }

    @PostMapping("/quote")
    public ResponseEntity<?> calculateQuote(@RequestBody CustomerBookingQuoteRequest request) {
        try {
            return ResponseEntity.ok(customerBookingService.calculateQuote(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody CustomerBookingCreateRequest request) {
        try {
            return ResponseEntity.ok(customerBookingService.createBooking(request));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi đặt sân: " + e.getMessage()));
        }
    }

    @GetMapping
    public ResponseEntity<List<CustomerBookingResponseDTO>> getCustomerBookings(@RequestParam String maKH) {
        return ResponseEntity.ok(customerBookingService.getCustomerBookings(maKH));
    }

    @PutMapping("/{maDatSan}/pay")
    public ResponseEntity<?> payBooking(
            @PathVariable String maDatSan,
            @RequestParam String maKH,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String phuongThucTT = body != null ? body.get("phuongThucTT") : null;
            return ResponseEntity.ok(customerBookingService.payBooking(maDatSan, maKH, phuongThucTT));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi thanh toán đơn đặt sân: " + e.getMessage()));
        }
    }

    @PutMapping("/{maDatSan}/cancel")
    public ResponseEntity<?> cancelBooking(
            @PathVariable String maDatSan,
            @RequestParam String maKH) {
        try {
            return ResponseEntity.ok(customerBookingService.cancelBooking(maDatSan, maKH));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("message", "Lỗi hủy đơn đặt sân: " + e.getMessage()));
        }
    }
}
