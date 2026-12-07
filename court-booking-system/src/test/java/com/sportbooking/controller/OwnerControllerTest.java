package com.sportbooking.controller;

import com.sportbooking.exception.OwnerException;
import com.sportbooking.service.OwnerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@ExtendWith(MockitoExtension.class)
class OwnerControllerTest {

    @Mock
    private OwnerService ownerService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.standaloneSetup(new OwnerController(ownerService)).build();
    }

    @Test
    void overviewAndMessagesReturnOk() throws Exception {
        when(ownerService.getOverview("CS001", "AS-01"))
                .thenReturn(Map.of("facility", Map.of("id", "AS-01", "name", "A-Sport")));
        when(ownerService.getMessages("CS001", "AS-01"))
                .thenReturn(List.of(Map.of("id", "MSG-1", "from", "owner", "text", "Xin chào")));

        mockMvc.perform(get("/api/owner/overview")
                        .param("maChuSan", "CS001")
                        .param("maCoSo", "AS-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.facility.id").value("AS-01"));

        mockMvc.perform(get("/api/owner/messages")
                        .param("maChuSan", "CS001")
                        .param("maCoSo", "AS-01"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("MSG-1"));
    }

    @Test
    void mutationsReturnExpectedStatuses() throws Exception {
        when(ownerService.createCourt(any())).thenReturn(Map.of("id", "SAN-1", "status", "hoat_dong"));
        when(ownerService.savePrices(any())).thenReturn(Map.of("saved", true, "updatedRows", 10));
        when(ownerService.saveOpening(any())).thenReturn(Map.of("open", "06:00", "close", "24:00"));
        when(ownerService.toggleStaffActive("NV-1")).thenReturn(Map.of("code", "NV-1", "active", false));
        when(ownerService.sendMessage(any())).thenReturn(Map.of("id", "MSG-2", "from", "owner"));

        mockMvc.perform(post("/api/owner/courts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maCoSo\":\"AS-01\",\"name\":\"Sân Mới\",\"type\":\"san7\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("SAN-1"));

        mockMvc.perform(put("/api/owner/prices")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maCoSo\":\"AS-01\",\"weekday\":{\"san7\":[350,400,450,650,400]}}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.updatedRows").value(10));

        mockMvc.perform(put("/api/owner/opening")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maCoSo\":\"AS-01\",\"open\":\"06:00\",\"close\":\"24:00\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.close").value("24:00"));

        mockMvc.perform(put("/api/owner/staff/NV-1/toggle"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false));

        mockMvc.perform(post("/api/owner/messages")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"maCoSo\":\"AS-01\",\"text\":\"Cần hỗ trợ\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("MSG-2"));
    }

    @Test
    void ownerExceptionAndMalformedJsonReturnJsonMessage() throws Exception {
        when(ownerService.createVoucher(any()))
                .thenThrow(new OwnerException(HttpStatus.CONFLICT, "Mã voucher này đã tồn tại."));

        mockMvc.perform(post("/api/owner/vouchers")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"code\":\"WELCOME50K\"}"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.message").value("Mã voucher này đã tồn tại."));

        mockMvc.perform(post("/api/owner/courts")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Dữ liệu gửi lên không hợp lệ."));
    }
}
