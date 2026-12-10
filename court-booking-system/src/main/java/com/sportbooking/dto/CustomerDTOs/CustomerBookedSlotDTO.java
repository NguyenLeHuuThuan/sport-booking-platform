package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerBookedSlotDTO {
    private String maDatSan;
    private String gioBatDau;
    private String gioKetThuc;
    private String trangThaiDon;
}
