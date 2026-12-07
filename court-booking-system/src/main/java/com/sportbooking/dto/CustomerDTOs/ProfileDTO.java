package com.sportbooking.dto.CustomerDTOs;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class ProfileDTO {
    private String maKhachHang;
    @NotBlank
    private String name;
    @NotBlank
    private String phoneNumber;
    @NotBlank
    private String email;
    private String nickName;
    private String favouriteSport;
    private String level;
}
