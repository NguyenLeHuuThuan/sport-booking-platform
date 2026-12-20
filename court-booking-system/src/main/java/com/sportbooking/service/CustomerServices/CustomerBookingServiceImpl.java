package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.*;
import com.sportbooking.model.*;
import com.sportbooking.repository.*;
import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import com.sportbooking.service.StaffServices.GiaDatSanCalculator;
import com.sportbooking.service.StaffServices.TrangThaiNghiepVu;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CustomerBookingServiceImpl implements CustomerBookingService {

    private static final DateTimeFormatter TIME_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter DATE_ID_FMT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter DATETIME_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");

    private final SanTheThaoRepository sanTheThaoRepository;
    private final DonDatSanRepository donDatSanRepository;
    private final KhachHangRepository khachHangRepository;
    private final BangGiaKhungGioRepository bangGiaKhungGioRepository;
    private final TheThanhVienRepository theThanhVienRepository;
    private final GiaDatSanCalculator giaDatSanCalculator;

    @Override
    @Transactional(readOnly = true)
    public List<CustomerFacilityDTO> getFacilitiesWithCourts() {
        List<SanTheThao> activeCourts = sanTheThaoRepository.findAllActiveCourts();

        Map<String, List<SanTheThao>> courtsByFacility = new LinkedHashMap<>();
        for (SanTheThao court : activeCourts) {
            if (court.getCoSoSan() == null) continue;
            String trangThaiDuyet = court.getCoSoSan().getTrangThaiDuyet();
            if ("Từ chối".equalsIgnoreCase(trangThaiDuyet) || "Tạm ngưng".equalsIgnoreCase(trangThaiDuyet)) {
                continue;
            }
            courtsByFacility
                    .computeIfAbsent(court.getCoSoSan().getMaCoSo(), k -> new ArrayList<>())
                    .add(court);
        }

        List<CustomerFacilityDTO> result = new ArrayList<>();
        for (Map.Entry<String, List<SanTheThao>> entry : courtsByFacility.entrySet()) {
            List<SanTheThao> courtList = entry.getValue();
            CoSoSan facility = courtList.get(0).getCoSoSan();

            String fullAddress = buildFullAddress(facility);
            List<DanhSachSanDTO> courtDtos = courtList.stream()
                    .map(court -> DanhSachSanDTO.builder()
                            .id(court.getMaSan())
                            .name(court.getTenSan())
                            .sportType(court.getLoaiSan() != null ? court.getLoaiSan().getMonTheThao() : "Khác")
                            .facilityName(facility.getTenCoSo())
                            .address(fullAddress)
                            .price(court.getGiaThueThamKhao())
                            .status(court.getTrangThai())
                            .image(court.getHinhAnh())
                            .amentities(court.getMoTa() != null && !court.getMoTa().isBlank()
                                    ? List.of(court.getMoTa())
                                    : List.of("Tiêu chuẩn thi đấu"))
                            .build())
                    .toList();

            result.add(CustomerFacilityDTO.builder()
                    .maCoSo(facility.getMaCoSo())
                    .tenCoSo(facility.getTenCoSo())
                    .diaChi(fullAddress)
                    .soDienThoai(facility.getSoDienThoai())
                    .gioMoCua(facility.getGioMoCua() != null ? facility.getGioMoCua().format(TIME_FMT) : "05:00")
                    .gioDongCua(facility.getGioDongCua() != null ? facility.getGioDongCua().format(TIME_FMT) : "23:00")
                    .hinhAnh(facility.getHinhAnh())
                    .courts(courtDtos)
                    .build());
        }

        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerBookedSlotDTO> getBookedSlots(String maSan, LocalDate ngayDat) {
        if (maSan == null || maSan.isBlank() || ngayDat == null) {
            return List.of();
        }
        return donDatSanRepository.findActiveBySanAndDate(maSan.trim(), ngayDat).stream()
                .sorted(Comparator.comparing(DonDatSan::getGioBatDau))
                .map(don -> CustomerBookedSlotDTO.builder()
                        .maDatSan(don.getMaDatSan())
                        .gioBatDau(don.getGioBatDau().format(TIME_FMT))
                        .gioKetThuc(don.getGioKetThuc().format(TIME_FMT))
                        .trangThaiDon(don.getTrangThaiDon())
                        .build())
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerBookingQuoteDTO calculateQuote(CustomerBookingQuoteRequest request) {
        SanTheThao san = validateAndGetCourt(request.getMaSan(), request.getNgayDat(), request.getGioBatDau(), request.getGioKetThuc());
        KhachHang kh = request.getMaKhachHang() != null && !request.getMaKhachHang().isBlank()
                ? khachHangRepository.findById(request.getMaKhachHang().trim()).orElse(null)
                : null;

        PricingResult pricing = computePricing(san, kh, request.getNgayDat(), request.getGioBatDau(), request.getGioKetThuc());
        return CustomerBookingQuoteDTO.builder()
                .tongTienGoc(pricing.tongTienGoc())
                .tienGiamGia(pricing.tienGiamGia())
                .tongThanhToan(pricing.tongThanhToan())
                .soPhut(pricing.soPhut())
                .tenTheThanhVien(pricing.theThanhVien() != null && pricing.theThanhVien().getGoiThe() != null
                        ? pricing.theThanhVien().getGoiThe().getTenGoi()
                        : null)
                .phanTramGiam(pricing.phanTramGiam())
                .build();
    }

    @Override
    @Transactional
    public CustomerBookingResponseDTO createBooking(CustomerBookingCreateRequest request) {
        if (request.getMaKhachHang() == null || request.getMaKhachHang().isBlank()) {
            throw new IllegalArgumentException("Vui lòng đăng nhập tài khoản khách hàng trước khi đặt sân.");
        }

        KhachHang khachHang = khachHangRepository.findById(request.getMaKhachHang().trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thông tin khách hàng."));

        SanTheThao san = validateAndGetCourt(
                request.getMaSan(),
                request.getNgayDat(),
                request.getGioBatDau(),
                request.getGioKetThuc()
        );

        // Kiểm tra trùng khung giờ với các đơn hiện có chưa bị hủy
        List<DonDatSan> existingBookings = donDatSanRepository.findActiveBySanAndDate(
                san.getMaSan(),
                request.getNgayDat()
        );
        for (DonDatSan existing : existingBookings) {
            boolean overlap = request.getGioBatDau().isBefore(existing.getGioKetThuc())
                    && request.getGioKetThuc().isAfter(existing.getGioBatDau());
            if (overlap) {
                throw new IllegalArgumentException(
                        "Khung giờ " + existing.getGioBatDau().format(TIME_FMT)
                                + " - " + existing.getGioKetThuc().format(TIME_FMT)
                                + " đã có người đặt. Vui lòng chọn giờ khác."
                );
            }
        }

        PricingResult pricing = computePricing(
                san,
                khachHang,
                request.getNgayDat(),
                request.getGioBatDau(),
                request.getGioKetThuc()
        );

        String phuongThucTT = request.getPhuongThucTT() != null && !request.getPhuongThucTT().isBlank()
                ? request.getPhuongThucTT().trim()
                : TrangThaiNghiepVu.PTTT_MAC_DINH;

        String methodLower = phuongThucTT.toLowerCase(Locale.ROOT);
        boolean isPayLater = methodLower.contains("trả sau") || methodLower.contains("tại quầy");

        String trangThaiDon = isPayLater
                ? TrangThaiNghiepVu.DON_CHO_THANH_TOAN_TAI_QUAY
                : TrangThaiNghiepVu.DON_CHO_THANH_TOAN;
        String trangThaiTT = TrangThaiNghiepVu.HD_CHO_THANH_TOAN;
        LocalDateTime hetHanGiuCho = LocalDateTime.now().plusMinutes(15);

        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 4).toUpperCase();
        String datePart = request.getNgayDat().format(DATE_ID_FMT);
        String maDatSan = "SHB-" + datePart + "-" + suffix;   // 17 ký tự (<= 20)
        String maHoaDon = "HD-" + datePart + "-" + suffix;    // 16 ký tự (<= 20)

        DonDatSan don = DonDatSan.builder()
                .maDatSan(maDatSan)
                .khachHang(khachHang)
                .nhanVienTao(null)
                .sanTheThao(san)
                .khuyenMai(null)
                .theThanhVien(pricing.theThanhVien())
                .ngayDat(request.getNgayDat())
                .gioBatDau(request.getGioBatDau())
                .gioKetThuc(request.getGioKetThuc())
                .thoiGianHetHanGiuCho(hetHanGiuCho)
                .maQRCheckIn("QR-" + maDatSan)
                .tongTienGoc(pricing.tongTienGoc())
                .tienGiamGia(pricing.tienGiamGia())
                .tongThanhToan(pricing.tongThanhToan())
                .ghiChu(request.getGhiChu() != null && !request.getGhiChu().isBlank() ? request.getGhiChu().trim() : null)
                .trangThaiDon(trangThaiDon)
                .build();

        // Chưa xử lý cổng giao dịch thật, chỉ tạo hóa đơn kèm trạng thái thanh toán ban đầu
        HoaDon hoaDon = HoaDon.builder()
                .maHoaDon(maHoaDon)
                .donDatSan(don)
                .tongTien(pricing.tongThanhToan())
                .phuongThucTT(phuongThucTT)
                .maGiaoDich(null)
                .ngayThanhToan(null)
                .trangThaiTT(trangThaiTT)
                .build();
        don.setHoaDon(hoaDon);

        DonDatSan saved = donDatSanRepository.save(don);
        return toResponseDTO(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<CustomerBookingResponseDTO> getCustomerBookings(String maKH) {
        if (maKH == null || maKH.isBlank()) {
            return List.of();
        }
        return donDatSanRepository.findByKhachHang_MaKhachHangOrderByNgayDatDescGioBatDauDesc(maKH.trim())
                .stream()
                .map(this::toResponseDTO)
                .toList();
    }

    @Override
    @Transactional
    public CustomerBookingResponseDTO payBooking(String maDatSan, String maKH, String phuongThucTT) {
        DonDatSan don = findOwnedBooking(maDatSan, maKH);
        String status = don.getTrangThaiDon();
        if (TrangThaiNghiepVu.DON_DA_HUY.equals(status)) {
            throw new IllegalArgumentException("Đơn đặt sân này đã bị hủy, không thể thanh toán.");
        }
        if (TrangThaiNghiepVu.DON_DA_HOAN_THANH.equals(status) || TrangThaiNghiepVu.DON_DA_THANH_TOAN.equals(status)) {
            throw new IllegalArgumentException("Đơn đặt sân này đã được thanh toán trước đó.");
        }

        HoaDon hoaDon = don.getHoaDon();
        if (hoaDon != null) {
            if (phuongThucTT != null && !phuongThucTT.isBlank()) {
                hoaDon.setPhuongThucTT(phuongThucTT.trim());
            }
            hoaDon.setTrangThaiTT(TrangThaiNghiepVu.HD_DA_THANH_TOAN);
            hoaDon.setNgayThanhToan(LocalDateTime.now());
            if (hoaDon.getMaGiaoDich() == null || hoaDon.getMaGiaoDich().isBlank()) {
                hoaDon.setMaGiaoDich("GD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase());
            }
        }
        don.setTrangThaiDon(TrangThaiNghiepVu.DON_DA_THANH_TOAN);
        DonDatSan saved = donDatSanRepository.save(don);
        return toResponseDTO(saved);
    }

    @Override
    @Transactional
    public CustomerBookingResponseDTO cancelBooking(String maDatSan, String maKH) {
        DonDatSan don = findOwnedBooking(maDatSan, maKH);
        String status = don.getTrangThaiDon();
        if (TrangThaiNghiepVu.DON_DA_HUY.equals(status)) {
            throw new IllegalArgumentException("Đơn đặt sân này đã được hủy trước đó.");
        }
        if (TrangThaiNghiepVu.DON_DA_HOAN_THANH.equals(status) || TrangThaiNghiepVu.DON_DANG_SU_DUNG.equals(status)) {
            throw new IllegalArgumentException("Không thể hủy đơn đang sử dụng hoặc đã hoàn thành.");
        }

        don.setTrangThaiDon(TrangThaiNghiepVu.DON_DA_HUY);
        HoaDon hoaDon = don.getHoaDon();
        if (hoaDon != null && TrangThaiNghiepVu.HD_DA_THANH_TOAN.equals(hoaDon.getTrangThaiTT())) {
            hoaDon.setTrangThaiTT(TrangThaiNghiepVu.HD_DA_HOAN_TIEN);
        }
        DonDatSan saved = donDatSanRepository.save(don);
        return toResponseDTO(saved);
    }

    private DonDatSan findOwnedBooking(String maDatSan, String maKH) {
        String bookingId = maDatSan != null ? maDatSan.trim() : "";
        String customerId = maKH != null ? maKH.trim() : "";
        if (bookingId.isEmpty() || customerId.isEmpty()) {
            throw new IllegalArgumentException("Thiếu mã đơn đặt sân hoặc mã khách hàng.");
        }
        DonDatSan don = donDatSanRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn đặt sân."));
        if (don.getKhachHang() == null || !customerId.equals(don.getKhachHang().getMaKhachHang())) {
            throw new IllegalArgumentException("Bạn không có quyền thao tác trên đơn đặt sân này.");
        }
        return don;
    }

    private SanTheThao validateAndGetCourt(String maSan, LocalDate ngayDat, LocalTime gioBatDau, LocalTime gioKetThuc) {
        if (maSan == null || maSan.isBlank()) {
            throw new IllegalArgumentException("Vui lòng chọn sân thể thao.");
        }
        if (ngayDat == null || gioBatDau == null || gioKetThuc == null) {
            throw new IllegalArgumentException("Vui lòng chọn đầy đủ ngày đặt, giờ bắt đầu và giờ kết thúc.");
        }
        if (ngayDat.isBefore(LocalDate.now())) {
            throw new IllegalArgumentException("Ngày đặt sân không được nhỏ hơn ngày hôm nay.");
        }
        if (!gioKetThuc.isAfter(gioBatDau)) {
            throw new IllegalArgumentException("Giờ kết thúc phải lớn hơn giờ bắt đầu.");
        }

        SanTheThao san = sanTheThaoRepository.findById(maSan.trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân thể thao."));

        if (TrangThaiNghiepVu.SAN_BAO_TRI.equalsIgnoreCase(san.getTrangThai())) {
            throw new IllegalArgumentException("Sân này hiện đang bảo trì, không thể đặt.");
        }

        CoSoSan facility = san.getCoSoSan();
        if (facility != null) {
            LocalTime moCua = facility.getGioMoCua() != null ? facility.getGioMoCua() : LocalTime.of(5, 0);
            LocalTime dongCua = facility.getGioDongCua() != null ? facility.getGioDongCua() : LocalTime.of(23, 0);
            if (gioBatDau.isBefore(moCua) || gioKetThuc.isAfter(dongCua)) {
                throw new IllegalArgumentException(
                        "Khung giờ đặt phải nằm trong giờ hoạt động của cơ sở ("
                                + moCua.format(TIME_FMT) + " - " + dongCua.format(TIME_FMT) + ")."
                );
            }
        }

        return san;
    }

    private record PricingResult(
            BigDecimal tongTienGoc,
            BigDecimal tienGiamGia,
            BigDecimal tongThanhToan,
            int soPhut,
            TheThanhVien theThanhVien,
            int phanTramGiam
    ) {}

    private PricingResult computePricing(SanTheThao san, KhachHang kh, LocalDate ngayDat, LocalTime gioBatDau, LocalTime gioKetThuc) {
        List<BangGiaKhungGio> bangGia = bangGiaKhungGioRepository.findBySanTheThao_MaSan(san.getMaSan());
        GiaDatSanCalculator.KetQuaTienGoc ketQuaGoc = giaDatSanCalculator.tinhTienGoc(
                san.getGiaThueThamKhao(),
                bangGia,
                ngayDat,
                gioBatDau,
                gioKetThuc
        );

        BigDecimal tongTienGoc = ketQuaGoc.tongTien();
        TheThanhVien activeCard = null;
        int phanTramGiam = 0;

        if (kh != null && san.getCoSoSan() != null) {
            String maCoSo = san.getCoSoSan().getMaCoSo();
            activeCard = theThanhVienRepository.findByKhachHang_MaKhachHang(kh.getMaKhachHang()).stream()
                    .filter(the -> TrangThaiNghiepVu.THE_DANG_HOAT_DONG.equals(the.getTrangThai()))
                    .filter(the -> the.getGoiThe() != null && the.getGoiThe().getCoSoSan() != null
                            && maCoSo.equals(the.getGoiThe().getCoSoSan().getMaCoSo()))
                    .filter(the -> !ngayDat.isBefore(the.getNgayKichHoat()) && !ngayDat.isAfter(the.getNgayHetHan()))
                    .max(Comparator.comparingInt(the -> the.getGoiThe().getPhanTramGiam()))
                    .orElse(null);

            if (activeCard != null && activeCard.getGoiThe() != null) {
                phanTramGiam = activeCard.getGoiThe().getPhanTramGiam();
            }
        }

        BigDecimal tienGiamGia = phanTramGiam > 0
                ? giaDatSanCalculator.tinhGiamTheThanhVien(tongTienGoc, phanTramGiam)
                : BigDecimal.ZERO;

        BigDecimal tongThanhToan = tongTienGoc.subtract(tienGiamGia).max(BigDecimal.ZERO);
        return new PricingResult(tongTienGoc, tienGiamGia, tongThanhToan, ketQuaGoc.soPhut(), activeCard, phanTramGiam);
    }

    private CustomerBookingResponseDTO toResponseDTO(DonDatSan don) {
        SanTheThao san = don.getSanTheThao();
        CoSoSan facility = san != null ? san.getCoSoSan() : null;
        LoaiSan loaiSan = san != null ? san.getLoaiSan() : null;
        HoaDon hoaDon = don.getHoaDon();
        KhachHang kh = don.getKhachHang();

        String sport = loaiSan != null ? loaiSan.getMonTheThao() : "Thể thao";
        String statusKey = mapUiStatus(don.getTrangThaiDon());
        long minutes = java.time.Duration.between(don.getGioBatDau(), don.getGioKetThuc()).toMinutes();

        String maTaiKhoanChuSan = (facility != null && facility.getChuSan() != null && facility.getChuSan().getTaiKhoan() != null)
                ? facility.getChuSan().getTaiKhoan().getMaTaiKhoan()
                : null;

        return CustomerBookingResponseDTO.builder()
                .id(don.getMaDatSan())
                .code(don.getMaDatSan())
                .maSan(san != null ? san.getMaSan() : null)
                .maCoSo(facility != null ? facility.getMaCoSo() : null)
                .maTaiKhoanChuSan(maTaiKhoanChuSan)
                .maHoaDon(hoaDon != null ? hoaDon.getMaHoaDon() : null)
                .maQRCheckIn(don.getMaQRCheckIn())
                .status(statusKey)
                .statusText(don.getTrangThaiDon())
                .paymentStatusText(hoaDon != null ? hoaDon.getTrangThaiTT() : TrangThaiNghiepVu.HD_CHO_THANH_TOAN)
                .paymentMethod(hoaDon != null ? hoaDon.getPhuongThucTT() : TrangThaiNghiepVu.PTTT_MAC_DINH)
                .sportCategory(sport)
                .sportIcon(mapSportIcon(sport))
                .courtName(san != null ? san.getTenSan() : "")
                .facilityName(facility != null ? facility.getTenCoSo() : "")
                .subCourtInfo(san != null && loaiSan != null ? san.getTenSan() + " • " + loaiSan.getTenLoai() : "")
                .address(buildFullAddress(facility))
                .image(san != null ? san.getHinhAnh() : null)
                .timeSlot(don.getGioBatDau().format(TIME_FMT) + " - " + don.getGioKetThuc().format(TIME_FMT))
                .dateText(don.getNgayDat().format(DATE_FMT))
                .fullDate("Ngày " + don.getNgayDat().format(DATE_FMT))
                .durationNote("Thời lượng: " + formatDuration(minutes))
                .customerName(kh != null ? kh.getHoTen() : "")
                .customerPhone(kh != null ? kh.getSoDienThoai() : "")
                .customerEmail(kh != null ? kh.getEmail() : "")
                .basePrice(formatCurrency(don.getTongTienGoc()))
                .discount("-" + formatCurrency(don.getTienGiamGia()))
                .totalPrice(formatCurrency(don.getTongThanhToan()))
                .tongTienGoc(don.getTongTienGoc())
                .tienGiamGia(don.getTienGiamGia())
                .tongThanhToan(don.getTongThanhToan())
                .codeBadge(TrangThaiNghiepVu.DON_DA_HUY.equals(don.getTrangThaiDon()) ? "ĐÃ HỦY" : "HỢP LỆ")
                .readyBadge(TrangThaiNghiepVu.DON_DA_THANH_TOAN.equals(don.getTrangThaiDon()) ? "Sẵn sàng check-in" : null)
                .paidAt(hoaDon != null && hoaDon.getNgayThanhToan() != null
                        ? "Thanh toán lúc " + hoaDon.getNgayThanhToan().format(DATETIME_FMT)
                        : null)
                .ghiChu(don.getGhiChu())
                .build();
    }

    private String mapUiStatus(String trangThaiDon) {
        if (trangThaiDon == null) return "pending";
        return switch (trangThaiDon) {
            case TrangThaiNghiepVu.DON_DA_THANH_TOAN, TrangThaiNghiepVu.DON_DANG_SU_DUNG -> "confirmed";
            case TrangThaiNghiepVu.DON_DA_HOAN_THANH -> "completed";
            case TrangThaiNghiepVu.DON_DA_HUY -> "cancelled";
            default -> "pending";
        };
    }

    private String mapSportIcon(String sport) {
        if (sport == null) return "🏅";
        String lower = sport.toLowerCase(Locale.ROOT);
        if (lower.contains("bóng đá")) return "⚽";
        if (lower.contains("cầu lông")) return "🏸";
        if (lower.contains("pickleball")) return "🏓";
        if (lower.contains("tennis")) return "🎾";
        return "🏅";
    }

    private String formatDuration(long minutes) {
        long hours = minutes / 60;
        long mins = minutes % 60;
        if (hours > 0 && mins > 0) return hours + " giờ " + mins + " phút";
        if (hours > 0) return hours + " giờ";
        return mins + " phút";
    }

    private String formatCurrency(BigDecimal amount) {
        BigDecimal safe = amount != null ? amount : BigDecimal.ZERO;
        NumberFormat nf = NumberFormat.getInstance(Locale.forLanguageTag("vi-VN"));
        return nf.format(safe) + "đ";
    }

    private String buildFullAddress(CoSoSan facility) {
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
