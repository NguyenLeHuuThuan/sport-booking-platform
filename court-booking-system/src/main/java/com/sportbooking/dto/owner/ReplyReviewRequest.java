package com.sportbooking.dto.owner;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Yêu cầu phản hồi đánh giá khách hàng của Chủ sân.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ReplyReviewRequest {
    private String maChuSan;
    private String maCoSo;
    private String text;
}
