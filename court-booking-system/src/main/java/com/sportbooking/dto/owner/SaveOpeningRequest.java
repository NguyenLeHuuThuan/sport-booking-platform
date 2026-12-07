package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu cập nhật giờ mở cửa / đóng cửa của cơ sở sân.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class SaveOpeningRequest {
    private String maChuSan;
    private String maCoSo;
    private String open;
    private String close;
    private Integer slotMinutes;
}
