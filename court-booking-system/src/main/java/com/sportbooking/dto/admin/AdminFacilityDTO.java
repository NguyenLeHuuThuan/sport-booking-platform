package com.sportbooking.dto.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminFacilityDTO {
    private String id;
    private String code;
    private String name;
    private String status; // pending | approved | rejected | suspended
    private String statusLabel; // Chờ duyệt | Đã duyệt | Từ chối | Tạm ngưng
    private String reviewStageText;

    private String ownerId;
    private String ownerAccountId;
    private String ownerName;
    private String ownerPhone;
    private String ownerEmail;

    private String city;
    private String districtCity;
    private String fullAddress;
    private String openHours;
    private String giayPhepKinhDoanh;
    private String hinhAnh;
    private String lyDoTuChoi;
    private String adminDuyetName;

    private int courtCount;
    private String sportSummary;
    private String priceRange;
    private List<SportTagDTO> registeredSports;
    private List<CourtItemDTO> courts;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SportTagDTO {
        private String icon;
        private String label;
        private long count;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CourtItemDTO {
        private String maSan;
        private String tenSan;
        private String loaiSan;
        private String monTheThao;
        private BigDecimal giaThueThamKhao;
        private String trangThai;
    }
}
