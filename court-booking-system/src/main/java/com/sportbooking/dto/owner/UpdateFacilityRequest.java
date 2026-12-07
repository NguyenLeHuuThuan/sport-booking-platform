package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu cập nhật thông tin cơ sở sân thể thao.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateFacilityRequest {
    private String id;
    private String maChuSan;
    private String maCoSo;
    private String name;
    private String address;
    private String phone;
    private String hotline;
    private String open;
    private String close;
}
