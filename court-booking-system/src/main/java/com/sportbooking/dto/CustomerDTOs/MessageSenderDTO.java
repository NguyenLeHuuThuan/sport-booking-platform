package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.time.LocalDateTime;

@Setter
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Data
@Builder
public class MessageSenderDTO {
    private String maTinNhan;
    private String tenNguoiGui;
    private String anhNguoiGui;
    private String maTaiKhoanGui;
    private String maTaiKhoanNhan;
    private String tenNguoiNhan;
    private String noiDung;
    private String tepDinhKem;
    private LocalDateTime thoiGianGui;
    private Boolean trangThaiDoc;
}
