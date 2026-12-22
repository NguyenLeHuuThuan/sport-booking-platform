package com.sportbooking.dto.admin;

import lombok.*;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminDashboardResponseDTO {
    // Badge trên Sidebar
    private long sidebarPendingFacilitiesCount;
    private long sidebarPendingReportsCount;

    // 1. Thống kê tài khoản
    private AccountStatsDTO accountStats;

    // 2. Thống kê cơ sở sân
    private FacilityStatsDTO facilityStats;

    // 3. Biểu đồ lưu lượng
    private List<ChartPointDTO> trafficChart;

    // 4. Khung giờ vàng tải cao nhất
    private PeakHourDTO peakHour;

    // 5. Việc cần làm gấp
    private List<PendingFacilityItemDTO> pendingFacilities;
    private long pendingFacilitiesTotal;
    private long pendingReportsTotal;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AccountStatsDTO {
        private long totalAccounts;
        private double growthPercent; // vd: 14.2
        private long customerCount;
        private long ownerCount;
        private long staffCount;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class FacilityStatsDTO {
        private long totalFacilities;
        private long activeFacilities; // TrangThaiDuyet = 'Đã duyệt'
        private double activePercent;  // vd: 96.6
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ChartPointDTO {
        private String label;      // vd: "T1", "T2"...
        private long bookings;     // Lượt đặt sân
        private long newAccounts;  // Tài khoản đăng ký mới
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PeakHourDTO {
        private String timeRange;  // vd: "17:30 - 21:00"
        private double percentage; // vd: 68.4
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class PendingFacilityItemDTO {
        private String maCoSo;
        private String tenCoSo;
        private String diaChiRutGon; // vd: "Phường Hải Châu, Thành phố Đà Nẵng"
        private long soLuongSan;     // Đếm từ bảng SanTheThao
    }
}
