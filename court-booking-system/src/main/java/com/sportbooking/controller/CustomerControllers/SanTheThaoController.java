package com.sportbooking.controller.CustomerControllers;

import com.sportbooking.dto.CustomerDTOs.DanhSachSanDTO;
import com.sportbooking.model.DanhGia;
import com.sportbooking.service.CustomerServices.SanTheThaoService;
import org.apache.catalina.connector.Response;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/courts")
@CrossOrigin(origins = "*") // Cho phép frontend (http://localhost:5173) gọi API không bị lỗi CORS
public class SanTheThaoController {

    @Autowired
    private SanTheThaoService sanTheThaoService;

    @GetMapping
    public ResponseEntity<List<DanhSachSanDTO>> getAllCourts(){
        List<DanhSachSanDTO> courts = sanTheThaoService.getCourtsForHomePage();

        return ResponseEntity.ok(courts);
    }
}
