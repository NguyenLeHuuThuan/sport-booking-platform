package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.time.LocalDate;
import java.time.LocalTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CustomerBookingQuoteRequest {
    private String maSan;
    private String maKhachHang;
    private LocalDate ngayDat;
    private LocalTime gioBatDau;
    private LocalTime gioKetThuc;
}
