package com.sportbooking.service;

import com.sportbooking.dto.owner.*;
import com.sportbooking.exception.OwnerException;
import com.sportbooking.model.*;
import com.sportbooking.repository.*;
import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.*;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OwnerServiceImplTest {

    @Mock private CoSoSanRepository coSoSanRepository;
    @Mock private SanTheThaoRepository sanTheThaoRepository;
    @Mock private LoaiSanRepository loaiSanRepository;
    @Mock private DonDatSanRepository donDatSanRepository;
    @Mock private BangGiaKhungGioRepository bangGiaKhungGioRepository;
    @Mock private KhuyenMaiRepository khuyenMaiRepository;
    @Mock private GoiTheThanhVienRepository goiTheThanhVienRepository;
    @Mock private TheThanhVienRepository theThanhVienRepository;
    @Mock private DanhGiaRepository danhGiaRepository;
    @Mock private BaiDangCongDongRepository baiDangCongDongRepository;
    @Mock private NhanVienRepository nhanVienRepository;
    @Mock private TaiKhoanRepository taiKhoanRepository;
    @Mock private VaiTroRepository vaiTroRepository;
    @Mock private ThongBaoRepository thongBaoRepository;
    @Mock private TinNhanRepository tinNhanRepository;

    private Clock fixedClock;
    private OwnerServiceImpl ownerService;

    private TaiKhoan ownerAccount;
    private TaiKhoan adminAccount;
    private ChuSan chuSan;
    private CoSoSan coSo;
    private LoaiSan loaiSan7;
    private SanTheThao sanA1;

    @BeforeEach
    void setUp() {
        fixedClock = Clock.fixed(Instant.parse("2026-12-07T10:00:00Z"), ZoneId.of("UTC"));
        ownerService = new OwnerServiceImpl(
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
                fixedClock
        );

        VaiTro ownerRole = VaiTro.builder().maVaiTro("VT_CHUSAN").tenVaiTro("Chủ sân").build();
        VaiTro adminRole = VaiTro.builder().maVaiTro("VT_ADMIN").tenVaiTro("Quản trị viên").build();
        ownerAccount = TaiKhoan.builder().maTaiKhoan("OWN-102").vaiTro(ownerRole).tenDangNhap("owner@clb.vn").trangThai("Đang mở").build();
        adminAccount = TaiKhoan.builder().maTaiKhoan("ADMIN-001").vaiTro(adminRole).tenDangNhap("admin@sportslot.vn").trangThai("Đang mở").build();

        chuSan = ChuSan.builder()
                .maChuSan("CS002")
                .taiKhoan(ownerAccount)
                .hoTen("Dương Minh Đức")
                .soDienThoai("0909333444")
                .email("owner@clb.vn")
                .trangThai("Đang hoạt động")
                .build();

        coSo = CoSoSan.builder()
                .maCoSo("AS-01")
                .chuSan(chuSan)
                .tenCoSo("A-Sport Complex")
                .diaChiChiTiet("Số 8 Lê Đức Thọ")
                .soDienThoai("0243888999")
                .gioMoCua(LocalTime.of(6, 0))
                .gioDongCua(LocalTime.of(23, 59))
                .build();

        loaiSan7 = LoaiSan.builder().maLoaiSan("LS_BD7").tenLoai("Sân 7").monTheThao("Bóng đá").build();
        sanA1 = SanTheThao.builder()
                .maSan("SB7-A1")
                .coSoSan(coSo)
                .loaiSan(loaiSan7)
                .tenSan("Sân Bóng 7 - A1")
                .giaThueThamKhao(new BigDecimal("350000"))
                .trangThai("Trống")
                .build();
    }

    @Test
    @SuppressWarnings("unchecked")
    void getOverviewMapsValidPaymentKeysPricesFacilityAndOccupancy() {
        KhachHang kh = KhachHang.builder().maKhachHang("KH1").hoTen("Nguyễn Văn Minh").soDienThoai("0988123456").build();
        HoaDon hdVietQr = HoaDon.builder().phuongThucTT("Chuyển khoản VietQR").trangThaiTT("Đã thanh toán").build();
        DonDatSan booking = DonDatSan.builder()
                .maDatSan("SHB-1")
                .khachHang(kh)
                .sanTheThao(sanA1)
                .ngayDat(LocalDate.of(2026, 12, 7))
                .gioBatDau(LocalTime.of(18, 0))
                .gioKetThuc(LocalTime.of(20, 0))
                .tongThanhToan(new BigDecimal("700000"))
                .trangThaiDon("Đã thanh toán")
                .hoaDon(hdVietQr)
                .build();

        BangGiaKhungGio goldenPrice = BangGiaKhungGio.builder()
                .maKhungGio("KG-1")
                .sanTheThao(sanA1)
                .gioBatDau(LocalTime.of(17, 0))
                .gioKetThuc(LocalTime.of(22, 0))
                .loaiKhungGio("Giờ vàng")
                .donGia(new BigDecimal("650000"))
                .build();

        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(sanTheThaoRepository.findAll()).thenReturn(List.of(sanA1));
        when(donDatSanRepository.findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDatDescGioBatDauDesc("AS-01")).thenReturn(List.of(booking));
        when(danhGiaRepository.findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDanhGiaDesc("AS-01")).thenReturn(List.of());
        when(bangGiaKhungGioRepository.findBySanTheThao_CoSoSan_MaCoSo("AS-01")).thenReturn(List.of(goldenPrice));
        when(khuyenMaiRepository.findByCoSoSan_MaCoSo("AS-01")).thenReturn(List.of());
        when(goiTheThanhVienRepository.findByCoSoSan_MaCoSo("AS-01")).thenReturn(List.of());
        when(theThanhVienRepository.findByGoiThe_CoSoSan_MaCoSo("AS-01")).thenReturn(List.of());
        when(baiDangCongDongRepository.findAllByOrderByNgayDangDesc()).thenReturn(List.of());
        when(nhanVienRepository.findByCoSoSan_MaCoSo("AS-01")).thenReturn(List.of());
        when(thongBaoRepository.findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc("OWN-102")).thenReturn(List.of());

        Map<String, Object> overview = ownerService.getOverview("CS002", "AS-01");

        Map<String, Object> facility = (Map<String, Object>) overview.get("facility");
        assertEquals("0243888999", facility.get("hotline"));
        assertEquals("owner@clb.vn", facility.get("email"));
        assertEquals("24:00", facility.get("close"));

        List<Map<String, Object>> transactions = (List<Map<String, Object>>) overview.get("transactions");
        assertEquals(1, transactions.size());
        assertEquals("vietqr", transactions.get(0).get("payment"));
        assertEquals(false, transactions.get(0).get("cancelled"));
        assertEquals("web", transactions.get(0).get("source"));

        List<Map<String, Object>> courts = (List<Map<String, Object>>) overview.get("courts");
        assertNull(courts.get(0).get("rating"));
        assertTrue(((Integer) courts.get(0).get("occupancy")) > 0);

        Map<String, Map<String, List<Integer>>> prices = (Map<String, Map<String, List<Integer>>>) overview.get("prices");
        assertEquals(650, prices.get("weekday").get("san7").get(3));
    }

    @Test
    void resolveFacilityRejectsDifferentOwnerWithForbidden() {
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));

        OwnerException ex = assertThrows(
                OwnerException.class,
                () -> ownerService.getOverview("CS999", "AS-01")
        );
        assertEquals(HttpStatus.FORBIDDEN, ex.getStatus());
    }

    @Test
    void createAndUpdateCourtValidatesDuplicateNameAndStatus() {
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(sanTheThaoRepository.findAll()).thenReturn(List.of(sanA1));

        OwnerException dup = assertThrows(
                OwnerException.class,
                () -> ownerService.createCourt(new CreateCourtRequest("CS002", "AS-01", "Sân Bóng 7 - A1", "san7", "", null))
        );
        assertEquals(HttpStatus.CONFLICT, dup.getStatus());

        when(loaiSanRepository.findAll()).thenReturn(List.of(loaiSan7));
        when(sanTheThaoRepository.existsById(anyString())).thenReturn(false);
        when(sanTheThaoRepository.save(any(SanTheThao.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> created = ownerService.createCourt(
                new CreateCourtRequest("CS002", "AS-01", "Sân 7 - A2", "san7", "Mới", new BigDecimal("400000"))
        );
        assertEquals(400000L, created.get("price"));
        assertEquals("hoat_dong", created.get("status"));

        when(sanTheThaoRepository.findById("SB7-A1")).thenReturn(Optional.of(sanA1));
        Map<String, Object> updated = ownerService.updateCourt(
                "SB7-A1",
                new UpdateCourtRequest("CS002", "AS-01", null, null, null, "tam_ngung", null)
        );
        assertEquals("Bảo trì", updated.get("trangThai"));
    }

    @Test
    @SuppressWarnings("unchecked")
    void savePricesPersistsSqlCompatibleBandsAndSaveOpeningValidatesHours() {
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(sanTheThaoRepository.findAll()).thenReturn(List.of(sanA1));
        when(bangGiaKhungGioRepository.findBySanTheThao_MaSan("SB7-A1")).thenReturn(List.of());
        when(bangGiaKhungGioRepository.existsById(anyString())).thenReturn(false);
        when(bangGiaKhungGioRepository.saveAll(anyList())).thenAnswer(inv -> inv.getArgument(0));

        SavePricesRequest req = new SavePricesRequest(
                "CS002",
                "AS-01",
                Map.of("san7", List.of(new BigDecimal("350"), new BigDecimal("400"), new BigDecimal("450"), new BigDecimal("650"), new BigDecimal("400"))),
                Map.of("san7", List.of(new BigDecimal("450"), new BigDecimal("500"), new BigDecimal("550"), new BigDecimal("750"), new BigDecimal("500")))
        );

        Map<String, Object> res = ownerService.savePrices(req);
        assertEquals(10, res.get("updatedRows"));
        verify(bangGiaKhungGioRepository).saveAll(argThat(list -> {
            List<BangGiaKhungGio> saved = new ArrayList<>();
            list.forEach(saved::add);
            return saved.size() == 10
                    && saved.stream().allMatch(b -> b.getGioKetThuc().isAfter(b.getGioBatDau()))
                    && saved.stream().anyMatch(b -> "Giờ vàng".equals(b.getLoaiKhungGio()))
                    && saved.stream().anyMatch(b -> "Cuối tuần".equals(b.getLoaiKhungGio()));
        }));

        OwnerException badHours = assertThrows(
                OwnerException.class,
                () -> ownerService.saveOpening(new SaveOpeningRequest("CS002", "AS-01", "22:00", "06:00", 90))
        );
        assertEquals(HttpStatus.BAD_REQUEST, badHours.getStatus());

        when(coSoSanRepository.save(any(CoSoSan.class))).thenAnswer(inv -> inv.getArgument(0));
        Map<String, Object> openOk = ownerService.saveOpening(new SaveOpeningRequest("CS002", "AS-01", "05:30", "24:00", 90));
        assertEquals("24:00", openOk.get("close"));
        assertEquals(LocalTime.of(23, 59), coSo.getGioDongCua());
    }

    @Test
    void voucherAndPackageValidationAndSoftDeleteWorkCorrectly() {
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(khuyenMaiRepository.findByMaCodeIgnoreCase("SALE10"))
                .thenReturn(Optional.of(KhuyenMai.builder().maKhuyenMai("KM-1").maCode("SALE10").build()));

        OwnerException dup = assertThrows(
                OwnerException.class,
                () -> ownerService.createVoucher(new CreateVoucherRequest("CS002", "AS-01", "sale10", "Test", "percent", new BigDecimal("10"), null, null, 50, null, null))
        );
        assertEquals(HttpStatus.CONFLICT, dup.getStatus());

        when(khuyenMaiRepository.findByMaCodeIgnoreCase("DEL10"))
                .thenReturn(Optional.of(KhuyenMai.builder().maKhuyenMai("KM-2").maCode("DEL10").trangThai("Đang áp dụng").build()));
        doThrow(new DataIntegrityViolationException("FK")).when(khuyenMaiRepository).delete(any(KhuyenMai.class));

        Map<String, Object> delRes = ownerService.deleteVoucher("DEL10");
        assertEquals(false, delRes.get("deleted"));
        assertEquals(true, delRes.get("paused"));

        when(goiTheThanhVienRepository.existsById(anyString())).thenReturn(false);
        when(goiTheThanhVienRepository.save(any(GoiTheThanhVien.class))).thenAnswer(inv -> inv.getArgument(0));
        ownerService.createPackage(new CreatePackageRequest("CS002", "AS-01", "Gói 10 buổi", "bac", "sessions", 10, 0, new BigDecimal("1200000"), 60, List.of("Free xe")));
        verify(goiTheThanhVienRepository).save(argThat(pkg -> pkg.getPhanTramGiam() >= 1 && pkg.getPhanTramGiam() <= 50));
    }

    @Test
    void createStaffHashesPasswordAndToggleFlipsStatus() throws Exception {
        VaiTro staffRole = VaiTro.builder().maVaiTro("VT_NHANVIEN").tenVaiTro("Nhân viên").build();
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(nhanVienRepository.findBySoDienThoai("0912345678")).thenReturn(Optional.empty());
        when(taiKhoanRepository.existsByTenDangNhapIgnoreCase("nv.0912345678@sportslot.vn")).thenReturn(false);
        when(nhanVienRepository.findByEmailIgnoreCase("nv.0912345678@sportslot.vn")).thenReturn(Optional.empty());
        when(vaiTroRepository.findById("VT_NHANVIEN")).thenReturn(Optional.of(staffRole));
        when(taiKhoanRepository.existsById(anyString())).thenReturn(false);
        when(nhanVienRepository.existsById(anyString())).thenReturn(false);
        when(taiKhoanRepository.save(any(TaiKhoan.class))).thenAnswer(inv -> inv.getArgument(0));
        when(nhanVienRepository.save(any(NhanVien.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> created = ownerService.createStaff(
                new CreateStaffRequest("CS002", "AS-01", "Trần Nhân Viên", "0912345678", null, "Ca Chiều", "Lễ tân", null)
        );
        assertEquals(true, created.get("active"));

        MessageDigest md = MessageDigest.getInstance("SHA-256");
        byte[] hash = md.digest("123456".getBytes(StandardCharsets.UTF_8));
        StringBuilder sb = new StringBuilder();
        for (byte b : hash) sb.append(String.format("%02x", b));
        String expectedHash = sb.toString();

        verify(taiKhoanRepository).save(argThat(tk -> tk.getMatKhau().equals(expectedHash)));

        TaiKhoan staffTk = TaiKhoan.builder().maTaiKhoan("STF-1").trangThai("Đang mở").build();
        NhanVien nv = NhanVien.builder().maNhanVien("NV-1").taiKhoan(staffTk).build();
        when(nhanVienRepository.findById("NV-1")).thenReturn(Optional.of(nv));

        Map<String, Object> toggled = ownerService.toggleStaffActive("NV-1");
        assertEquals(false, toggled.get("active"));
        assertEquals("Đã khóa", staffTk.getTrangThai());
    }

    @Test
    void createPostUsesRealOwnerAndMessagesPersistToAdmin() {
        when(coSoSanRepository.findById("AS-01")).thenReturn(Optional.of(coSo));
        when(sanTheThaoRepository.findAll()).thenReturn(List.of(sanA1));
        when(baiDangCongDongRepository.existsById(anyString())).thenReturn(false);
        when(baiDangCongDongRepository.save(any(BaiDangCongDong.class))).thenAnswer(inv -> inv.getArgument(0));

        ownerService.createPost(new CreatePostRequest("CS002", "AS-01", "giai_dau", "Giải đấu mùa đông", "Nội dung chi tiết giải đấu", null, null));
        verify(baiDangCongDongRepository).save(argThat(bd ->
                "OWN-102".equals(bd.getTaiKhoanDang().getMaTaiKhoan())
                        && "Giải đấu".equals(bd.getLoaiBaiDang())
        ));

        when(taiKhoanRepository.findById("ADMIN-001")).thenReturn(Optional.of(adminAccount));
        when(tinNhanRepository.existsById(anyString())).thenReturn(false);
        when(tinNhanRepository.save(any(TinNhan.class))).thenAnswer(inv -> inv.getArgument(0));

        Map<String, Object> sent = ownerService.sendMessage(new SendOwnerMessageRequest("CS002", "AS-01", "Đối soát", "Nhờ Admin kiểm tra", null));
        assertEquals("owner", sent.get("from"));
        assertEquals("[Đối soát] Nhờ Admin kiểm tra", sent.get("text"));
    }
}
