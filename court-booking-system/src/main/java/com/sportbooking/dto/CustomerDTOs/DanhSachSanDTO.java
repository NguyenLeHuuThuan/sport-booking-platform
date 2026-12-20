package com.sportbooking.dto.CustomerDTOs;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DanhSachSanDTO {
    private String id; // Mã sân
    private String name;
    private String sportType;
    private String facilityName;
    private String address;
    private BigDecimal price;
    private String status;
    private String image;
    private Double rating;
    private Integer reviews; // số lượt đánh giá
    private List<String> amentities; // tiện ích/ mô tả sân
    private String gioMoCua;
    private String gioDongCua;
}
