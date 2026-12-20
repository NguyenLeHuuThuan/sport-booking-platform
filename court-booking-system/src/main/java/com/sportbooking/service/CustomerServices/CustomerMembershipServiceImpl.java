package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CustomerMembershipCardDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipPackageDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipRegisterRequest;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipUsageDTO;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.GoiTheThanhVien;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.TheThanhVien;
import com.sportbooking.repository.DonDatSanRepository;
import com.sportbooking.repository.GoiTheThanhVienRepository;
import com.sportbooking.repository.KhachHangRepository;
import com.sportbooking.repository.TheThanhVienRepository;
import com.sportbooking.service.StaffServices.TrangThaiNghiepVu;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CustomerMembershipServiceImpl implements CustomerMembershipService {

    private static final String PACKAGE_ACTIVE = "Đang mở bán";
    private static final String CARD_EXPIRED = "Hết hạn";
    private static final String CARD_LOCKED = "Đã khóa";
    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");

    private final TheThanhVienRepository theThanhVienRepository;
    private final GoiTheThanhVienRepository goiTheThanhVienRepository;
    private final KhachHangRepository khachHangRepository;
    private final DonDatSanRepository donDatSanRepository;

    private record CardUsageStats(int count, BigDecimal savings) {}

    private Map<String, CardUsageStats> loadCardUsageStats(String maKH) {
        List<DonDatSan> cardBookings = donDatSanRepository
                .findByKhachHang_MaKhachHangAndTheThanhVienIsNotNullOrderByNgayDatDescGioBatDauDesc(maKH);
        Map<String, CardUsageStats> stats = new HashMap<>();
        for (DonDatSan don : cardBookings) {
            if (don.getTheThanhVien() == null || TrangThaiNghiepVu.DON_DA_HUY.equals(don.getTrangThaiDon())) {
                continue;
            }
            String cardId = don.getTheThanhVien().getMaThe();
            BigDecimal discount = don.getTienGiamGia() != null ? don.getTienGiamGia() : BigDecimal.ZERO;
            CardUsageStats prev = stats.getOrDefault(cardId, new CardUsageStats(0, BigDecimal.ZERO));
            stats.put(cardId, new CardUsageStats(prev.count() + 1, prev.savings().add(discount)));
        }
        return stats;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerMembershipCardDTO> getMyMembershipCards(String maKH) {
        if (maKH == null || maKH.isBlank()) {
            return List.of();
        }
        String trimmedMaKH = maKH.trim();
        LocalDate today = LocalDate.now();
        Map<String, CardUsageStats> statsMap = loadCardUsageStats(trimmedMaKH);

        return theThanhVienRepository.findByKhachHang_MaKhachHang(trimmedMaKH).stream()
                .sorted(Comparator
                        .comparing((TheThanhVien t) -> TrangThaiNghiepVu.THE_DANG_HOAT_DONG.equals(t.getTrangThai()) ? 0 : 1)
                        .thenComparing(TheThanhVien::getNgayHetHan, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(card -> {
                    CardUsageStats st = statsMap.getOrDefault(card.getMaThe(), new CardUsageStats(0, BigDecimal.ZERO));
                    return toCardDTO(card, today, st.count(), st.savings());
                })
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerMembershipPackageDTO> getAvailablePackages(String maKH) {
        Set<String> activePackageIds = new HashSet<>();
        if (maKH != null && !maKH.isBlank()) {
            LocalDate today = LocalDate.now();
            theThanhVienRepository.findByKhachHang_MaKhachHang(maKH.trim()).stream()
                    .filter(card -> TrangThaiNghiepVu.THE_DANG_HOAT_DONG.equals(card.getTrangThai()))
                    .filter(card -> card.getNgayHetHan() != null && !card.getNgayHetHan().isBefore(today))
                    .map(card -> card.getGoiThe() != null ? card.getGoiThe().getMaGoiThe() : null)
                    .filter(Objects::nonNull)
                    .forEach(activePackageIds::add);
        }

        return goiTheThanhVienRepository.findAll().stream()
                .filter(pkg -> PACKAGE_ACTIVE.equalsIgnoreCase(pkg.getTrangThai()))
                .filter(pkg -> isFacilityEligible(pkg.getCoSoSan()))
                .sorted(Comparator.comparing(GoiTheThanhVien::getGiaGoi))
                .map(pkg -> toPackageDTO(pkg, activePackageIds.contains(pkg.getMaGoiThe())))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerMembershipUsageDTO> getUsageHistory(String maKH) {
        if (maKH == null || maKH.isBlank()) {
            return List.of();
        }
        return donDatSanRepository
                .findByKhachHang_MaKhachHangAndTheThanhVienIsNotNullOrderByNgayDatDescGioBatDauDesc(maKH.trim())
                .stream()
                .map(don -> {
                    TheThanhVien card = don.getTheThanhVien();
                    GoiTheThanhVien pkg = card != null ? card.getGoiThe() : null;
                    CoSoSan facility = don.getSanTheThao() != null ? don.getSanTheThao().getCoSoSan() : null;
                    return CustomerMembershipUsageDTO.builder()
                            .maDatSan(don.getMaDatSan())
                            .maThe(card != null ? card.getMaThe() : "")
                            .tenGoi(pkg != null ? pkg.getTenGoi() : "Thẻ thành viên")
                            .tenCoSo(facility != null ? facility.getTenCoSo() : "")
                            .tenSan(don.getSanTheThao() != null ? don.getSanTheThao().getTenSan() : "")
                            .ngayDat(don.getNgayDat())
                            .gioBatDau(don.getGioBatDau() != null ? don.getGioBatDau().format(TIME_FMT) : "")
                            .gioKetThuc(don.getGioKetThuc() != null ? don.getGioKetThuc().format(TIME_FMT) : "")
                            .tienGiamGia(don.getTienGiamGia() != null ? don.getTienGiamGia() : BigDecimal.ZERO)
                            .tongThanhToan(don.getTongThanhToan() != null ? don.getTongThanhToan() : BigDecimal.ZERO)
                            .trangThaiDon(don.getTrangThaiDon())
                            .build();
                })
                .toList();
    }

    @Override
    @Transactional
    public CustomerMembershipCardDTO registerPackage(CustomerMembershipRegisterRequest request) {
        String maKH = request != null && request.getMaKhachHang() != null ? request.getMaKhachHang().trim() : "";
        String maGoiThe = request != null && request.getMaGoiThe() != null ? request.getMaGoiThe().trim() : "";

        if (maKH.isEmpty() || maGoiThe.isEmpty()) {
            throw new IllegalArgumentException("Thiếu thông tin khách hàng hoặc gói thẻ thành viên.");
        }

        KhachHang kh = khachHangRepository.findById(maKH)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản khách hàng."));

        GoiTheThanhVien goiThe = goiTheThanhVienRepository.findById(maGoiThe)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy gói thẻ thành viên."));

        if (!PACKAGE_ACTIVE.equalsIgnoreCase(goiThe.getTrangThai())) {
            throw new IllegalArgumentException("Gói thẻ thành viên này hiện đã ngừng phát hành.");
        }
        if (!isFacilityEligible(goiThe.getCoSoSan())) {
            throw new IllegalArgumentException("Cơ sở phát hành gói thẻ này hiện đang tạm ngưng hoạt động.");
        }

        LocalDate today = LocalDate.now();
        boolean alreadyHasActiveSamePackage = theThanhVienRepository.findByKhachHang_MaKhachHang(maKH).stream()
                .anyMatch(card -> card.getGoiThe() != null
                        && maGoiThe.equals(card.getGoiThe().getMaGoiThe())
                        && TrangThaiNghiepVu.THE_DANG_HOAT_DONG.equals(card.getTrangThai())
                        && card.getNgayHetHan() != null
                        && !card.getNgayHetHan().isBefore(today));

        if (alreadyHasActiveSamePackage) {
            throw new IllegalArgumentException("Bạn đang sở hữu gói thẻ này còn hiệu lực. Bạn có thể chọn Gia hạn trực tiếp trên thẻ.");
        }

        String maThe = "THE-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        LocalDate ngayHetHan = today.plusDays(goiThe.getThoiHanNgay());

        TheThanhVien newCard = TheThanhVien.builder()
                .maThe(maThe)
                .khachHang(kh)
                .goiThe(goiThe)
                .ngayKichHoat(today)
                .ngayHetHan(ngayHetHan)
                .diemTichLuy(0)
                .trangThai(TrangThaiNghiepVu.THE_DANG_HOAT_DONG)
                .build();

        TheThanhVien saved = theThanhVienRepository.save(newCard);
        return toCardDTO(saved, today, 0, BigDecimal.ZERO);
    }

    @Override
    @Transactional
    public CustomerMembershipCardDTO renewCard(String maThe, String maKH) {
        String cardId = maThe != null ? maThe.trim() : "";
        String customerId = maKH != null ? maKH.trim() : "";

        if (cardId.isEmpty() || customerId.isEmpty()) {
            throw new IllegalArgumentException("Thiếu mã thẻ hoặc mã khách hàng.");
        }

        TheThanhVien card = theThanhVienRepository.findById(cardId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thẻ thành viên."));

        if (card.getKhachHang() == null || !customerId.equals(card.getKhachHang().getMaKhachHang())) {
            throw new IllegalArgumentException("Bạn không có quyền gia hạn thẻ này.");
        }

        if (CARD_LOCKED.equalsIgnoreCase(card.getTrangThai())) {
            throw new IllegalArgumentException("Thẻ này đã bị khóa, vui lòng liên hệ cơ sở sân.");
        }

        GoiTheThanhVien goiThe = card.getGoiThe();
        if (goiThe == null) {
            throw new IllegalArgumentException("Không tìm thấy thông tin gói thẻ.");
        }

        LocalDate today = LocalDate.now();
        LocalDate baseDate = card.getNgayHetHan() != null && card.getNgayHetHan().isAfter(today)
                ? card.getNgayHetHan()
                : today;

        card.setNgayHetHan(baseDate.plusDays(goiThe.getThoiHanNgay()));
        card.setTrangThai(TrangThaiNghiepVu.THE_DANG_HOAT_DONG);
        card.setDiemTichLuy((card.getDiemTichLuy() != null ? card.getDiemTichLuy() : 0) + 20);

        TheThanhVien saved = theThanhVienRepository.save(card);
        CardUsageStats st = loadCardUsageStats(customerId)
                .getOrDefault(saved.getMaThe(), new CardUsageStats(0, BigDecimal.ZERO));
        return toCardDTO(saved, today, st.count(), st.savings());
    }

    private boolean isFacilityEligible(CoSoSan facility) {
        return facility != null
                && !"Từ chối".equalsIgnoreCase(facility.getTrangThaiDuyet())
                && !"Tạm ngưng".equalsIgnoreCase(facility.getTrangThaiDuyet());
    }

    private CustomerMembershipCardDTO toCardDTO(
            TheThanhVien card,
            LocalDate today,
            int soLanSuDung,
            BigDecimal tongTienTietKiem
    ) {
        GoiTheThanhVien pkg = card.getGoiThe();
        CoSoSan facility = pkg != null ? pkg.getCoSoSan() : null;

        long daysLeft = card.getNgayHetHan() != null
                ? Math.max(0, ChronoUnit.DAYS.between(today, card.getNgayHetHan()))
                : 0;

        String effectiveStatus = card.getTrangThai();
        if (TrangThaiNghiepVu.THE_DANG_HOAT_DONG.equals(effectiveStatus)
                && card.getNgayHetHan() != null
                && card.getNgayHetHan().isBefore(today)) {
            effectiveStatus = CARD_EXPIRED;
        }

        return CustomerMembershipCardDTO.builder()
                .maThe(card.getMaThe())
                .maGoiThe(pkg != null ? pkg.getMaGoiThe() : null)
                .tenGoi(pkg != null ? pkg.getTenGoi() : "Thẻ hội viên")
                .hangThe(pkg != null ? pkg.getHangThe() : "Standard")
                .maCoSo(facility != null ? facility.getMaCoSo() : null)
                .tenCoSo(facility != null ? facility.getTenCoSo() : "")
                .diaChiCoSo(buildAddress(facility))
                .phanTramGiam(pkg != null ? pkg.getPhanTramGiam() : 0)
                .giaGoi(pkg != null ? pkg.getGiaGoi() : null)
                .thoiHanNgay(pkg != null ? pkg.getThoiHanNgay() : null)
                .moTaDacQuyen(pkg != null ? pkg.getMoTaDacQuyen() : "")
                .ngayKichHoat(card.getNgayKichHoat())
                .ngayHetHan(card.getNgayHetHan())
                .soNgayConLai(daysLeft)
                .diemTichLuy(card.getDiemTichLuy() != null ? card.getDiemTichLuy() : 0)
                .trangThai(effectiveStatus)
                .soLanSuDung(soLanSuDung)
                .tongTienTietKiem(tongTienTietKiem != null ? tongTienTietKiem : BigDecimal.ZERO)
                .build();
    }

    private CustomerMembershipPackageDTO toPackageDTO(GoiTheThanhVien pkg, boolean owned) {
        CoSoSan facility = pkg.getCoSoSan();
        return CustomerMembershipPackageDTO.builder()
                .maGoiThe(pkg.getMaGoiThe())
                .maCoSo(facility != null ? facility.getMaCoSo() : null)
                .tenCoSo(facility != null ? facility.getTenCoSo() : "")
                .diaChiCoSo(buildAddress(facility))
                .tenGoi(pkg.getTenGoi())
                .hangThe(pkg.getHangThe())
                .giaGoi(pkg.getGiaGoi())
                .thoiHanNgay(pkg.getThoiHanNgay())
                .phanTramGiam(pkg.getPhanTramGiam())
                .moTaDacQuyen(pkg.getMoTaDacQuyen())
                .trangThai(pkg.getTrangThai())
                .daSoHuu(owned)
                .build();
    }

    private String buildAddress(CoSoSan facility) {
        if (facility == null) return "";
        List<String> parts = new ArrayList<>();
        if (facility.getDiaChiChiTiet() != null && !facility.getDiaChiChiTiet().isBlank()) {
            parts.add(facility.getDiaChiChiTiet());
        }
        if (facility.getPhuongXa() != null) {
            parts.add(facility.getPhuongXa().getTenPhuongXa());
            if (facility.getPhuongXa().getTinhThanh() != null) {
                parts.add(facility.getPhuongXa().getTinhThanh().getTenTinhThanh());
            }
        }
        return String.join(", ", parts);
    }
}
