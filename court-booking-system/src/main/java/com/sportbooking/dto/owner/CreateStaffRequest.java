package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu tạo tài khoản nhân viên mới thuộc cơ sở của Chủ sân.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateStaffRequest {
    private String maChuSan;
    private String maCoSo;
    private String name;
    private String phone;
    private String email;
    private String shift;
    private String role;
    private String password;
}
