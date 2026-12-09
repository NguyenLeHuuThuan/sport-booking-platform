package com.sportbooking.service;

import com.sportbooking.dto.owner.*;
import com.sportbooking.exception.OwnerException;
import com.sportbooking.model.*;
import com.sportbooking.repository.*;
import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Triển khai nghiệp vụ điều hành cơ sở sân thể thao cho phân hệ Chủ sân.
 */
@Service
public class OwnerServiceImpl implements OwnerService {

    private static final DateTimeFormatter HHMM = DateTimeFormatter.ofPattern("HH:mm");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^0\\d{9}$");
    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");
    private static final Pattern VOUCHER_CODE_PATTERN = Pattern.compile("^[A-Z0-9]{4,20}$");

    private static final List<String> COURT_TYPE_KEYS = List.of("san7", "san5", "caulong", "pickleball");
    private static final LocalTime[] BAND_STARTS = {
            LocalTime.of(6, 0),
            LocalTime.of(10, 30),
            LocalTime.of(14, 0),
            LocalTime.of(17, 0),
            LocalTime.of(22, 0)
    };
    private static final LocalTime[] BAND_ENDS = {
            LocalTime.of(10, 30),
            LocalTime.of(14, 0),
            LocalTime.of(17, 0),
            LocalTime.of(22, 0),
            LocalTime.of(23, 59)
    };

    private static final Map<String, List<Integer>> DEFAULT_WEEKDAY_PRICES = Map.of(
            "san7", List.of(350, 400, 450, 650, 400),
            "san5", List.of(250, 300, 300, 450, 280),
            "caulong", List.of(100, 120, 150, 180, 110),
            "pickleball", List.of(150, 180, 180, 250, 160)
    );
    private static final Map<String, List<Integer>> DEFAULT_WEEKEND_PRICES = Map.of(
            "san7", List.of(450, 500, 550, 750, 500),
            "san5", List.of(300, 350, 380, 520, 320),
            "caulong", List.of(130, 150, 180, 220, 140),
            "pickleball", List.of(180, 220, 220, 300, 200)
    );

    private final CoSoSanRepository coSoSanRepository;
    private final SanTheThaoRepository sanTheThaoRepository;
    private final LoaiSanRepository loaiSanRepository;
    private final DonDatSanRepository donDatSanRepository;
    private final BangGiaKhungGioRepository bangGiaKhungGioRepository;
    private final KhuyenMaiRepository khuyenMaiRepository;
    private final GoiTheThanhVienRepository goiTheThanhVienRepository;
    private final TheThanhVienRepository theThanhVienRepository;
    private final DanhGiaRepository danhGiaRepository;
    private final BaiDangCongDongRepository baiDangCongDongRepository;
    private final NhanVienRepository nhanVienRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final VaiTroRepository vaiTroRepository;
    private final ThongBaoRepository thongBaoRepository;
    private final TinNhanRepository tinNhanRepository;
    private final Clock clock;

    @Autowired
    public OwnerServiceImpl(
            CoSoSanRepository coSoSanRepository,
            SanTheThaoRepository sanTheThaoRepository,
            LoaiSanRepository loaiSanRepository,
            DonDatSanRepository donDatSanRepository,
            BangGiaKhungGioRepository bangGiaKhungGioRepository,
            KhuyenMaiRepository khuyenMaiRepository,
            GoiTheThanhVienRepository goiTheThanhVienRepository,
            TheThanhVienRepository theThanhVienRepository,
            DanhGiaRepository danhGiaRepository,
            BaiDangCongDongRepository baiDangCongDongRepository,
            NhanVienRepository nhanVienRepository,
            TaiKhoanRepository taiKhoanRepository,
            VaiTroRepository vaiTroRepository,
            ThongBaoRepository thongBaoRepository,
            TinNhanRepository tinNhanRepository
    ) {
        this(
                coSoSanRepository,
                sanTheThaoRepository,
                loaiSanRepository,
                donDatSanRepository,
                bangGiaKhungGioRepository,
                khuyenMaiRepository,
                goiTheThanhVienRepository,
                theThanhVienRepository,
                danhGiaRepository,
                baiDangCongDongRepository,
                nhanVienRepository,
                taiKhoanRepository,
                vaiTroRepository,
                thongBaoRepository,
                tinNhanRepository,
                Clock.systemDefaultZone()
        );
    }

    OwnerServiceImpl(
            CoSoSanRepository coSoSanRepository,
            SanTheThaoRepository sanTheThaoRepository,
            LoaiSanRepository loaiSanRepository,
            DonDatSanRepository donDatSanRepository,
            BangGiaKhungGioRepository bangGiaKhungGioRepository,
            KhuyenMaiRepository khuyenMaiRepository,
            GoiTheThanhVienRepository goiTheThanhVienRepository,
            TheThanhVienRepository theThanhVienRepository,
            DanhGiaRepository danhGiaRepository,
            BaiDangCongDongRepository baiDangCongDongRepository,
            NhanVienRepository nhanVienRepository,
            TaiKhoanRepository taiKhoanRepository,
            VaiTroRepository vaiTroRepository,
            ThongBaoRepository thongBaoRepository,
            TinNhanRepository tinNhanRepository,
            Clock clock
    ) {
        this.coSoSanRepository = coSoSanRepository;
        this.sanTheThaoRepository = sanTheThaoRepository;
        this.loaiSanRepository = loaiSanRepository;
        this.donDatSanRepository = donDatSanRepository;
        this.bangGiaKhungGioRepository = bangGiaKhungGioRepository;
        this.khuyenMaiRepository = khuyenMaiRepository;
        this.goiTheThanhVienRepository = goiTheThanhVienRepository;
        this.theThanhVienRepository = theThanhVienRepository;
        this.danhGiaRepository = danhGiaRepository;
        this.baiDangCongDongRepository = baiDangCongDongRepository;
        this.nhanVienRepository = nhanVienRepository;
        this.taiKhoanRepository = taiKhoanRepository;
        this.vaiTroRepository = vaiTroRepository;
        this.thongBaoRepository = thongBaoRepository;
        this.tinNhanRepository = tinNhanRepository;
        this.clock = clock;
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getOverview(String maChuSan, String maCoSo) {
        CoSoSan coSo = resolveFacilityOptional(maChuSan, maCoSo);
        if (coSo == null) {
            return Map.of();
        }

        String facilityId = coSo.getMaCoSo();
        LocalDate today = LocalDate.now(clock);
        LocalDate monthStart = today.withDayOfMonth(1);

        List<SanTheThao> sanList = sanTheThaoRepository.findAll().stream()
                .filter(s -> s.getCoSoSan() != null && facilityId.equals(s.getCoSoSan().getMaCoSo()))
                .toList();

        List<DonDatSan> bookings = donDatSanRepository
                .findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDatDescGioBatDauDesc(facilityId);
        List<DanhGia> reviews = danhGiaRepository
                .findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDanhGiaDesc(facilityId);
        List<BangGiaKhungGio> priceRows = bangGiaKhungGioRepository.findBySanTheThao_CoSoSan_MaCoSo(facilityId);

        double openHoursPerDay = calculateOperatingHours(coSo.getGioMoCua(), coSo.getGioDongCua());
        int daysElapsed = Math.max(1, today.getDayOfMonth());

        List<Map<String, Object>> courtDtos = sanList.stream()
                .map(s -> buildCourtDto(s, bookings, reviews, monthStart, openHoursPerDay * daysElapsed))
                .toList();

        List<Map<String, Object>> txDtos = bookings.stream()
                .map(this::buildTransactionDto)
                .toList();

        List<Map<String, Object>> voucherDtos = khuyenMaiRepository.findByCoSoSan_MaCoSo(facilityId).stream()
                .map(km -> buildVoucherDto(km, bookings, monthStart, today))
                .toList();

        List<GoiTheThanhVien> pkgEntities = goiTheThanhVienRepository.findByCoSoSan_MaCoSo(facilityId);
        List<TheThanhVien> memberEntities = theThanhVienRepository.findByGoiThe_CoSoSan_MaCoSo(facilityId);

        List<Map<String, Object>> packageDtos = pkgEntities.stream()
                .map(pkg -> buildPackageDto(pkg, memberEntities, monthStart))
                .toList();

        List<Map<String, Object>> memberDtos = memberEntities.stream()
                .map(this::buildMemberDto)
                .toList();

        List<Map<String, Object>> reviewDtos = reviews.stream()
                .map(this::buildReviewDto)
                .toList();

        String ownerAccountId = coSo.getChuSan() != null && coSo.getChuSan().getTaiKhoan() != null
                ? coSo.getChuSan().getTaiKhoan().getMaTaiKhoan()
                : null;

        List<Map<String, Object>> postDtos = baiDangCongDongRepository.findAllByOrderByNgayDangDesc().stream()
                .filter(bd -> ownerAccountId == null
                        || (bd.getTaiKhoanDang() != null && ownerAccountId.equals(bd.getTaiKhoanDang().getMaTaiKhoan())))
                .map(this::buildPostDto)
                .toList();

        List<Map<String, Object>> staffDtos = nhanVienRepository.findByCoSoSan_MaCoSo(facilityId).stream()
                .map(this::buildStaffDto)
                .toList();

        List<Map<String, Object>> notificationDtos = ownerAccountId == null
                ? List.of()
                : thongBaoRepository.findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(ownerAccountId).stream()
                        .map(this::buildNotificationDto)
                        .toList();

        Map<String, Object> facilityDto = buildFacilityDto(coSo);
        Map<String, Object> openingDto = new LinkedHashMap<>();
        openingDto.put("open", formatOpeningTime(coSo.getGioMoCua(), "06:00"));
        openingDto.put("close", formatClosingTime(coSo.getGioDongCua(), "23:30"));
        openingDto.put("slotMinutes", 90);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("facility", facilityDto);
        res.put("opening", openingDto);
        res.put("prices", buildPriceMatrix(sanList, priceRows));
        res.put("courts", courtDtos);
        res.put("transactions", txDtos);
        res.put("vouchers", voucherDtos);
        res.put("packages", packageDtos);
        res.put("members", memberDtos);
        res.put("reviews", reviewDtos);
        res.put("posts", postDtos);
        res.put("staffAccounts", staffDtos);
        res.put("notifications", notificationDtos);
        return res;
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> createCourt(CreateCourtRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin tạo sân.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());
        String name = safeTrim(request.getName());
        if (name.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên sân.");
        }
        if (name.length() > 100) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên sân không được vượt quá 100 ký tự.");
        }

        boolean duplicateName = sanTheThaoRepository.findAll().stream()
                .anyMatch(s -> s.getCoSoSan() != null
                        && coSo.getMaCoSo().equals(s.getCoSoSan().getMaCoSo())
                        && name.equalsIgnoreCase(safeTrim(s.getTenSan())));
        if (duplicateName) {
            throw new OwnerException(HttpStatus.CONFLICT, "Tên sân này đã tồn tại trong cơ sở.");
        }

        BigDecimal price = request.getPrice() != null ? request.getPrice() : new BigDecimal("250000");
        if (price.compareTo(BigDecimal.ZERO) < 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Giá thuê sân không được âm.");
        }

        LoaiSan loai = findLoaiSanByTypeKey(request.getType());
        if (loai == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Không tìm thấy loại sân hợp lệ trong hệ thống.");
        }

        String maSan = generateUniqueId("SAN-", id -> sanTheThaoRepository.existsById(id));
        String description = safeTrim(request.getDescription());
        if (description.length() > 255) {
            description = description.substring(0, 255);
        }

        SanTheThao san = SanTheThao.builder()
                .maSan(maSan)
                .coSoSan(coSo)
                .loaiSan(loai)
                .tenSan(name)
                .giaThueThamKhao(price)
                .moTa(description)
                .trangThai("Trống")
                .build();
        sanTheThaoRepository.save(san);

        return Map.of(
                "id", maSan,
                "name", name,
                "type", mapCourtTypeKey(loai),
                "price", price.longValue(),
                "status", "hoat_dong"
        );
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> updateCourt(String id, UpdateCourtRequest request) {
        SanTheThao san = sanTheThaoRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy sân thể thao."));
        if (request != null) {
            verifyFacilityOwnership(san.getCoSoSan(), request.getMaChuSan(), request.getMaCoSo());

            if (request.getName() != null) {
                String name = safeTrim(request.getName());
                if (name.isEmpty()) {
                    throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên sân không được để trống.");
                }
                if (name.length() > 100) {
                    throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên sân không được vượt quá 100 ký tự.");
                }
                String facilityId = san.getCoSoSan() != null ? san.getCoSoSan().getMaCoSo() : null;
                boolean duplicate = facilityId != null && sanTheThaoRepository.findAll().stream()
                        .anyMatch(other -> !san.getMaSan().equals(other.getMaSan())
                                && other.getCoSoSan() != null
                                && facilityId.equals(other.getCoSoSan().getMaCoSo())
                                && name.equalsIgnoreCase(safeTrim(other.getTenSan())));
                if (duplicate) {
                    throw new OwnerException(HttpStatus.CONFLICT, "Tên sân này đã tồn tại trong cơ sở.");
                }
                san.setTenSan(name);
            }

            if (request.getDescription() != null) {
                String desc = safeTrim(request.getDescription());
                san.setMoTa(desc.length() > 255 ? desc.substring(0, 255) : desc);
            }

            if (request.getPrice() != null) {
                if (request.getPrice().compareTo(BigDecimal.ZERO) < 0) {
                    throw new OwnerException(HttpStatus.BAD_REQUEST, "Giá thuê sân không được âm.");
                }
                san.setGiaThueThamKhao(request.getPrice());
            }

            if (request.getStatus() != null) {
                String st = safeTrim(request.getStatus());
                san.setTrangThai("tam_ngung".equals(st) || "Bảo trì".equalsIgnoreCase(st) ? "Bảo trì" : "Trống");
            }
        }

        sanTheThaoRepository.save(san);
        return Map.of(
                "id", san.getMaSan(),
                "name", san.getTenSan(),
                "status", "Bảo trì".equals(san.getTrangThai()) ? "tam_ngung" : "hoat_dong",
                "trangThai", san.getTrangThai()
        );
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> savePrices(SavePricesRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu dữ liệu bảng giá.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());
        String facilityId = coSo.getMaCoSo();

        Map<String, List<BigDecimal>> weekday = request.getWeekday() != null ? request.getWeekday() : Map.of();
        Map<String, List<BigDecimal>> weekend = request.getWeekend() != null ? request.getWeekend() : Map.of();
        validatePriceTable(weekday);
        validatePriceTable(weekend);

        List<SanTheThao> facilityCourts = sanTheThaoRepository.findAll().stream()
                .filter(s -> s.getCoSoSan() != null && facilityId.equals(s.getCoSoSan().getMaCoSo()))
                .toList();

        int updatedRows = 0;
        for (SanTheThao san : facilityCourts) {
            String typeKey = mapCourtTypeKey(san.getLoaiSan());
            List<BigDecimal> wdRow = weekday.get(typeKey);
            List<BigDecimal> weRow = weekend.get(typeKey);
            if (wdRow == null && weRow == null) {
                continue;
            }

            List<BangGiaKhungGio> existing = bangGiaKhungGioRepository.findBySanTheThao_MaSan(san.getMaSan());
            if (!existing.isEmpty()) {
                bangGiaKhungGioRepository.deleteAll(existing);
                bangGiaKhungGioRepository.flush();
            }

            List<BangGiaKhungGio> toSave = new ArrayList<>();
            if (wdRow != null) {
                for (int i = 0; i < Math.min(BAND_STARTS.length, wdRow.size()); i++) {
                    toSave.add(buildPriceEntity(san, i, i == 3 ? "Giờ vàng" : "Ngày thường", wdRow.get(i)));
                }
            }
            if (weRow != null) {
                for (int i = 0; i < Math.min(BAND_STARTS.length, weRow.size()); i++) {
                    toSave.add(buildPriceEntity(san, i, "Cuối tuần", weRow.get(i)));
                }
            }
            bangGiaKhungGioRepository.saveAll(toSave);
            updatedRows += toSave.size();
        }

        return Map.of(
                "saved", true,
                "updatedRows", updatedRows,
                "message", "Đã lưu bảng giá khung giờ xuống cơ sở dữ liệu."
        );
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> saveOpening(SaveOpeningRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin giờ mở cửa.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());

        LocalTime openTime = parseTimeStrict(request.getOpen(), "Giờ mở cửa");
        LocalTime closeTime = parseClosingTimeStrict(request.getClose());
        if (!closeTime.isAfter(openTime)) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Giờ đóng cửa phải sau giờ mở cửa.");
        }

        coSo.setGioMoCua(openTime);
        coSo.setGioDongCua(closeTime);
        coSoSanRepository.save(coSo);

        return Map.of(
                "open", formatOpeningTime(openTime, "06:00"),
                "close", formatClosingTime(closeTime, "23:30"),
                "slotMinutes", request.getSlotMinutes() != null ? request.getSlotMinutes() : 90,
                "message", "Đã cập nhật giờ mở cửa cơ sở."
        );
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> createVoucher(CreateVoucherRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu dữ liệu voucher.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());

        String code = safeTrim(request.getCode()).toUpperCase(Locale.ROOT);
        if (!VOUCHER_CODE_PATTERN.matcher(code).matches()) {
            throw new OwnerException(
                    HttpStatus.BAD_REQUEST,
                    "Mã voucher phải gồm 4 - 20 ký tự chữ in hoa hoặc số, không dấu."
            );
        }
        if (khuyenMaiRepository.findByMaCodeIgnoreCase(code).isPresent()) {
            throw new OwnerException(HttpStatus.CONFLICT, "Mã voucher này đã tồn tại trong hệ thống.");
        }

        String title = safeTrim(request.getTitle());
        if (title.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên chương trình khuyến mãi.");
        }
        if (title.length() > 100) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên chương trình không được vượt quá 100 ký tự.");
        }

        boolean isPercent = "percent".equalsIgnoreCase(safeTrim(request.getType()));
        BigDecimal value = request.getValue() != null ? request.getValue() : BigDecimal.ZERO;
        if (value.compareTo(BigDecimal.ZERO) <= 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Giá trị giảm phải lớn hơn 0.");
        }
        if (isPercent && value.compareTo(new BigDecimal("90")) > 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Mức giảm theo phần trăm tối đa là 90%.");
        }

        BigDecimal maxDiscount = isPercent
                ? (request.getMaxDiscount() != null && request.getMaxDiscount().compareTo(BigDecimal.ZERO) >= 0
                        ? request.getMaxDiscount() : new BigDecimal("50000"))
                : value;
        BigDecimal minOrder = request.getMinOrder() != null ? request.getMinOrder() : BigDecimal.ZERO;
        if (minOrder.compareTo(BigDecimal.ZERO) < 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Giá trị đơn tối thiểu không được âm.");
        }

        int limit = request.getLimit() != null ? request.getLimit() : 100;
        if (limit <= 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Số lượt sử dụng tối đa phải lớn hơn 0.");
        }

        ZoneId zone = clock.getZone();
        LocalDate start = request.getStartAt() != null
                ? Instant.ofEpochMilli(request.getStartAt()).atZone(zone).toLocalDate()
                : LocalDate.now(clock);
        LocalDate end = request.getEndAt() != null
                ? Instant.ofEpochMilli(request.getEndAt()).atZone(zone).toLocalDate()
                : start.plusDays(30);
        if (end.isBefore(start)) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Ngày kết thúc phải sau hoặc bằng ngày bắt đầu.");
        }

        TaiKhoan creator = resolveFacilityOwnerAccount(coSo);
        String maKm = generateUniqueId("KM-", id -> khuyenMaiRepository.existsById(id));

        KhuyenMai km = KhuyenMai.builder()
                .maKhuyenMai(maKm)
                .coSoSan(coSo)
                .taiKhoanTao(creator)
                .maCode(code)
                .tenChuongTrinh(title)
                .phamViApDung("Theo cơ sở")
                .loaiGiamGia(isPercent ? "Phần trăm" : "Tiền mặt")
                .giaTriGiam(value)
                .giamToiDa(maxDiscount)
                .donToiThieu(minOrder)
                .ngayBatDau(start)
                .ngayKetThuc(end)
                .soLuotToiDa(limit)
                .soLuotDaDung(0)
                .trangThai("Đang áp dụng")
                .build();
        khuyenMaiRepository.save(km);

        return Map.of("id", km.getMaKhuyenMai(), "code", km.getMaCode(), "status", "Đang áp dụng");
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> toggleVoucher(String code) {
        KhuyenMai km = khuyenMaiRepository.findByMaCodeIgnoreCase(safeTrim(code))
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy voucher."));
        km.setTrangThai("Tạm dừng".equals(km.getTrangThai()) ? "Đang áp dụng" : "Tạm dừng");
        khuyenMaiRepository.save(km);
        return Map.of("code", km.getMaCode(), "trangThai", km.getTrangThai());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> deleteVoucher(String code) {
        KhuyenMai km = khuyenMaiRepository.findByMaCodeIgnoreCase(safeTrim(code))
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy voucher."));
        try {
            khuyenMaiRepository.delete(km);
            khuyenMaiRepository.flush();
            return Map.of("deleted", true, "code", km.getMaCode());
        } catch (DataIntegrityViolationException ex) {
            km.setTrangThai("Tạm dừng");
            khuyenMaiRepository.save(km);
            return Map.of(
                    "deleted", false,
                    "paused", true,
                    "code", km.getMaCode(),
                    "message", "Voucher đã phát sinh đơn đặt nên đã chuyển sang trạng thái Tạm dừng."
            );
        }
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> createPackage(CreatePackageRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin gói thẻ.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());

        String name = safeTrim(request.getName());
        if (name.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tên gói thẻ thành viên.");
        }
        if (name.length() > 100) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên gói thẻ không được vượt quá 100 ký tự.");
        }

        BigDecimal price = request.getPrice() != null ? request.getPrice() : new BigDecimal("1000000");
        if (price.compareTo(BigDecimal.ZERO) < 0) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Giá gói thẻ không được âm.");
        }

        int validityDays = request.getValidityDays() != null ? request.getValidityDays() : 30;
        if (validityDays <= 0 || validityDays > 3650) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thời hạn gói thẻ phải lớn hơn 0 ngày.");
        }

        // CHK_GoiThe_PhanTram trong SQL yêu cầu PhanTramGiam BETWEEN 1 AND 50
        int rawDiscount = request.getDiscount() != null ? request.getDiscount() : 10;
        int discount = rawDiscount < 1 ? 10 : Math.min(rawDiscount, 50);

        String tierRaw = safeTrim(request.getTier()).toLowerCase(Locale.ROOT);
        String hangThe = switch (tierRaw) {
            case "vang", "gold" -> "Gold";
            case "kim_cuong", "diamond" -> "Diamond";
            default -> "Silver";
        };

        String benefits = request.getBenefits() != null
                ? String.join(", ", request.getBenefits().stream().map(this::safeTrim).filter(s -> !s.isEmpty()).toList())
                : "";

        String maGoi = generateUniqueId("PK-", id -> goiTheThanhVienRepository.existsById(id));
        GoiTheThanhVien pkg = GoiTheThanhVien.builder()
                .maGoiThe(maGoi)
                .coSoSan(coSo)
                .tenGoi(name)
                .hangThe(hangThe)
                .giaGoi(price)
                .thoiHanNgay(validityDays)
                .phanTramGiam(discount)
                .moTaDacQuyen(benefits)
                .trangThai("Đang mở bán")
                .build();
        goiTheThanhVienRepository.save(pkg);

        return Map.of("id", pkg.getMaGoiThe(), "name", pkg.getTenGoi(), "onSale", true);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> togglePackage(String id) {
        GoiTheThanhVien pkg = goiTheThanhVienRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy gói thẻ thành viên."));
        pkg.setTrangThai("Đang mở bán".equals(pkg.getTrangThai()) ? "Ngừng phát hành" : "Đang mở bán");
        goiTheThanhVienRepository.save(pkg);
        return Map.of("id", pkg.getMaGoiThe(), "trangThai", pkg.getTrangThai(), "onSale", "Đang mở bán".equals(pkg.getTrangThai()));
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> renewMember(String id) {
        TheThanhVien tv = theThanhVienRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy thẻ hội viên."));
        LocalDate today = LocalDate.now(clock);
        LocalDate base = tv.getNgayHetHan() != null && tv.getNgayHetHan().isAfter(today)
                ? tv.getNgayHetHan()
                : today;
        int days = tv.getGoiThe() != null && tv.getGoiThe().getThoiHanNgay() != null
                ? tv.getGoiThe().getThoiHanNgay()
                : 30;
        tv.setNgayHetHan(base.plusDays(days));
        tv.setTrangThai("Đang hoạt động");
        theThanhVienRepository.save(tv);
        return Map.of("id", tv.getMaThe(), "ngayHetHan", tv.getNgayHetHan().toString());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> replyReview(String id, ReplyReviewRequest request) {
        DanhGia dg = danhGiaRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy đánh giá."));
        if (request != null) {
            verifyFacilityOwnership(
                    dg.getSanTheThao() != null ? dg.getSanTheThao().getCoSoSan() : null,
                    request.getMaChuSan(),
                    request.getMaCoSo()
            );
        }

        String text = safeTrim(request != null ? request.getText() : null);
        if (text.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập nội dung phản hồi.");
        }
        if (text.length() > 255) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Nội dung phản hồi không được vượt quá 255 ký tự.");
        }

        dg.setPhanHoiChuSan(text);
        dg.setNgayPhanHoi(LocalDateTime.now(clock));
        danhGiaRepository.save(dg);
        return Map.of("id", dg.getMaDanhGia(), "reply", text);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> reportReview(String id) {
        DanhGia dg = danhGiaRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy đánh giá."));
        dg.setTrangThai("Đã ẩn");
        danhGiaRepository.save(dg);
        return Map.of("id", dg.getMaDanhGia(), "trangThai", dg.getTrangThai());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> createPost(CreatePostRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin bài đăng.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());

        String title = safeTrim(request.getTitle());
        String content = safeTrim(request.getContent());
        if (title.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập tiêu đề bài đăng.");
        }
        if (title.length() > 200) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Tiêu đề bài đăng không được vượt quá 200 ký tự.");
        }
        if (content.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập nội dung bài đăng.");
        }

        TaiKhoan author = resolveFacilityOwnerAccount(coSo);
        String loaiBaiDang = switch (safeTrim(request.getType())) {
            case "ghep_tran" -> "Tìm đối giao lưu";
            case "giai_dau" -> "Giải đấu";
            case "khuyen_mai" -> "Khuyến mãi";
            default -> "Thông báo";
        };
        String sport = safeTrim(request.getSport());
        if (sport.isEmpty()) {
            sport = resolvePrimarySport(coSo.getMaCoSo());
        }

        String maBai = generateUniqueId("BD-", id -> baiDangCongDongRepository.existsById(id));
        BaiDangCongDong bd = BaiDangCongDong.builder()
                .maBaiDang(maBai)
                .taiKhoanDang(author)
                .loaiBaiDang(loaiBaiDang)
                .tieuDe(title)
                .monTheThao(sport.length() > 50 ? sport.substring(0, 50) : sport)
                .soLuongCanTuyen(2)
                .noiDung(content)
                .ngayDang(LocalDateTime.now(clock))
                .trangThai("Đang tìm đối")
                .build();
        baiDangCongDongRepository.save(bd);

        return Map.of("id", bd.getMaBaiDang(), "status", "da_dang");
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> removePost(String id) {
        BaiDangCongDong bd = baiDangCongDongRepository.findById(id)
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy bài đăng."));
        bd.setTrangThai("Đã hủy");
        baiDangCongDongRepository.save(bd);
        return Map.of("id", bd.getMaBaiDang(), "trangThai", bd.getTrangThai());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> updateFacility(UpdateFacilityRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin cập nhật cơ sở.");
        }
        String facilityId = !safeTrim(request.getMaCoSo()).isEmpty() ? request.getMaCoSo() : request.getId();
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), facilityId);

        if (request.getName() != null) {
            String name = safeTrim(request.getName());
            if (name.isEmpty()) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên cơ sở không được để trống.");
            }
            if (name.length() > 150) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Tên cơ sở không được vượt quá 150 ký tự.");
            }
            coSo.setTenCoSo(name);
        }

        if (request.getAddress() != null) {
            String address = safeTrim(request.getAddress());
            if (address.isEmpty()) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Địa chỉ cơ sở không được để trống.");
            }
            if (address.length() > 255) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Địa chỉ cơ sở không được vượt quá 255 ký tự.");
            }
            coSo.setDiaChiChiTiet(address);
        }

        String rawPhone = request.getPhone() != null ? request.getPhone() : request.getHotline();
        if (rawPhone != null) {
            String phone = rawPhone.replaceAll("\\s+", "").trim();
            if (phone.isEmpty() || phone.length() > 15) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Số điện thoại cơ sở không hợp lệ (tối đa 15 ký tự).");
            }
            coSo.setSoDienThoai(phone);
        }

        if (request.getOpen() != null || request.getClose() != null) {
            LocalTime nextOpen = request.getOpen() != null
                    ? parseTimeStrict(request.getOpen(), "Giờ mở cửa")
                    : coSo.getGioMoCua();
            LocalTime nextClose = request.getClose() != null
                    ? parseClosingTimeStrict(request.getClose())
                    : coSo.getGioDongCua();
            if (!nextClose.isAfter(nextOpen)) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Giờ đóng cửa phải sau giờ mở cửa.");
            }
            coSo.setGioMoCua(nextOpen);
            coSo.setGioDongCua(nextClose);
        }

        coSoSanRepository.save(coSo);
        return buildFacilityDto(coSo);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> createStaff(CreateStaffRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu thông tin tạo nhân viên.");
        }
        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());

        String name = safeTrim(request.getName());
        String phone = normalizePhone(request.getPhone());
        if (name.isEmpty() || name.length() > 100) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Họ tên nhân viên không hợp lệ (1 - 100 ký tự).");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            throw new OwnerException(
                    HttpStatus.BAD_REQUEST,
                    "Số điện thoại nhân viên không hợp lệ (cần gồm 10 chữ số, bắt đầu bằng 0)."
            );
        }
        if (nhanVienRepository.findBySoDienThoai(phone).isPresent()) {
            throw new OwnerException(HttpStatus.CONFLICT, "Số điện thoại này đã được dùng cho nhân viên khác.");
        }

        String email = safeTrim(request.getEmail()).toLowerCase(Locale.ROOT);
        if (email.isEmpty()) {
            email = "nv." + phone + "@sportslot.vn";
        } else if (!EMAIL_PATTERN.matcher(email).matches()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Email nhân viên không hợp lệ.");
        }
        if (email.length() > 50) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Email nhân viên không được vượt quá 50 ký tự.");
        }
        if (taiKhoanRepository.existsByTenDangNhapIgnoreCase(email)
                || nhanVienRepository.findByEmailIgnoreCase(email).isPresent()) {
            throw new OwnerException(HttpStatus.CONFLICT, "Email nhân viên này đã tồn tại trong hệ thống.");
        }

        String rawPassword = safeTrim(request.getPassword());
        if (!rawPassword.isEmpty() && rawPassword.length() < 8) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Mật khẩu nhân viên phải có tối thiểu 8 ký tự.");
        }
        String passwordToHash = rawPassword.isEmpty() ? "123456" : rawPassword;

        VaiTro staffRole = vaiTroRepository.findById("VT_NHANVIEN")
                .orElseThrow(() -> new IllegalStateException("Không tìm thấy vai trò VT_NHANVIEN trong CSDL."));

        String maTaiKhoan = generateUniqueId("STF-", id -> taiKhoanRepository.existsById(id));
        String maNhanVien = generateUniqueId("NV-", id -> nhanVienRepository.existsById(id));

        TaiKhoan tk = TaiKhoan.builder()
                .maTaiKhoan(maTaiKhoan)
                .vaiTro(staffRole)
                .tenDangNhap(email)
                .matKhau(sha256(passwordToHash))
                .trangThai("Đang mở")
                .ngayThamGia(LocalDateTime.now(clock))
                .build();
        taiKhoanRepository.save(tk);

        String shift = safeTrim(request.getShift());
        if (shift.isEmpty()) {
            shift = "Ca sáng (06:00 - 14:00)";
        }
        String roleLabel = safeTrim(request.getRole());
        if (roleLabel.isEmpty()) {
            roleLabel = "Lễ tân điều phối";
        }

        NhanVien nv = NhanVien.builder()
                .maNhanVien(maNhanVien)
                .taiKhoan(tk)
                .coSoSan(coSo)
                .hoTen(name)
                .soDienThoai(phone)
                .email(email)
                .caTruc(shift.length() > 50 ? shift.substring(0, 50) : shift)
                .phanQuyen(roleLabel.length() > 100 ? roleLabel.substring(0, 100) : roleLabel)
                .build();
        nhanVienRepository.save(nv);

        Map<String, Object> res = new LinkedHashMap<>();
        res.put("code", nv.getMaNhanVien());
        res.put("email", email);
        res.put("active", true);
        return res;
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> toggleStaffActive(String code) {
        NhanVien nv = nhanVienRepository.findById(safeTrim(code))
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy nhân viên."));
        TaiKhoan tk = nv.getTaiKhoan();
        if (tk == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Nhân viên chưa có tài khoản đăng nhập.");
        }
        boolean nextActive = "Đã khóa".equalsIgnoreCase(tk.getTrangThai());
        tk.setTrangThai(nextActive ? "Đang mở" : "Đã khóa");
        taiKhoanRepository.save(tk);
        return Map.of("code", nv.getMaNhanVien(), "active", nextActive, "status", tk.getTrangThai());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> markNotificationRead(String id) {
        ThongBao tb = thongBaoRepository.findById(safeTrim(id))
                .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo."));
        tb.setDaDoc(true);
        thongBaoRepository.save(tb);
        return Map.of("id", tb.getMaThongBao(), "read", true);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> markAllNotificationsRead(String maChuSan, String maCoSo) {
        CoSoSan coSo = resolveFacility(maChuSan, maCoSo);
        TaiKhoan ownerAccount = resolveFacilityOwnerAccount(coSo);
        List<ThongBao> list = thongBaoRepository.findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(ownerAccount.getMaTaiKhoan());
        int updated = 0;
        for (ThongBao tb : list) {
            if (!Boolean.TRUE.equals(tb.getDaDoc())) {
                tb.setDaDoc(true);
                updated++;
            }
        }
        if (updated > 0) {
            thongBaoRepository.saveAll(list);
        }
        return Map.of("updated", updated);
    }

    /** {@inheritDoc} */
    @Override
    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMessages(String maChuSan, String maCoSo) {
        CoSoSan coSo = resolveFacility(maChuSan, maCoSo);
        TaiKhoan ownerAccount = resolveFacilityOwnerAccount(coSo);
        TaiKhoan adminAccount = resolveAdminAccount();

        return tinNhanRepository.findConversationBetween(ownerAccount.getMaTaiKhoan(), adminAccount.getMaTaiKhoan())
                .stream()
                .map(msg -> buildMessageDto(msg, ownerAccount.getMaTaiKhoan()))
                .toList();
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> sendMessage(SendOwnerMessageRequest request) {
        if (request == null) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Thiếu nội dung tin nhắn.");
        }
        String text = safeTrim(request.getText());
        if (text.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, "Vui lòng nhập nội dung tin nhắn.");
        }

        CoSoSan coSo = resolveFacility(request.getMaChuSan(), request.getMaCoSo());
        TaiKhoan ownerAccount = resolveFacilityOwnerAccount(coSo);
        TaiKhoan adminAccount = resolveAdminAccount();

        String topic = safeTrim(request.getTopic());
        String fullContent = topic.isEmpty() ? text : "[" + topic + "] " + text;

        String maTinNhan = generateUniqueId("MSG-", id -> tinNhanRepository.existsById(id));
        TinNhan message = TinNhan.builder()
                .maTinNhan(maTinNhan)
                .nguoiGui(ownerAccount)
                .nguoiNhan(adminAccount)
                .noiDung(fullContent)
                .tepDinhKem(safeTrim(request.getAttachment()).isEmpty() ? null : safeTrim(request.getAttachment()))
                .thoiGianGui(LocalDateTime.now(clock))
                .trangThaiDoc(false)
                .build();
        tinNhanRepository.save(message);

        return buildMessageDto(message, ownerAccount.getMaTaiKhoan());
    }

    /** {@inheritDoc} */
    @Override
    @Transactional
    public Map<String, Object> markMessagesRead(String maChuSan, String maCoSo) {
        CoSoSan coSo = resolveFacility(maChuSan, maCoSo);
        TaiKhoan ownerAccount = resolveFacilityOwnerAccount(coSo);
        TaiKhoan adminAccount = resolveAdminAccount();

        List<TinNhan> messages = tinNhanRepository.findConversationBetween(
                ownerAccount.getMaTaiKhoan(),
                adminAccount.getMaTaiKhoan()
        );
        int updated = 0;
        for (TinNhan msg : messages) {
            if (msg.getNguoiNhan() != null
                    && ownerAccount.getMaTaiKhoan().equals(msg.getNguoiNhan().getMaTaiKhoan())
                    && !Boolean.TRUE.equals(msg.getTrangThaiDoc())) {
                msg.setTrangThaiDoc(true);
                updated++;
            }
        }
        if (updated > 0) {
            tinNhanRepository.saveAll(messages);
        }
        return Map.of("updated", updated);
    }

    // ==================== HELPER METHODS ====================

    private CoSoSan resolveFacility(String maChuSan, String maCoSo) {
        CoSoSan coSo = resolveFacilityOptional(maChuSan, maCoSo);
        if (coSo == null) {
            throw new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy cơ sở sân thể thao.");
        }
        return coSo;
    }

    private CoSoSan resolveFacilityOptional(String maChuSan, String maCoSo) {
        String facilityId = safeTrim(maCoSo);
        String ownerId = safeTrim(maChuSan);

        if (!facilityId.isEmpty()) {
            CoSoSan coSo = coSoSanRepository.findById(facilityId)
                    .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy cơ sở sân."));
            if (!ownerId.isEmpty() && (coSo.getChuSan() == null || !ownerId.equals(coSo.getChuSan().getMaChuSan()))) {
                throw new OwnerException(HttpStatus.FORBIDDEN, "Bạn không có quyền thao tác trên cơ sở này.");
            }
            return coSo;
        }

        if (!ownerId.isEmpty()) {
            List<CoSoSan> list = coSoSanRepository.findByChuSan_MaChuSan(ownerId);
            if (list.isEmpty()) {
                return null;
            }
            return list.get(0);
        }

        return coSoSanRepository.findAll().stream().findFirst().orElse(null);
    }

    private void verifyFacilityOwnership(CoSoSan coSo, String maChuSan, String maCoSo) {
        if (coSo == null) {
            return;
        }
        String facilityId = safeTrim(maCoSo);
        String ownerId = safeTrim(maChuSan);
        if (!facilityId.isEmpty() && !facilityId.equals(coSo.getMaCoSo())) {
            throw new OwnerException(HttpStatus.FORBIDDEN, "Dữ liệu này không thuộc cơ sở của bạn.");
        }
        if (!ownerId.isEmpty() && (coSo.getChuSan() == null || !ownerId.equals(coSo.getChuSan().getMaChuSan()))) {
            throw new OwnerException(HttpStatus.FORBIDDEN, "Bạn không có quyền chỉnh sửa dữ liệu của cơ sở khác.");
        }
    }

    private TaiKhoan resolveFacilityOwnerAccount(CoSoSan coSo) {
        if (coSo.getChuSan() != null && coSo.getChuSan().getTaiKhoan() != null) {
            return coSo.getChuSan().getTaiKhoan();
        }
        return taiKhoanRepository.findById("OWN-101")
                .orElseGet(() -> taiKhoanRepository.findAll().stream()
                        .findFirst()
                        .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản chủ sân.")));
    }

    private TaiKhoan resolveAdminAccount() {
        return taiKhoanRepository.findById("ADMIN-001")
                .orElseGet(() -> taiKhoanRepository.findAll().stream()
                        .filter(tk -> tk.getVaiTro() != null && "VT_ADMIN".equalsIgnoreCase(tk.getVaiTro().getMaVaiTro()))
                        .findFirst()
                        .orElseThrow(() -> new OwnerException(HttpStatus.NOT_FOUND, "Không tìm thấy tài khoản Quản trị viên.")));
    }

    private Map<String, Object> buildFacilityDto(CoSoSan coSo) {
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", coSo.getMaCoSo());
        dto.put("name", coSo.getTenCoSo());
        dto.put("address", coSo.getDiaChiChiTiet());
        dto.put("phone", coSo.getSoDienThoai());
        dto.put("hotline", coSo.getSoDienThoai());
        dto.put("email", coSo.getChuSan() != null ? coSo.getChuSan().getEmail() : "");
        dto.put("open", formatOpeningTime(coSo.getGioMoCua(), "06:00"));
        dto.put("close", formatClosingTime(coSo.getGioDongCua(), "23:30"));
        return dto;
    }

    private Map<String, Object> buildCourtDto(
            SanTheThao san,
            List<DonDatSan> bookings,
            List<DanhGia> reviews,
            LocalDate monthStart,
            double totalAvailableHours
    ) {
        double revMillions = bookings.stream()
                .filter(b -> b.getSanTheThao() != null
                        && san.getMaSan().equals(b.getSanTheThao().getMaSan())
                        && !"Đã hủy".equals(b.getTrangThaiDon()))
                .mapToDouble(b -> b.getTongThanhToan() != null ? b.getTongThanhToan().doubleValue() / 1_000_000.0 : 0.0)
                .sum();

        double bookedHoursThisMonth = bookings.stream()
                .filter(b -> b.getSanTheThao() != null
                        && san.getMaSan().equals(b.getSanTheThao().getMaSan())
                        && !"Đã hủy".equals(b.getTrangThaiDon())
                        && b.getNgayDat() != null
                        && !b.getNgayDat().isBefore(monthStart)
                        && b.getGioBatDau() != null
                        && b.getGioKetThuc() != null)
                .mapToDouble(b -> Math.max(0.0, Duration.between(b.getGioBatDau(), b.getGioKetThuc()).toMinutes() / 60.0))
                .sum();

        int occupancy = totalAvailableHours > 0
                ? (int) Math.min(100, Math.round((bookedHoursThisMonth / totalAvailableHours) * 100.0))
                : 0;

        List<DanhGia> courtReviews = reviews.stream()
                .filter(r -> r.getSanTheThao() != null
                        && san.getMaSan().equals(r.getSanTheThao().getMaSan())
                        && !"Đã ẩn".equals(r.getTrangThai()))
                .toList();
        Double avgRating = courtReviews.isEmpty()
                ? null
                : Math.round(courtReviews.stream().mapToInt(DanhGia::getSoSao).average().orElse(0.0) * 10.0) / 10.0;

        String typeKey = mapCourtTypeKey(san.getLoaiSan());
        String statusKey = "Bảo trì".equals(san.getTrangThai()) ? "tam_ngung" : "hoat_dong";

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", san.getMaSan());
        dto.put("name", san.getTenSan());
        dto.put("type", typeKey);
        dto.put("surface", san.getLoaiSan() != null ? san.getLoaiSan().getTenLoai() : "Tiêu chuẩn");
        dto.put("capacity", "san7".equals(typeKey) ? 14 : ("san5".equals(typeKey) ? 10 : 4));
        dto.put("amenities", List.of("Đèn LED", "Bãi gửi xe", "Phòng thay đồ"));
        dto.put("rating", avgRating);
        dto.put("reviewCount", courtReviews.size());
        dto.put("occupancy", occupancy);
        dto.put("revenue", Math.round(revMillions * 100.0) / 100.0);
        dto.put("price", san.getGiaThueThamKhao() != null ? san.getGiaThueThamKhao().longValue() : 250000L);
        dto.put("status", statusKey);
        dto.put("description", san.getMoTa() != null ? san.getMoTa() : "");
        return dto;
    }

    private Map<String, Object> buildTransactionDto(DonDatSan b) {
        HoaDon hd = b.getHoaDon();
        String paymentKey = mapPaymentKey(b, hd);
        long dateEpoch = b.getNgayDat() != null
                ? b.getNgayDat().atStartOfDay(clock.getZone()).toInstant().toEpochMilli()
                : clock.instant().toEpochMilli();

        Map<String, Object> t = new LinkedHashMap<>();
        t.put("id", b.getMaDatSan());
        t.put("code", "#" + b.getMaDatSan());
        t.put("customer", b.getKhachHang() != null ? b.getKhachHang().getHoTen() : "Khách lẻ");
        t.put("phone", b.getKhachHang() != null ? b.getKhachHang().getSoDienThoai() : "");
        t.put("court", b.getSanTheThao() != null ? b.getSanTheThao().getTenSan() : "");
        t.put("sport", b.getSanTheThao() != null ? mapSportKey(b.getSanTheThao().getLoaiSan()) : "bong_da");
        t.put("amount", b.getTongThanhToan() != null ? b.getTongThanhToan().longValue() : 0L);
        t.put("payment", paymentKey);
        t.put("method", hd != null ? hd.getPhuongThucTT() : "Tiền mặt");
        t.put("source", b.getNhanVienTao() != null ? "tai_quay" : "web");
        t.put("cancelled", "Đã hủy".equals(b.getTrangThaiDon()));
        t.put("date", dateEpoch);
        t.put("start", b.getGioBatDau() != null ? b.getGioBatDau().format(HHMM) : "18:00");
        t.put("end", b.getGioKetThuc() != null ? b.getGioKetThuc().format(HHMM) : "19:30");
        t.put("createdAt", dateEpoch);
        return t;
    }

    private String mapPaymentKey(DonDatSan b, HoaDon hd) {
        if ("Đã hủy".equals(b.getTrangThaiDon()) || (hd != null && "Đã hoàn tiền".equals(hd.getTrangThaiTT()))) {
            return "hoan_tien";
        }
        if (b.getTheThanhVien() != null) {
            return "the_thanh_vien";
        }
        String method = hd != null && hd.getPhuongThucTT() != null
                ? hd.getPhuongThucTT().toLowerCase(Locale.ROOT)
                : "";
        boolean paid = (hd != null && "Đã thanh toán".equals(hd.getTrangThaiTT()))
                || "Đã thanh toán".equals(b.getTrangThaiDon())
                || "Đang sử dụng".equals(b.getTrangThaiDon())
                || "Đã hoàn thành".equals(b.getTrangThaiDon());

        if (paid) {
            if (method.contains("momo")) return "momo";
            if (method.contains("vietqr") || method.contains("vnpay") || method.contains("chuyển khoản")) return "vietqr";
            if (method.contains("tiền mặt") || method.contains("quầy")) return "tai_quay";
            return "coc_100";
        }
        if ("Chờ thanh toán tại quầy".equals(b.getTrangThaiDon())
                || method.contains("tiền mặt")
                || method.contains("quầy")) {
            return "tai_quay";
        }
        return "cho_tt";
    }

    private Map<String, Object> buildVoucherDto(KhuyenMai km, List<DonDatSan> bookings, LocalDate monthStart, LocalDate today) {
        String status = switch (safeTrim(km.getTrangThai())) {
            case "Tạm dừng" -> "tam_dung";
            case "Hết hạn", "Hết lượt" -> "het_han";
            default -> {
                if (km.getNgayKetThuc() != null && km.getNgayKetThuc().isBefore(today)) yield "het_han";
                if (km.getNgayBatDau() != null && km.getNgayBatDau().isAfter(today)) yield "len_lich";
                yield "dang_chay";
            }
        };

        List<DonDatSan> usedInMonth = bookings.stream()
                .filter(b -> b.getKhuyenMai() != null
                        && km.getMaKhuyenMai().equals(b.getKhuyenMai().getMaKhuyenMai())
                        && !"Đã hủy".equals(b.getTrangThaiDon())
                        && b.getNgayDat() != null
                        && !b.getNgayDat().isBefore(monthStart))
                .toList();

        double revenueMillions = usedInMonth.stream()
                .mapToDouble(b -> b.getTongThanhToan() != null ? b.getTongThanhToan().doubleValue() / 1_000_000.0 : 0.0)
                .sum();
        double discountMillions = usedInMonth.stream()
                .mapToDouble(b -> b.getTienGiamGia() != null ? b.getTienGiamGia().doubleValue() / 1_000_000.0 : 0.0)
                .sum();

        ZoneId zone = clock.getZone();
        Map<String, Object> v = new LinkedHashMap<>();
        v.put("id", km.getMaKhuyenMai());
        v.put("code", km.getMaCode());
        v.put("title", km.getTenChuongTrinh());
        v.put("type", "Phần trăm".equals(km.getLoaiGiamGia()) ? "percent" : "amount");
        v.put("value", km.getGiaTriGiam() != null ? km.getGiaTriGiam().doubleValue() : 0);
        v.put("maxDiscount", km.getGiamToiDa() != null ? km.getGiamToiDa().doubleValue() : 0);
        v.put("minOrder", km.getDonToiThieu() != null ? km.getDonToiThieu().doubleValue() : 0);
        v.put("limit", km.getSoLuotToiDa());
        v.put("perCustomer", 3);
        v.put("used", km.getSoLuotDaDung());
        v.put("usedThisMonth", usedInMonth.isEmpty() ? km.getSoLuotDaDung() : usedInMonth.size());
        v.put("sports", List.of("all"));
        v.put("timeWindow", "all");
        v.put("startAt", km.getNgayBatDau().atStartOfDay(zone).toInstant().toEpochMilli());
        v.put("endAt", km.getNgayKetThuc().atStartOfDay(zone).toInstant().toEpochMilli());
        v.put("status", status);
        v.put("revenueThisMonth", Math.round(revenueMillions * 100.0) / 100.0);
        v.put("discountThisMonth", Math.round(discountMillions * 100.0) / 100.0);
        return v;
    }

    private Map<String, Object> buildPackageDto(
            GoiTheThanhVien pkg,
            List<TheThanhVien> memberEntities,
            LocalDate monthStart
    ) {
        long activeCount = memberEntities.stream()
                .filter(m -> m.getGoiThe() != null
                        && pkg.getMaGoiThe().equals(m.getGoiThe().getMaGoiThe())
                        && "Đang hoạt động".equals(m.getTrangThai()))
                .count();
        long soldThisMonth = memberEntities.stream()
                .filter(m -> m.getGoiThe() != null
                        && pkg.getMaGoiThe().equals(m.getGoiThe().getMaGoiThe())
                        && m.getNgayKichHoat() != null
                        && !m.getNgayKichHoat().isBefore(monthStart))
                .count();

        String tier = switch (pkg.getHangThe() == null ? "silver" : pkg.getHangThe().toLowerCase(Locale.ROOT)) {
            case "gold", "vàng" -> "vang";
            case "diamond", "kim cương" -> "kim_cuong";
            default -> "bac";
        };
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("id", pkg.getMaGoiThe());
        p.put("name", pkg.getTenGoi());
        p.put("sport", "all");
        p.put("tier", tier);
        p.put("kind", "discount");
        p.put("sessions", 0);
        p.put("discount", pkg.getPhanTramGiam());
        p.put("price", pkg.getGiaGoi() != null ? pkg.getGiaGoi().longValue() : 0L);
        p.put("validityDays", pkg.getThoiHanNgay());
        p.put("active", (int) activeCount);
        p.put("soldThisMonth", (int) soldThisMonth);
        p.put("onSale", "Đang mở bán".equals(pkg.getTrangThai()));
        p.put("benefits", pkg.getMoTaDacQuyen() != null && !pkg.getMoTaDacQuyen().isBlank()
                ? List.of(pkg.getMoTaDacQuyen().split(",\\s*"))
                : List.of());
        return p;
    }

    private Map<String, Object> buildMemberDto(TheThanhVien m) {
        ZoneId zone = clock.getZone();
        Map<String, Object> mb = new LinkedHashMap<>();
        mb.put("id", m.getMaThe());
        mb.put("name", m.getKhachHang() != null ? m.getKhachHang().getHoTen() : "");
        mb.put("phone", m.getKhachHang() != null ? m.getKhachHang().getSoDienThoai() : "");
        mb.put("packageId", m.getGoiThe() != null ? m.getGoiThe().getMaGoiThe() : "");
        mb.put("joinedAt", m.getNgayKichHoat().atStartOfDay(zone).toInstant().toEpochMilli());
        mb.put("expiresAt", m.getNgayHetHan().atStartOfDay(zone).toInstant().toEpochMilli());
        mb.put("remainingSessions", null);
        mb.put("points", m.getDiemTichLuy());
        return mb;
    }

    private Map<String, Object> buildReviewDto(DanhGia r) {
        ZoneId zone = clock.getZone();
        Map<String, Object> rv = new LinkedHashMap<>();
        rv.put("id", r.getMaDanhGia());
        rv.put("customer", r.getKhachHang() != null ? r.getKhachHang().getHoTen() : "Khách hàng");
        rv.put("courtId", r.getSanTheThao() != null ? r.getSanTheThao().getMaSan() : "");
        rv.put("rating", r.getSoSao());
        rv.put("text", r.getNoiDung() != null ? r.getNoiDung() : "");
        rv.put("at", r.getNgayDanhGia().atZone(zone).toInstant().toEpochMilli());
        if (r.getPhanHoiChuSan() != null && !r.getPhanHoiChuSan().isBlank()) {
            rv.put("reply", Map.of(
                    "text", r.getPhanHoiChuSan(),
                    "at", r.getNgayPhanHoi() != null
                            ? r.getNgayPhanHoi().atZone(zone).toInstant().toEpochMilli()
                            : clock.instant().toEpochMilli()
            ));
        } else {
            rv.put("reply", null);
        }
        rv.put("reported", "Đã ẩn".equals(r.getTrangThai()));
        return rv;
    }

    private Map<String, Object> buildPostDto(BaiDangCongDong bd) {
        String status = switch (safeTrim(bd.getTrangThai())) {
            case "Bị khóa", "Đã hủy" -> "da_go";
            default -> "da_dang";
        };
        String type = switch (safeTrim(bd.getLoaiBaiDang())) {
            case "Tìm đối giao lưu" -> "ghep_tran";
            case "Giải đấu" -> "giai_dau";
            case "Khuyến mãi" -> "khuyen_mai";
            default -> "thong_bao";
        };
        Map<String, Object> pd = new LinkedHashMap<>();
        pd.put("id", bd.getMaBaiDang());
        pd.put("type", type);
        pd.put("title", bd.getTieuDe());
        pd.put("content", bd.getNoiDung() != null ? bd.getNoiDung() : "");
        pd.put("cover", "forest");
        pd.put("voucher", "");
        pd.put("status", status);
        pd.put("views", 0);
        pd.put("likes", 0);
        pd.put("comments", bd.getDanhSachYeuCau() != null ? bd.getDanhSachYeuCau().size() : 0);
        pd.put("at", bd.getNgayDang().atZone(clock.getZone()).toInstant().toEpochMilli());
        pd.put("pinned", false);
        return pd;
    }

    private Map<String, Object> buildStaffDto(NhanVien nv) {
        Map<String, Object> st = new LinkedHashMap<>();
        st.put("code", nv.getMaNhanVien());
        st.put("name", nv.getHoTen());
        st.put("phone", nv.getSoDienThoai());
        st.put("email", nv.getEmail());
        st.put("shift", nv.getCaTruc());
        st.put("role", nv.getPhanQuyen());
        st.put("active", nv.getTaiKhoan() == null || !"Đã khóa".equals(nv.getTaiKhoan().getTrangThai()));
        return st;
    }

    private Map<String, Object> buildNotificationDto(ThongBao tb) {
        String titleLower = safeTrim(tb.getTieuDe()).toLowerCase(Locale.ROOT);
        String type = "revenue";
        String link = "/owner";
        if (titleLower.contains("đánh giá")) {
            type = "review";
            link = "/owner/reviews";
        } else if (titleLower.contains("admin") || titleLower.contains("duyệt") || titleLower.contains("hồ sơ")) {
            type = "admin";
            link = "/owner/chat-admin";
        } else if (titleLower.contains("voucher") || titleLower.contains("khuyến mãi")) {
            type = "voucher";
            link = "/owner/vouchers";
        } else if (titleLower.contains("thẻ") || titleLower.contains("hội viên")) {
            type = "member";
            link = "/owner/memberships";
        }

        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", tb.getMaThongBao());
        dto.put("type", type);
        dto.put("title", tb.getTieuDe());
        dto.put("body", tb.getNoiDung());
        dto.put("at", tb.getThoiGian().atZone(clock.getZone()).toInstant().toEpochMilli());
        dto.put("link", link);
        dto.put("read", Boolean.TRUE.equals(tb.getDaDoc()));
        return dto;
    }

    private Map<String, Object> buildMessageDto(TinNhan msg, String ownerAccountId) {
        boolean fromOwner = msg.getNguoiGui() != null && ownerAccountId.equals(msg.getNguoiGui().getMaTaiKhoan());
        Map<String, Object> dto = new LinkedHashMap<>();
        dto.put("id", msg.getMaTinNhan());
        dto.put("from", fromOwner ? "owner" : "admin");
        dto.put("text", msg.getNoiDung());
        dto.put("attachment", msg.getTepDinhKem());
        dto.put("at", msg.getThoiGianGui().atZone(clock.getZone()).toInstant().toEpochMilli());
        dto.put("read", Boolean.TRUE.equals(msg.getTrangThaiDoc()));
        return dto;
    }

    private Map<String, Map<String, List<Integer>>> buildPriceMatrix(
            List<SanTheThao> sanList,
            List<BangGiaKhungGio> priceRows
    ) {
        Map<String, List<Integer>> weekday = new LinkedHashMap<>();
        Map<String, List<Integer>> weekend = new LinkedHashMap<>();
        for (String typeKey : COURT_TYPE_KEYS) {
            weekday.put(typeKey, new ArrayList<>(DEFAULT_WEEKDAY_PRICES.get(typeKey)));
            weekend.put(typeKey, new ArrayList<>(DEFAULT_WEEKEND_PRICES.get(typeKey)));
        }

        // Nếu sân có giá tham khảo trong DB nhưng chưa có BangGiaKhungGio, lấy làm mức cơ sở
        for (SanTheThao san : sanList) {
            if (san.getGiaThueThamKhao() != null && san.getGiaThueThamKhao().compareTo(BigDecimal.ZERO) > 0) {
                String typeKey = mapCourtTypeKey(san.getLoaiSan());
                int baseK = (int) Math.round(san.getGiaThueThamKhao().doubleValue() / 1000.0);
                boolean hasExplicitRows = priceRows.stream()
                        .anyMatch(r -> r.getSanTheThao() != null && san.getMaSan().equals(r.getSanTheThao().getMaSan()));
                if (!hasExplicitRows && baseK > 0) {
                    List<Integer> wd = weekday.get(typeKey);
                    wd.set(0, baseK);
                    wd.set(1, baseK);
                    wd.set(2, baseK);
                    wd.set(3, Math.round(baseK * 1.2f));
                    wd.set(4, baseK);
                    List<Integer> we = weekend.get(typeKey);
                    for (int i = 0; i < 5; i++) {
                        we.set(i, Math.round(wd.get(i) * 1.15f));
                    }
                }
            }
        }

        for (BangGiaKhungGio row : priceRows) {
            if (row.getSanTheThao() == null || row.getDonGia() == null) {
                continue;
            }
            String typeKey = mapCourtTypeKey(row.getSanTheThao().getLoaiSan());
            String loai = safeTrim(row.getLoaiKhungGio());
            boolean isWeekend = "Cuối tuần".equalsIgnoreCase(loai) || "Ngày lễ".equalsIgnoreCase(loai);
            int bandIndex = resolveBandIndex(row.getGioBatDau(), row.getGioKetThuc(), loai);
            int priceK = (int) Math.round(row.getDonGia().doubleValue() / 1000.0);
            (isWeekend ? weekend : weekday).get(typeKey).set(bandIndex, priceK);
        }

        Map<String, Map<String, List<Integer>>> matrix = new LinkedHashMap<>();
        matrix.put("weekday", weekday);
        matrix.put("weekend", weekend);
        return matrix;
    }

    private int resolveBandIndex(LocalTime start, LocalTime end, String loaiKhungGio) {
        if ("Giờ vàng".equalsIgnoreCase(loaiKhungGio)) {
            return 3;
        }
        if (start == null || end == null) {
            return 0;
        }
        for (int i = 0; i < BAND_STARTS.length; i++) {
            if (BAND_STARTS[i].equals(start)) {
                return i;
            }
        }
        int midMinutes = (start.toSecondOfDay() + end.toSecondOfDay()) / 120;
        if (midMinutes < 10 * 60 + 30) return 0;
        if (midMinutes < 14 * 60) return 1;
        if (midMinutes < 17 * 60) return 2;
        if (midMinutes < 22 * 60) return 3;
        return 4;
    }

    private void validatePriceTable(Map<String, List<BigDecimal>> table) {
        for (Map.Entry<String, List<BigDecimal>> entry : table.entrySet()) {
            if (!COURT_TYPE_KEYS.contains(entry.getKey())) {
                throw new OwnerException(HttpStatus.BAD_REQUEST, "Loại sân không hợp lệ trong bảng giá: " + entry.getKey());
            }
            if (entry.getValue() == null) {
                continue;
            }
            for (BigDecimal price : entry.getValue()) {
                if (price == null || price.compareTo(BigDecimal.ZERO) < 0) {
                    throw new OwnerException(HttpStatus.BAD_REQUEST, "Đơn giá khung giờ không được âm.");
                }
            }
        }
    }

    private BangGiaKhungGio buildPriceEntity(SanTheThao san, int bandIndex, String loaiKhungGio, BigDecimal priceInThousands) {
        BigDecimal vnd = priceInThousands.multiply(new BigDecimal("1000")).setScale(2, RoundingMode.HALF_UP);
        return BangGiaKhungGio.builder()
                .maKhungGio(generateUniqueId("KG-", id -> bangGiaKhungGioRepository.existsById(id)))
                .sanTheThao(san)
                .gioBatDau(BAND_STARTS[bandIndex])
                .gioKetThuc(BAND_ENDS[bandIndex])
                .loaiKhungGio(loaiKhungGio)
                .donGia(vnd)
                .build();
    }

    private String resolvePrimarySport(String facilityId) {
        return sanTheThaoRepository.findAll().stream()
                .filter(s -> s.getCoSoSan() != null && facilityId.equals(s.getCoSoSan().getMaCoSo()))
                .map(SanTheThao::getLoaiSan)
                .filter(Objects::nonNull)
                .map(LoaiSan::getMonTheThao)
                .filter(s -> s != null && !s.isBlank())
                .findFirst()
                .orElse("Bóng đá");
    }

    private double calculateOperatingHours(LocalTime open, LocalTime close) {
        if (open == null || close == null || !close.isAfter(open)) {
            return 16.0;
        }
        return Math.max(1.0, Duration.between(open, close).toMinutes() / 60.0);
    }

    private LocalTime parseTimeStrict(String raw, String fieldLabel) {
        String clean = safeTrim(raw);
        if (clean.isEmpty()) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, fieldLabel + " không được để trống.");
        }
        try {
            return LocalTime.parse(clean, HHMM);
        } catch (DateTimeParseException e) {
            throw new OwnerException(HttpStatus.BAD_REQUEST, fieldLabel + " phải đúng định dạng HH:mm.");
        }
    }

    private LocalTime parseClosingTimeStrict(String raw) {
        String clean = safeTrim(raw);
        if ("24:00".equals(clean)) {
            return LocalTime.of(23, 59);
        }
        return parseTimeStrict(clean, "Giờ đóng cửa");
    }

    private String formatOpeningTime(LocalTime time, String fallback) {
        return time != null ? time.format(HHMM) : fallback;
    }

    private String formatClosingTime(LocalTime time, String fallback) {
        if (time == null) {
            return fallback;
        }
        if (time.getHour() == 23 && time.getMinute() == 59) {
            return "24:00";
        }
        return time.format(HHMM);
    }

    private String mapCourtTypeKey(LoaiSan loai) {
        if (loai == null) return "san7";
        String id = loai.getMaLoaiSan() != null ? loai.getMaLoaiSan().toUpperCase(Locale.ROOT) : "";
        String mon = loai.getMonTheThao() != null ? loai.getMonTheThao().toLowerCase(Locale.ROOT) : "";
        if (id.contains("BD5") || mon.contains("5")) return "san5";
        if (id.contains("CL") || mon.contains("cầu lông")) return "caulong";
        if (id.contains("PB") || mon.contains("pickleball")) return "pickleball";
        return "san7";
    }

    private String mapSportKey(LoaiSan loai) {
        String key = mapCourtTypeKey(loai);
        if ("caulong".equals(key)) return "cau_long";
        if ("pickleball".equals(key)) return "pickleball";
        return "bong_da";
    }

    private LoaiSan findLoaiSanByTypeKey(String typeKey) {
        List<LoaiSan> all = loaiSanRepository.findAll();
        String target = switch (safeTrim(typeKey)) {
            case "san5" -> "LS_BD5";
            case "caulong" -> "LS_CL";
            case "pickleball" -> "LS_PB";
            default -> "LS_BD7";
        };
        return all.stream()
                .filter(l -> target.equalsIgnoreCase(l.getMaLoaiSan()))
                .findFirst()
                .orElse(all.isEmpty() ? null : all.get(0));
    }

    private String generateUniqueId(String prefix, java.util.function.Predicate<String> existsCheck) {
        for (int i = 0; i < 5; i++) {
            String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase(Locale.ROOT);
            String candidate = prefix + suffix;
            if (!existsCheck.test(candidate)) {
                return candidate;
            }
        }
        throw new IllegalStateException("Không thể sinh mã duy nhất với tiền tố " + prefix);
    }

    private String sha256(String input) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(hash.length * 2);
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Không hỗ trợ thuật toán SHA-256.", e);
        }
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }

    private String normalizePhone(String value) {
        return value == null ? "" : value.replaceAll("\\s+", "").trim();
    }
}
