package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfileDTO {
    private String maKhachHang;
    private String Name;
    private String PhoneNumber;
    private String Email;
    private String NickName;
    private String favouriteSport;
    private String level;
}
