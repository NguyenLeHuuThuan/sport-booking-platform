package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminFacilityDTO;
import com.sportbooking.dto.admin.AdminFacilityDecisionRequestDTO;
import com.sportbooking.dto.admin.AdminFacilitySummaryDTO;
import com.sportbooking.model.*;
import com.sportbooking.repository.CoSoSanRepository;
import com.sportbooking.repository.TaiKhoanRepository;
import com.sportbooking.repository.ThongBaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminFacilityServiceImpl implements AdminFacilityService {

    private static final String DEFAULT_ADMIN_ID = "ADMIN-001";
    private static final String ADMIN_ROLE_CODE = "VT_ADMIN";
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final CoSoSanRepository coSoSanRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final ThongBaoRepository thongBaoRepository;

    @Override
    @Transactional(readOnly = true)
    public AdminFacilitySummaryDTO getFacilitySummary() {
        long pending = coSoSanRepository.countByTrangThaiDuyet("Chờ duyệt");
        long approved = coSoSanRepository.countByTrangThaiDuyet("Đã duyệt");
        long rejected = coSoSanRepository.countByTrangThaiDuyet("Từ chối");
        long suspended = coSoSanRepository.countByTrangThaiDuyet("Tạm ngưng");
        return AdminFacilitySummaryDTO.builder()
                .pendingCount(pending)
                .approvedCount(approved)
                .rejectedCount(rejected)
                .suspendedCount(suspended)
                .totalCount(pending + approved + rejected + suspended)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<AdminFacilityDTO> getFacilities(String status, String city, String sport, String keyword) {
        String targetStatus = mapStatusFilter(status);
        String cityFilter = safeTrim(city).toLowerCase();
        String sportFilter = safeTrim(sport).toLowerCase();
        String kw = safeTrim(keyword).toLowerCase();

        return coSoSanRepository.findAll().stream()
                .filter(cs -> targetStatus == null || targetStatus.equalsIgnoreCase(safeTrim(cs.getTrangThaiDuyet())))
                .filter(cs -> matchCity(cs, cityFilter))
                .filter(cs -> matchSport(cs, sportFilter))
                .filter(cs -> matchKeyword(cs, kw))
                .sorted(Comparator.comparing(CoSoSan::getMaCoSo).reversed())
                .map(this::toFacilityDTO)
                .toList();
    }

    @Override
    @Transactional
    public AdminFacilityDTO approveFacility(String maCoSo, String maAdmin) {
        CoSoSan coSo = coSoSanRepository.findById(maCoSo)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy cơ sở sân: " + maCoSo));

        TaiKhoan admin = resolveAdminAccount(maAdmin);
        coSo.setTrangThaiDuyet("Đã duyệt");
        coSo.setLyDoTuChoi(null);
        coSo.setAdminDuyet(admin);
        CoSoSan saved = coSoSanRepository.save(coSo);

        sendOwnerNotification(
                saved.getChuSan(),
                "Hồ sơ cơ sở đã được phê duyệt",
                "Cơ sở " + saved.getTenCoSo() + " (" + saved.getMaCoSo() + ") đã được Admin phê duyệt và phát hành trên hệ thống."
        );

        return toFacilityDTO(saved);
    }

    @Override
    @Transactional
    public AdminFacilityDTO rejectFacility(String maCoSo, AdminFacilityDecisionRequestDTO request) {
        String reason = request != null ? safeTrim(request.getLyDoTuChoi()) : "";
        if (reason.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập lý do từ chối / yêu cầu bổ sung hồ sơ.");
        }

        CoSoSan coSo = coSoSanRepository.findById(maCoSo)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy cơ sở sân: " + maCoSo));

        TaiKhoan admin = resolveAdminAccount(request.getMaAdmin());
        coSo.setTrangThaiDuyet("Từ chối");
        coSo.setLyDoTuChoi(reason);
        coSo.setAdminDuyet(admin);
        CoSoSan saved = coSoSanRepository.save(coSo);

        sendOwnerNotification(
                saved.getChuSan(),
                "Hồ sơ cơ sở cần bổ sung thông tin",
                "Cơ sở " + saved.getTenCoSo() + " (" + saved.getMaCoSo() + ") chưa đạt yêu cầu duyệt. Lý do: " + reason
        );

        return toFacilityDTO(saved);
    }

    @Override
    @Transactional
    public AdminFacilityDTO suspendFacility(String maCoSo, AdminFacilityDecisionRequestDTO request) {
        String reason = request != null ? safeTrim(request.getLyDoTuChoi()) : "";
        if (reason.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập lý do tạm ngưng cơ sở sân.");
        }

        CoSoSan coSo = coSoSanRepository.findById(maCoSo)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy cơ sở sân: " + maCoSo));

        TaiKhoan admin = resolveAdminAccount(request.getMaAdmin());
        coSo.setTrangThaiDuyet("Tạm ngưng");
        coSo.setLyDoTuChoi(reason);
        coSo.setAdminDuyet(admin);
        CoSoSan saved = coSoSanRepository.save(coSo);

        sendOwnerNotification(
                saved.getChuSan(),
                "Cơ sở sân đã bị tạm ngưng",
                "Cơ sở " + saved.getTenCoSo() + " (" + saved.getMaCoSo() + ") tạm ngưng hoạt động. Lý do: " + reason
        );

        return toFacilityDTO(saved);
    }

    private void sendOwnerNotification(ChuSan chuSan, String title, String content) {
        if (chuSan == null || chuSan.getTaiKhoan() == null) {
            return;
        }
        String safeTitle = title.length() > 150 ? title.substring(0, 150) : title;
        String safeContent = content.length() > 250 ? content.substring(0, 247) + "..." : content;

        ThongBao thongBao = ThongBao.builder()
                .maThongBao("TB-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase())
                .taiKhoan(chuSan.getTaiKhoan())
                .tieuDe(safeTitle)
                .noiDung(safeContent)
                .thoiGian(LocalDateTime.now())
                .daDoc(false)
                .build();
        thongBaoRepository.save(thongBao);
    }

    private TaiKhoan resolveAdminAccount(String maAdmin) {
        if (!safeTrim(maAdmin).isEmpty()) {
            Optional<TaiKhoan> byId = taiKhoanRepository.findById(maAdmin.trim());
            if (byId.isPresent()) {
                return byId.get();
            }
        }
        return taiKhoanRepository.findById(DEFAULT_ADMIN_ID)
                .or(() -> taiKhoanRepository.findFirstByVaiTro_MaVaiTroOrderByMaTaiKhoanAsc(ADMIN_ROLE_CODE))
                .orElse(null);
    }

    private AdminFacilityDTO toFacilityDTO(CoSoSan cs) {
        ChuSan owner = cs.getChuSan();
        PhuongXa px = cs.getPhuongXa();
        TinhThanh tt = px != null ? px.getTinhThanh() : null;

        String cityName = tt != null ? tt.getTenTinhThanh() : "";
        String wardName = px != null ? px.getTenPhuongXa() : "";
        String districtCity = (!wardName.isEmpty() && !cityName.isEmpty())
                ? wardName + ", " + cityName
                : (wardName + cityName);
        String fullAddress = StreamJoin(cs.getDiaChiChiTiet(), wardName, cityName);

        List<SanTheThao> sanList = cs.getDanhSachSan() != null ? cs.getDanhSachSan() : List.of();
        Map<String, Long> sportCounts = sanList.stream()
                .filter(s -> s.getLoaiSan() != null && !safeTrim(s.getLoaiSan().getMonTheThao()).isEmpty())
                .collect(Collectors.groupingBy(
                        s -> s.getLoaiSan().getMonTheThao(),
                        LinkedHashMap::new,
                        Collectors.counting()
                ));

        List<AdminFacilityDTO.SportTagDTO> sportTags = sportCounts.entrySet().stream()
                .map(e -> AdminFacilityDTO.SportTagDTO.builder()
                        .icon(sportIcon(e.getKey()))
                        .label(e.getKey() + " (" + e.getValue() + " sân)")
                        .count(e.getValue())
                        .build())
                .toList();

        String sportSummary = sportTags.isEmpty()
                ? "Chưa cấu hình sân con"
                : sportTags.stream().map(AdminFacilityDTO.SportTagDTO::getLabel).collect(Collectors.joining(" • "));

        List<AdminFacilityDTO.CourtItemDTO> courtItems = sanList.stream()
                .map(s -> AdminFacilityDTO.CourtItemDTO.builder()
                        .maSan(s.getMaSan())
                        .tenSan(s.getTenSan())
                        .loaiSan(s.getLoaiSan() != null ? s.getLoaiSan().getTenLoai() : "")
                        .monTheThao(s.getLoaiSan() != null ? s.getLoaiSan().getMonTheThao() : "")
                        .giaThueThamKhao(s.getGiaThueThamKhao())
                        .trangThai(s.getTrangThai())
                        .build())
                .toList();

        String priceRange = formatPriceRange(sanList);
        String openHours = (cs.getGioMoCua() != null ? cs.getGioMoCua().format(TIME_FMT) : "05:00")
                + " - "
                + (cs.getGioDongCua() != null ? cs.getGioDongCua().format(TIME_FMT) : "23:00");

        String statusKey = mapStatusKey(cs.getTrangThaiDuyet());
        String reviewStageText = switch (statusKey) {
            case "approved" -> "Đã phát hành";
            case "rejected" -> "Yêu cầu bổ sung";
            case "suspended" -> "Đang tạm ngưng";
            default -> "Đang chờ kiểm duyệt";
        };

        return AdminFacilityDTO.builder()
                .id(cs.getMaCoSo())
                .code(cs.getMaCoSo())
                .name(cs.getTenCoSo())
                .status(statusKey)
                .statusLabel(cs.getTrangThaiDuyet())
                .reviewStageText(reviewStageText)
                .ownerId(owner != null ? owner.getMaChuSan() : null)
                .ownerAccountId(owner != null && owner.getTaiKhoan() != null ? owner.getTaiKhoan().getMaTaiKhoan() : null)
                .ownerName(owner != null ? owner.getHoTen() : "Chủ sân")
                .ownerPhone(safeTrim(cs.getSoDienThoai()).isEmpty() && owner != null ? owner.getSoDienThoai() : cs.getSoDienThoai())
                .ownerEmail(owner != null ? owner.getEmail() : "")
                .city(cityName)
                .districtCity(districtCity)
                .fullAddress(fullAddress)
                .openHours(openHours)
                .giayPhepKinhDoanh(cs.getGiayPhepKinhDoanh())
                .hinhAnh(cs.getHinhAnh())
                .lyDoTuChoi(cs.getLyDoTuChoi())
                .adminDuyetName(cs.getAdminDuyet() != null ? cs.getAdminDuyet().getTenDangNhap() : null)
                .courtCount(sanList.size())
                .sportSummary(sportSummary)
                .priceRange(priceRange)
                .registeredSports(sportTags)
                .courts(courtItems)
                .build();
    }

    private boolean matchCity(CoSoSan cs, String cityFilter) {
        if (cityFilter.isEmpty() || cityFilter.equals("all") || cityFilter.equals("tất cả khu vực")) {
            return true;
        }
        String cityName = (cs.getPhuongXa() != null && cs.getPhuongXa().getTinhThanh() != null)
                ? cs.getPhuongXa().getTinhThanh().getTenTinhThanh().toLowerCase()
                : "";
        if (cityFilter.equals("tp.hcm") || cityFilter.equals("hcm")) {
            return cityName.contains("hồ chí minh") || cityName.contains("tp.hcm");
        }
        return cityName.contains(cityFilter);
    }

    private boolean matchSport(CoSoSan cs, String sportFilter) {
        if (sportFilter.isEmpty() || sportFilter.equals("all") || sportFilter.equals("tất cả bộ môn")) {
            return true;
        }
        if (cs.getDanhSachSan() == null) {
            return false;
        }
        return cs.getDanhSachSan().stream()
                .anyMatch(s -> s.getLoaiSan() != null
                        && safeTrim(s.getLoaiSan().getMonTheThao()).toLowerCase().contains(sportFilter));
    }

    private boolean matchKeyword(CoSoSan cs, String kw) {
        if (kw.isEmpty()) return true;
        String ownerName = cs.getChuSan() != null ? safeTrim(cs.getChuSan().getHoTen()).toLowerCase() : "";
        String ownerPhone = cs.getChuSan() != null ? safeTrim(cs.getChuSan().getSoDienThoai()).toLowerCase() : "";
        return safeTrim(cs.getMaCoSo()).toLowerCase().contains(kw)
                || safeTrim(cs.getTenCoSo()).toLowerCase().contains(kw)
                || safeTrim(cs.getDiaChiChiTiet()).toLowerCase().contains(kw)
                || ownerName.contains(kw)
                || ownerPhone.contains(kw);
    }

    private String mapStatusFilter(String status) {
        String s = safeTrim(status).toLowerCase();
        return switch (s) {
            case "", "all" -> null;
            case "pending", "chờ duyệt" -> "Chờ duyệt";
            case "approved", "đã duyệt" -> "Đã duyệt";
            case "rejected", "từ chối" -> "Từ chối";
            case "suspended", "tạm ngưng" -> "Tạm ngưng";
            default -> null;
        };
    }

    private String mapStatusKey(String trangThaiDuyet) {
        String s = safeTrim(trangThaiDuyet);
        if ("Đã duyệt".equalsIgnoreCase(s)) return "approved";
        if ("Từ chối".equalsIgnoreCase(s)) return "rejected";
        if ("Tạm ngưng".equalsIgnoreCase(s)) return "suspended";
        return "pending";
    }

    private String formatPriceRange(List<SanTheThao> sanList) {
        if (sanList == null || sanList.isEmpty()) {
            return "Chưa cấu hình";
        }
        BigDecimal min = sanList.stream()
                .map(SanTheThao::getGiaThueThamKhao)
                .filter(Objects::nonNull)
                .min(Comparator.naturalOrder())
                .orElse(null);
        BigDecimal max = sanList.stream()
                .map(SanTheThao::getGiaThueThamKhao)
                .filter(Objects::nonNull)
                .max(Comparator.naturalOrder())
                .orElse(null);
        if (min == null) {
            return "Chưa cấu hình";
        }
        NumberFormat nf = NumberFormat.getInstance(new Locale("vi", "VN"));
        if (min.compareTo(max) == 0) {
            return nf.format(min) + "đ";
        }
        return nf.format(min) + "đ - " + nf.format(max) + "đ";
    }

    private String sportIcon(String monTheThao) {
        String s = safeTrim(monTheThao).toLowerCase();
        if (s.contains("bóng đá")) return "⚽";
        if (s.contains("cầu lông")) return "🏸";
        if (s.contains("pickleball")) return "🏓";
        if (s.contains("tennis")) return "🎾";
        return "🏟️";
    }

    private String StreamJoin(String... parts) {
        return Arrays.stream(parts)
                .map(this::safeTrim)
                .filter(p -> !p.isEmpty())
                .collect(Collectors.joining(", "));
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }
}
