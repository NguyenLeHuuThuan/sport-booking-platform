package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.model.ThongBao;
import com.sportbooking.repository.ThongBaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/customer/notifications")
@CrossOrigin(origins = "*")
@RequiredArgsConstructor
public class CustomerNotificationController {

    private final ThongBaoRepository thongBaoRepository;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getNotifications(@RequestParam String maTaiKhoan) {
        if (maTaiKhoan == null || maTaiKhoan.isBlank()) {
            return ResponseEntity.ok(List.of());
        }
        List<Map<String, Object>> result = thongBaoRepository
                .findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(maTaiKhoan.trim())
                .stream()
                .map(tb -> {
                    Map<String, Object> item = new LinkedHashMap<>();
                    item.put("id", tb.getMaThongBao());
                    item.put("title", tb.getTieuDe());
                    item.put("content", tb.getNoiDung());
                    item.put("time", tb.getThoiGian());
                    item.put("read", Boolean.TRUE.equals(tb.getDaDoc()));
                    return item;
                })
                .toList();
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{maThongBao}/read")
    public ResponseEntity<?> markRead(
            @PathVariable String maThongBao,
            @RequestParam String maTaiKhoan) {
        ThongBao tb = thongBaoRepository.findById(maThongBao).orElse(null);
        if (tb != null && tb.getTaiKhoan() != null
                && maTaiKhoan != null && maTaiKhoan.trim().equals(tb.getTaiKhoan().getMaTaiKhoan())) {
            tb.setDaDoc(true);
            thongBaoRepository.save(tb);
        }
        return ResponseEntity.ok(Map.of("ok", true));
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead(@RequestParam String maTaiKhoan) {
        if (maTaiKhoan != null && !maTaiKhoan.isBlank()) {
            List<ThongBao> list = thongBaoRepository
                    .findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(maTaiKhoan.trim());
            list.forEach(tb -> tb.setDaDoc(true));
            thongBaoRepository.saveAll(list);
        }
        return ResponseEntity.ok(Map.of("ok", true));
    }
}
