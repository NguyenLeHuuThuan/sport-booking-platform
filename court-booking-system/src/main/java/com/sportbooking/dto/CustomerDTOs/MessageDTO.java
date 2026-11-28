package com.sportbooking.dto.CustomerDTOs;

import com.sportbooking.model.TaiKhoan;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class MessageDTO {
    private String maTinNhan;
    private String senderID;
    private String receiverID;
    private String content;
    private String attachment;
    private LocalDateTime sendTime;
    private Boolean readStatus;
}
