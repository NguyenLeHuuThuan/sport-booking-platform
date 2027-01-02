package com.sportbooking.controller;

import com.sportbooking.dto.auth.AuthUserResponse;
import com.sportbooking.dto.auth.LoginRequest;
import com.sportbooking.exception.AuthException;
import com.sportbooking.service.AuthService;
import com.sportbooking.service.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.spec.PSource;
import java.util.Map;

import static org.hibernate.validator.internal.util.Contracts.assertNotNull;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest // khởi động toàn bộ spring context & kết nói với database thật
class AuthControllerTest {

    @Autowired
    private AuthService authService;

    @Test
    void testLoginSuccess(){
        LoginRequest request = new LoginRequest();

        request.setIdentifier("admin@sportslot.vn");
        request.setPassword("hash_admin_123");

        AuthUserResponse response = authService.login(request);

        assertNotNull(response);
        System.out.println("Đăng nhập thành công");
        System.out.println("MaTk: " + response.getMaTaiKhoan() + " | role: " + response.getRole());
    }
}
