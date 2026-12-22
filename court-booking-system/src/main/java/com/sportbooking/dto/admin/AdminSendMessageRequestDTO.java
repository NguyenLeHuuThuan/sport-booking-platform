package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminSendMessageRequestDTO {
    private String maAdmin;
    private String receiverAccountId;
    private String text;
    private String attachment;
}
