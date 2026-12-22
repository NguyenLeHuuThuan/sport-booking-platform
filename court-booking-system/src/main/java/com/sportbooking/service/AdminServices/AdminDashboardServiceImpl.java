package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminDashboardResponseDTO;
import com.sportbooking.dto.admin.AdminDashboardResponseDTO.*;
import com.sportbooking.repository.BaoCaoViPhamRepository;
import com.sportbooking.repository.CoSoSanRepository;
import com.sportbooking.repository.DonDatSanRepository;
import com.sportbooking.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;


import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class AdminDashboardServiceImpl  implements AdminDashboardService{

    private final TaiKhoanRepository taiKhoanRepository;
    private final CoSoSanRepository coSoSanRepository;
    private final DonDatSanRepository donDatSanRepository;
    private final BaoCaoViPhamRepository baoCaoViPhamRepository;

    @Override
    public AdminDashboardResponseDTO getDashboardData(String period, Integer year) {
        int targetYear = (year != null) ? year : LocalDate.now().getYear();

        // 1. Thống kê tài khoản
        long totalAccounts = taiKhoanRepository.count();
        long customerCount = taiKhoanRepository.countByMaVaiTro("VT_KHACHHANG");
        long ownerCount = taiKhoanRepository.countByMaVaiTro("VT_CHUSAN");
        long staffCount = taiKhoanRepository.countByMaVaiTro("VT_NHANVIEN");

        LocalDateTime startThisMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        LocalDateTime startLastMonth = startThisMonth.minusMonths(1);
        long thisMonthNew = taiKhoanRepository.countByNgayThamGiaBetween(startThisMonth, LocalDateTime.now());
        long lastMonthNew = taiKhoanRepository.countByNgayThamGiaBetween(startLastMonth, startThisMonth);
        double growthPercent = (lastMonthNew == 0) ? (thisMonthNew > 0 ? 100.0 : 0.0)
                : Math.round(((double) (thisMonthNew - lastMonthNew) / lastMonthNew) * 1000.0) / 10.0;

        // 2. Thống kê cơ sở sân
        long totalFacilities = coSoSanRepository.count();
        long activeFacilities = coSoSanRepository.countByTrangThaiDuyet("Đã duyệt");
        long pendingFacilitiesCount = coSoSanRepository.countByTrangThaiDuyet("Chờ duyệt");
        double activePercent = totalFacilities == 0 ? 0.0
                : Math.round(((double) activeFacilities / totalFacilities) * 1000.0) / 10.0;

        // 3. Biểu đồ lưu lượng (mặc định 12 tháng)
        Map<Integer, Long> bookingMap = new HashMap<>();
        for (Object[] row : donDatSanRepository.countBookingsByMonth(targetYear)) {
            bookingMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }
        Map<Integer, Long> accountMap = new HashMap<>();
        for (Object[] row : taiKhoanRepository.countNewAccountsByMonth(targetYear)) {
            accountMap.put(((Number) row[0]).intValue(), ((Number) row[1]).longValue());
        }

        List<ChartPointDTO> chartPoints = new ArrayList<>();
        for (int m = 1; m <= 12; m++) {
            chartPoints.add(ChartPointDTO.builder()
                    .label("T" + m)
                    .bookings(bookingMap.getOrDefault(m, 0L))
                    .newAccounts(accountMap.getOrDefault(m, 0L))
                    .build());
        }

        // 4. Khung giờ vàng (17:30 - 21:00)
        double peakPercentage = 0.0;
        List<Object[]> peakStats = donDatSanRepository.getPeakHourStats();
        if (!peakStats.isEmpty()) {
            Object[] row = peakStats.getFirst();
            long tongDon = row[0] != null ? ((Number) row[0]).longValue() : 0L;
            long donGioVang = row[1] != null ? ((Number) row[1]).longValue() : 0L;
            if (tongDon > 0) {
                peakPercentage = Math.round(((double) donGioVang / tongDon) * 1000.0) / 10.0;
            }
        }

        // 5. Việc cần làm gấp
        List<PendingFacilityItemDTO> pendingList = new ArrayList<>();
        for (Object[] row : coSoSanRepository.findTop5PendingFacilities()) {
            pendingList.add(PendingFacilityItemDTO.builder()
                    .maCoSo((String) row[0])
                    .tenCoSo((String) row[1])
                    .diaChiRutGon((String) row[2])
                    .soLuongSan(row[3] != null ? ((Number) row[3]).longValue() : 0L)
                    .build());
        }
        long pendingReports = baoCaoViPhamRepository.countByTrangThai("Chờ xử lý");

        return AdminDashboardResponseDTO.builder()
                .sidebarPendingFacilitiesCount(pendingFacilitiesCount)
                .sidebarPendingReportsCount(pendingReports)
                .accountStats(AccountStatsDTO.builder()
                        .totalAccounts(totalAccounts)
                        .growthPercent(growthPercent)
                        .customerCount(customerCount)
                        .ownerCount(ownerCount)
                        .staffCount(staffCount)
                        .build())
                .facilityStats(FacilityStatsDTO.builder()
                        .totalFacilities(totalFacilities)
                        .activeFacilities(activeFacilities)
                        .activePercent(activePercent)
                        .build())
                .trafficChart(chartPoints)
                .peakHour(PeakHourDTO.builder()
                        .timeRange("17:30 - 21:00")
                        .percentage(peakPercentage)
                        .build())
                .pendingFacilities(pendingList)
                .pendingFacilitiesTotal(pendingFacilitiesCount)
                .pendingReportsTotal(pendingReports)
                .build();
    }
}
