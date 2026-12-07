package com.sportbooking.service.StaffServices;

import com.sportbooking.dto.StaffDTOs.BaoGiaDTO;
import com.sportbooking.dto.StaffDTOs.DoanGiaDTO;
import com.sportbooking.dto.StaffDTOs.DonDatSanNhanVienDTO;
import com.sportbooking.dto.StaffDTOs.HuyDonRequest;
import com.sportbooking.dto.StaffDTOs.TaoDonDatSanRequest;
import com.sportbooking.dto.StaffDTOs.ThanhToanRequest;
import com.sportbooking.dto.StaffDTOs.ThongKeNgayDTO;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.HoaDon;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.KhuyenMai;
import com.sportbooking.model.NhanVien;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.model.TheThanhVien;
import com.sportbooking.repository.StaffRepositories.StaffBangGiaKhungGioRepository;
import com.sportbooking.repository.StaffRepositories.StaffDonDatSanRepository;
import com.sportbooking.repository.StaffRepositories.StaffKhachHangRepository;
import com.sportbooking.repository.StaffRepositories.StaffKhuyenMaiRepository;
import com.sportbooking.repository.StaffRepositories.StaffSanTheThaoRepository;
import com.sportbooking.repository.StaffRepositories.StaffTheThanhVienRepository;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

/**
 * Nghiệp vụ đơn đặt sân của nhân viên lễ tân: xem lịch, tra cứu, báo giá, tạo đơn tại quầy,
 * nhận sân (check-in), thu tiền, trả sân (check-out), hủy đơn và thống kê trong ngày.
 * <p>
 * Luồng trạng thái đơn:
 * Chờ thanh toán / Chờ thanh toán tại quầy / Đã thanh toán → (check-in) Đang sử dụng
 * → (trả sân) Đã hoàn thành. Đơn chưa nhận sân có thể chuyển sang Đã hủy.
 */
@Service
@RequiredArgsConstructor
public class StaffBookingService {

    /** Khách được nhận sân sớm tối đa bao nhiêu phút trước giờ bắt đầu */
    private static final int SO_PHUT_NHAN_SAN_SOM = 30;
    /** Số đơn tối đa trả về khi tra cứu */
    private static final int SO_KET_QUA_TRA_CUU = 20;
    /** Độ dài tối thiểu của từ khóa tra cứu */
    private static final int DO_DAI_TU_KHOA_TOI_THIEU = 2;
    /** Độ dài tối đa của mã (cột VARCHAR(20)) */
    private static final int DO_DAI_MA_TOI_DA = 20;
    /** Định dạng ngày trong mã đơn, ví dụ SHB-20261207-001 */
    private static final DateTimeFormatter DINH_DANG_NGAY_MA_DON = DateTimeFormatter.ofPattern("yyyyMMdd");
    /** Định dạng ngày hiển thị trong thông báo lỗi */
    private static final DateTimeFormatter DINH_DANG_NGAY_HIEN_THI = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    /** Định dạng giờ hiển thị trong thông báo lỗi */
    private static final DateTimeFormatter DINH_DANG_GIO_HIEN_THI = DateTimeFormatter.ofPattern("HH:mm");

    private final StaffAccessService accessService;
    private final StaffDonDatSanRepository donDatSanRepository;
    private final StaffSanTheThaoRepository sanTheThaoRepository;
    private final StaffBangGiaKhungGioRepository bangGiaRepository;
    private final StaffKhachHangRepository khachHangRepository;
    private final StaffTheThanhVienRepository theThanhVienRepository;
    private final StaffKhuyenMaiRepository khuyenMaiRepository;
    private final GiaDatSanCalculator giaDatSanCalculator;

    /** Dùng persist() khi tạo đơn: save() với mã tự đặt sẽ ghi đè đơn cũ nếu trùng mã */
    @PersistenceContext
    private EntityManager entityManager;

    /**
     * Kết quả báo giá nội bộ: DTO trả về frontend kèm thẻ và khuyến mãi đã chọn để lưu vào đơn.
     *
     * @param baoGia    báo giá
     * @param the       thẻ thành viên được áp dụng (có thể null)
     * @param khuyenMai khuyến mãi được áp dụng (có thể null)
     */
    private record KetQuaBaoGia(BaoGiaDTO baoGia, TheThanhVien the, KhuyenMai khuyenMai) {
    }

    // ============================================================================
    // XEM LỊCH & TRA CỨU
    // ============================================================================

    /**
     * Lấy lịch đặt sân của cơ sở trong một ngày.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày cần xem
     * @return các đơn trong ngày, sắp theo sân rồi giờ bắt đầu
     */
    @Transactional(readOnly = true)
    public List<DonDatSanNhanVienDTO> layLichTheoNgay(String maTaiKhoan, LocalDate ngay) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        return donDatSanRepository.timTheoCoSoVaNgay(nhanVien.getCoSoSan().getMaCoSo(), ngay)
                .stream()
                .map(this::chuyenSangDTO)
                .toList();
    }

    /**
     * Tra cứu đơn tại quầy theo mã đơn, mã QR, số điện thoại hoặc tên khách.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param tuKhoa     từ khóa nhân viên nhập
     * @return tối đa 20 đơn khớp, mới nhất trước
     * @throws NghiepVuNhanVienException 400 nếu từ khóa quá ngắn
     */
    @Transactional(readOnly = true)
    public List<DonDatSanNhanVienDTO> traCuuDon(String maTaiKhoan, String tuKhoa) {
        String tuKhoaGon = tuKhoa == null ? "" : tuKhoa.trim().replace("#", "");
        if (tuKhoaGon.length() < DO_DAI_TU_KHOA_TOI_THIEU) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST,
                    "Vui lòng nhập ít nhất " + DO_DAI_TU_KHOA_TOI_THIEU + " ký tự để tra cứu");
        }
        // Cho phép gõ số điện thoại có dấu cách / dấu chấm, ví dụ "0988 123 456"
        String chuSo = tuKhoaGon.replaceAll("\\D", "");
        String soDienThoai = chuSo.length() >= 3 ? chuSo : "";

        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        return donDatSanRepository.traCuu(nhanVien.getCoSoSan().getMaCoSo(), tuKhoaGon, soDienThoai,
                        PageRequest.of(0, SO_KET_QUA_TRA_CUU))
                .stream()
                .map(this::chuyenSangDTO)
                .toList();
    }

    /**
     * Lấy chi tiết một đơn.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @return chi tiết đơn
     */
    @Transactional(readOnly = true)
    public DonDatSanNhanVienDTO layChiTietDon(String maTaiKhoan, String maDatSan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        return chuyenSangDTO(accessService.layDon(nhanVien, maDatSan));
    }

    // ============================================================================
    // BÁO GIÁ & TẠO ĐƠN TẠI QUẦY
    // ============================================================================

    /**
     * Tính báo giá cho một lượt đặt sân mà chưa tạo đơn. Số điện thoại khách không bắt buộc;
     * nếu có thì áp dụng thêm giảm giá thẻ thành viên của khách.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param yeuCau     thông tin sân, ngày giờ, khách, mã khuyến mãi
     * @return báo giá
     * @throws NghiepVuNhanVienException 400 nếu dữ liệu không hợp lệ, 409 nếu sân bảo trì hoặc trùng lịch
     */
    @Transactional(readOnly = true)
    public BaoGiaDTO baoGia(String maTaiKhoan, TaoDonDatSanRequest yeuCau) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        chuanHoaGio(yeuCau);
        SanTheThao san = layVaKiemTraSanCoTheDat(nhanVien, yeuCau, false);
        KhachHang khachHang = coNoiDung(yeuCau.getSoDienThoaiKhach())
                ? timKhachHang(yeuCau.getSoDienThoaiKhach())
                : null;
        return tinhBaoGia(nhanVien, san, yeuCau, khachHang).baoGia();
    }

    /**
     * Tạo đơn đặt sân tại quầy cho khách đã có tài khoản (tìm theo số điện thoại).
     * Tự tính tiền theo bảng giá, áp dụng thẻ thành viên và mã khuyến mãi, tạo kèm hóa đơn.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param yeuCau     thông tin đơn
     * @return đơn vừa tạo
     * @throws NghiepVuNhanVienException 400 nếu dữ liệu không hợp lệ, 404 nếu không có khách,
     *                                   409 nếu sân bảo trì hoặc trùng lịch
     */
    @Transactional
    public DonDatSanNhanVienDTO taoDon(String maTaiKhoan, TaoDonDatSanRequest yeuCau) {
        if (!coNoiDung(yeuCau.getSoDienThoaiKhach())) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST, "Vui lòng nhập số điện thoại khách");
        }
        boolean thanhToanNgay = Boolean.TRUE.equals(yeuCau.getThanhToanNgay());
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        chuanHoaGio(yeuCau);
        // Khóa sân đến hết giao dịch: hai nhân viên đặt cùng sân cùng lúc sẽ phải chờ nhau, không bị trùng lịch
        SanTheThao san = layVaKiemTraSanCoTheDat(nhanVien, yeuCau, true);
        KhachHang khachHang = timKhachHang(yeuCau.getSoDienThoaiKhach());
        KetQuaBaoGia ketQua = tinhBaoGia(nhanVien, san, yeuCau, khachHang);
        BaoGiaDTO baoGia = ketQua.baoGia();

        LocalDateTime bayGio = LocalDateTime.now();
        String maDatSan = sinhMaDatSan(yeuCau.getNgayDat());
        DonDatSan don = DonDatSan.builder()
                .maDatSan(maDatSan)
                .khachHang(khachHang)
                .nhanVienTao(nhanVien)
                .sanTheThao(san)
                .khuyenMai(ketQua.khuyenMai())
                .theThanhVien(ketQua.the())
                .ngayDat(yeuCau.getNgayDat())
                .gioBatDau(yeuCau.getGioBatDau())
                .gioKetThuc(yeuCau.getGioKetThuc())
                .maQRCheckIn("QR-" + maDatSan)
                .tongTienGoc(baoGia.getTongTienGoc())
                .tienGiamGia(baoGia.getTienGiamGia())
                .tongThanhToan(baoGia.getTongThanhToan())
                .ghiChu(catKhoangTrangHoacNull(yeuCau.getGhiChu()))
                .trangThaiDon(thanhToanNgay
                        ? TrangThaiNghiepVu.DON_DA_THANH_TOAN
                        : TrangThaiNghiepVu.DON_CHO_THANH_TOAN_TAI_QUAY)
                .build();

        HoaDon hoaDon = HoaDon.builder()
                .maHoaDon(sinhMaHoaDon(maDatSan))
                .donDatSan(don)
                .tongTien(baoGia.getTongThanhToan())
                .phuongThucTT(coNoiDung(yeuCau.getPhuongThucTT())
                        ? yeuCau.getPhuongThucTT().trim()
                        : TrangThaiNghiepVu.PTTT_MAC_DINH)
                .maGiaoDich(thanhToanNgay ? catKhoangTrangHoacNull(yeuCau.getMaGiaoDich()) : null)
                .ngayThanhToan(thanhToanNgay ? bayGio : null)
                .trangThaiTT(thanhToanNgay ? TrangThaiNghiepVu.HD_DA_THANH_TOAN : TrangThaiNghiepVu.HD_CHO_THANH_TOAN)
                .build();
        don.setHoaDon(hoaDon);

        // Hóa đơn được lưu theo (cascade). Ghi ngay để lỗi trùng mã/ràng buộc báo về trong lần gọi này.
        // Số lượt dùng khuyến mãi do trigger trg_CapNhatSoLuotKhuyenMai trong CSDL tự cộng.
        entityManager.persist(don);
        entityManager.flush();
        return chuyenSangDTO(don);
    }

    // ============================================================================
    // NHẬN SÂN - THU TIỀN - TRẢ SÂN - HỦY ĐƠN
    // ============================================================================

    /**
     * Nhận sân (check-in): đơn chuyển sang "Đang sử dụng", sân chuyển sang "Đang sử dụng".
     * Có thể thu tiền luôn nếu gửi kèm phương thức thanh toán.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  thông tin thu tiền kèm theo (có thể null)
     * @return đơn sau khi nhận sân
     * @throws NghiepVuNhanVienException 409 nếu đơn không ở trạng thái chờ, sai ngày, chưa đến giờ,
     *                                   quá giờ, sân bảo trì hoặc sân còn khách trước chưa trả
     */
    @Transactional
    public DonDatSanNhanVienDTO checkIn(String maTaiKhoan, String maDatSan, ThanhToanRequest thanhToan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        DonDatSan don = accessService.layVaKhoaDon(nhanVien, maDatSan);
        if (!TrangThaiNghiepVu.DON_CHO_NHAN_SAN.contains(don.getTrangThaiDon())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Đơn " + maDatSan + " đang ở trạng thái '" + don.getTrangThaiDon() + "', không thể nhận sân");
        }

        LocalDateTime bayGio = LocalDateTime.now();
        if (!don.getNgayDat().equals(bayGio.toLocalDate())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Đơn " + maDatSan + " đặt cho ngày " + don.getNgayDat().format(DINH_DANG_NGAY_HIEN_THI)
                            + ", chỉ nhận sân đúng ngày đặt");
        }
        LocalDateTime gioDuocNhan = LocalDateTime.of(don.getNgayDat(), don.getGioBatDau())
                .minusMinutes(SO_PHUT_NHAN_SAN_SOM);
        if (bayGio.isBefore(gioDuocNhan)) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Chưa đến giờ nhận sân, khách có thể nhận sân từ " + gioDuocNhan.format(DINH_DANG_GIO_HIEN_THI));
        }
        if (!bayGio.toLocalTime().isBefore(don.getGioKetThuc())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Đơn đã hết giờ chơi (" + don.getGioKetThuc().format(DINH_DANG_GIO_HIEN_THI) + "), không thể nhận sân");
        }

        SanTheThao san = don.getSanTheThao();
        if (TrangThaiNghiepVu.SAN_BAO_TRI.equals(san.getTrangThai())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    san.getTenSan() + " đang bảo trì, không thể nhận sân");
        }
        List<DonDatSan> donDangDung = donDatSanRepository.timTheoSanVaTrangThai(
                san.getMaSan(), TrangThaiNghiepVu.DON_DANG_SU_DUNG);
        if (!donDangDung.isEmpty()) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    san.getTenSan() + " vẫn đang được dùng bởi đơn " + donDangDung.get(0).getMaDatSan()
                            + ", cần trả sân đơn đó trước");
        }

        if (thanhToan != null) {
            ghiNhanThanhToan(don, thanhToan, bayGio);
        }
        don.setTrangThaiDon(TrangThaiNghiepVu.DON_DANG_SU_DUNG);
        don.setGioCheckIn(bayGio);
        san.setTrangThai(TrangThaiNghiepVu.SAN_DANG_SU_DUNG);
        return chuyenSangDTO(don);
    }

    /**
     * Thu tiền một đơn (thanh toán toàn bộ số tiền của đơn).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  phương thức và mã giao dịch
     * @return đơn sau khi thu tiền
     * @throws NghiepVuNhanVienException 409 nếu đơn đã hủy hoặc đã thanh toán
     */
    @Transactional
    public DonDatSanNhanVienDTO thuTien(String maTaiKhoan, String maDatSan, ThanhToanRequest thanhToan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        DonDatSan don = accessService.layVaKhoaDon(nhanVien, maDatSan);
        if (TrangThaiNghiepVu.DON_DA_HUY.equals(don.getTrangThaiDon())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT, "Đơn " + maDatSan + " đã hủy, không thể thu tiền");
        }
        if (daThanhToan(don.getHoaDon())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT, "Đơn " + maDatSan + " đã được thanh toán trước đó");
        }
        ghiNhanThanhToan(don, thanhToan, LocalDateTime.now());
        return chuyenSangDTO(don);
    }

    /**
     * Trả sân (check-out): đơn chuyển sang "Đã hoàn thành", sân trở về "Trống".
     * Đơn chưa thanh toán thì phải gửi kèm phương thức thanh toán để thu tiền luôn.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param thanhToan  thông tin thu tiền (bắt buộc nếu đơn chưa thanh toán)
     * @return đơn sau khi trả sân
     * @throws NghiepVuNhanVienException 409 nếu đơn không đang sử dụng hoặc chưa thu tiền
     */
    @Transactional
    public DonDatSanNhanVienDTO checkOut(String maTaiKhoan, String maDatSan, ThanhToanRequest thanhToan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        DonDatSan don = accessService.layVaKhoaDon(nhanVien, maDatSan);
        if (!TrangThaiNghiepVu.DON_DANG_SU_DUNG.equals(don.getTrangThaiDon())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Chỉ trả sân được cho đơn đang sử dụng, đơn " + maDatSan + " đang ở trạng thái '"
                            + don.getTrangThaiDon() + "'");
        }

        LocalDateTime bayGio = LocalDateTime.now();
        if (!daThanhToan(don.getHoaDon())) {
            if (thanhToan == null) {
                throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                        "Đơn " + maDatSan + " còn phải thu " + dinhDangTien(don.getTongThanhToan())
                                + ", cần thu tiền trước khi trả sân");
            }
            ghiNhanThanhToan(don, thanhToan, bayGio);
        }

        don.setTrangThaiDon(TrangThaiNghiepVu.DON_DA_HOAN_THANH);
        don.setGioCheckOut(bayGio);
        SanTheThao san = don.getSanTheThao();
        if (TrangThaiNghiepVu.SAN_DANG_SU_DUNG.equals(san.getTrangThai())) {
            san.setTrangThai(TrangThaiNghiepVu.SAN_TRONG);
        }
        return chuyenSangDTO(don);
    }

    /**
     * Hủy một đơn chưa nhận sân. Đơn đã thanh toán thì hóa đơn chuyển sang "Đã hoàn tiền"
     * (nhân viên hoàn tiền cho khách theo chính sách của cơ sở).
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maDatSan   mã đơn
     * @param yeuCau     lý do hủy
     * @return đơn sau khi hủy
     * @throws NghiepVuNhanVienException 409 nếu đơn đã nhận sân, đã hoàn thành hoặc đã hủy
     */
    @Transactional
    public DonDatSanNhanVienDTO huyDon(String maTaiKhoan, String maDatSan, HuyDonRequest yeuCau) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        DonDatSan don = accessService.layVaKhoaDon(nhanVien, maDatSan);
        if (!TrangThaiNghiepVu.DON_CHO_NHAN_SAN.contains(don.getTrangThaiDon())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    "Không thể hủy đơn " + maDatSan + " đang ở trạng thái '" + don.getTrangThaiDon() + "'");
        }
        don.setTrangThaiDon(TrangThaiNghiepVu.DON_DA_HUY);
        don.setLyDoHuy(yeuCau.getLyDo().trim());
        HoaDon hoaDon = don.getHoaDon();
        if (daThanhToan(hoaDon)) {
            hoaDon.setTrangThaiTT(TrangThaiNghiepVu.HD_DA_HOAN_TIEN);
        }
        return chuyenSangDTO(don);
    }

    // ============================================================================
    // THỐNG KÊ
    // ============================================================================

    /**
     * Thống kê nhanh trong ngày: số đơn theo trạng thái, tiền đã thu / còn phải thu, tình trạng sân.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày thống kê
     * @return số liệu tổng quan
     */
    @Transactional(readOnly = true)
    public ThongKeNgayDTO thongKeNgay(String maTaiKhoan, LocalDate ngay) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        String maCoSo = nhanVien.getCoSoSan().getMaCoSo();
        List<DonDatSan> dsDon = donDatSanRepository.timTheoCoSoVaNgay(maCoSo, ngay);
        List<SanTheThao> dsSan = sanTheThaoRepository.timTheoCoSo(maCoSo);

        int choNhanSan = 0;
        int dangSuDung = 0;
        int daHoanThanh = 0;
        int daHuy = 0;
        BigDecimal daThu = BigDecimal.ZERO;
        BigDecimal conPhaiThu = BigDecimal.ZERO;
        for (DonDatSan don : dsDon) {
            String trangThai = don.getTrangThaiDon();
            if (TrangThaiNghiepVu.DON_DA_HUY.equals(trangThai)) {
                daHuy++;
                continue;
            }
            if (TrangThaiNghiepVu.DON_CHO_NHAN_SAN.contains(trangThai)) {
                choNhanSan++;
            } else if (TrangThaiNghiepVu.DON_DANG_SU_DUNG.equals(trangThai)) {
                dangSuDung++;
            } else if (TrangThaiNghiepVu.DON_DA_HOAN_THANH.equals(trangThai)) {
                daHoanThanh++;
            }
            if (daThanhToan(don.getHoaDon())) {
                daThu = daThu.add(don.getHoaDon().getTongTien());
            } else {
                conPhaiThu = conPhaiThu.add(don.getTongThanhToan());
            }
        }

        return ThongKeNgayDTO.builder()
                .ngay(ngay)
                .tongSoDon(dsDon.size() - daHuy)
                .choNhanSan(choNhanSan)
                .dangSuDung(dangSuDung)
                .daHoanThanh(daHoanThanh)
                .daHuy(daHuy)
                .daThu(daThu)
                .conPhaiThu(conPhaiThu)
                .tongSoSan(dsSan.size())
                .sanTrong(demSanTheoTrangThai(dsSan, TrangThaiNghiepVu.SAN_TRONG))
                .sanDangSuDung(demSanTheoTrangThai(dsSan, TrangThaiNghiepVu.SAN_DANG_SU_DUNG))
                .sanBaoTri(demSanTheoTrangThai(dsSan, TrangThaiNghiepVu.SAN_BAO_TRI))
                .build();
    }

    // ============================================================================
    // HÀM HỖ TRỢ
    // ============================================================================

    /**
     * Bỏ phần giây của giờ bắt đầu / kết thúc (lịch sân tính theo phút).
     *
     * @param yeuCau yêu cầu đặt sân
     */
    private void chuanHoaGio(TaoDonDatSanRequest yeuCau) {
        yeuCau.setGioBatDau(yeuCau.getGioBatDau().truncatedTo(ChronoUnit.MINUTES));
        yeuCau.setGioKetThuc(yeuCau.getGioKetThuc().truncatedTo(ChronoUnit.MINUTES));
    }

    /**
     * Lấy sân rồi kiểm tra có thể đặt sân trong khung giờ yêu cầu không:
     * giờ hợp lệ, trong giờ mở cửa, chưa qua, sân không bảo trì, không trùng đơn khác.
     *
     * @param nhanVien nhân viên đang thao tác
     * @param yeuCau   yêu cầu đặt sân
     * @param khoaSan  true khi tạo đơn: khóa dòng sân đến hết giao dịch để không đặt trùng;
     *                 false khi chỉ xem báo giá
     * @return sân hợp lệ
     * @throws NghiepVuNhanVienException 400 / 409 kèm lý do cụ thể
     */
    private SanTheThao layVaKiemTraSanCoTheDat(NhanVien nhanVien, TaoDonDatSanRequest yeuCau, boolean khoaSan) {
        LocalDate ngay = yeuCau.getNgayDat();
        LocalTime gioBatDau = yeuCau.getGioBatDau();
        LocalTime gioKetThuc = yeuCau.getGioKetThuc();
        if (!gioKetThuc.isAfter(gioBatDau)) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }
        CoSoSan coSo = nhanVien.getCoSoSan();
        if (gioBatDau.isBefore(coSo.getGioMoCua()) || gioKetThuc.isAfter(coSo.getGioDongCua())) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST,
                    "Cơ sở chỉ mở cửa từ " + coSo.getGioMoCua().format(DINH_DANG_GIO_HIEN_THI)
                            + " đến " + coSo.getGioDongCua().format(DINH_DANG_GIO_HIEN_THI));
        }
        if (!LocalDateTime.of(ngay, gioKetThuc).isAfter(LocalDateTime.now())) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST, "Khung giờ này đã qua, không thể đặt");
        }

        String maSan = yeuCau.getMaSan().trim();
        SanTheThao san = khoaSan ? accessService.layVaKhoaSan(nhanVien, maSan) : accessService.laySan(nhanVien, maSan);
        if (TrangThaiNghiepVu.SAN_BAO_TRI.equals(san.getTrangThai())) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    san.getTenSan() + " đang bảo trì, không thể đặt");
        }
        Optional<StaffDonDatSanRepository.KhungGioDaDat> donTrung = donDatSanRepository
                .timKhungGioDaDat(coSo.getMaCoSo(), ngay, TrangThaiNghiepVu.DON_DA_HUY)
                .stream()
                .filter(khung -> khung.getMaSan().equals(san.getMaSan()) && khung.trungVoi(gioBatDau, gioKetThuc))
                .findFirst();
        if (donTrung.isPresent()) {
            StaffDonDatSanRepository.KhungGioDaDat khung = donTrung.get();
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    san.getTenSan() + " đã có đơn " + khung.getMaDatSan() + " từ "
                            + khung.getGioBatDau().format(DINH_DANG_GIO_HIEN_THI) + " đến "
                            + khung.getGioKetThuc().format(DINH_DANG_GIO_HIEN_THI));
        }
        return san;
    }

    /**
     * Tính báo giá: tiền gốc theo bảng giá, giảm thẻ thành viên (nếu có khách), giảm khuyến mãi (nếu có mã).
     *
     * @param nhanVien  nhân viên đang thao tác
     * @param san       sân cần đặt
     * @param yeuCau    yêu cầu đặt sân
     * @param khachHang khách hàng (có thể null khi chỉ xem báo giá)
     * @return báo giá kèm thẻ và khuyến mãi được chọn
     */
    private KetQuaBaoGia tinhBaoGia(NhanVien nhanVien, SanTheThao san, TaoDonDatSanRequest yeuCau, KhachHang khachHang) {
        String maCoSo = nhanVien.getCoSoSan().getMaCoSo();
        LocalDate ngay = yeuCau.getNgayDat();
        GiaDatSanCalculator.KetQuaTienGoc tienGoc = giaDatSanCalculator.tinhTienGoc(
                san.getGiaThueThamKhao(),
                bangGiaRepository.findBySanTheThao_MaSanOrderByGioBatDau(san.getMaSan()),
                ngay, yeuCau.getGioBatDau(), yeuCau.getGioKetThuc());
        BigDecimal tongTienGoc = tienGoc.tongTien();

        // Thẻ thành viên: lấy thẻ còn hiệu lực có % giảm cao nhất tại cơ sở này
        TheThanhVien the = null;
        int phanTramGiamThe = 0;
        BigDecimal tienGiamThe = BigDecimal.ZERO;
        if (khachHang != null) {
            List<TheThanhVien> dsThe = theThanhVienRepository.timTheHopLe(
                    khachHang.getMaKhachHang(), maCoSo, TrangThaiNghiepVu.THE_DANG_HOAT_DONG, ngay);
            if (!dsThe.isEmpty()) {
                the = dsThe.get(0);
                phanTramGiamThe = the.getGoiThe().getPhanTramGiam();
                tienGiamThe = giaDatSanCalculator.tinhGiamTheThanhVien(tongTienGoc, phanTramGiamThe);
            }
        }

        // Khuyến mãi: mã sai thì báo lỗi rõ ràng thay vì lặng lẽ bỏ qua
        KhuyenMai khuyenMai = null;
        BigDecimal tienGiamKhuyenMai = BigDecimal.ZERO;
        if (coNoiDung(yeuCau.getMaKhuyenMai())) {
            String maCode = yeuCau.getMaKhuyenMai().trim().toUpperCase();
            khuyenMai = khuyenMaiRepository.timTheoMaCode(maCode)
                    .orElseThrow(() -> new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST,
                            "Mã khuyến mãi " + maCode + " không tồn tại"));
            kiemTraKhuyenMai(khuyenMai, maCoSo, ngay, tongTienGoc);
            tienGiamKhuyenMai = giaDatSanCalculator.tinhGiamKhuyenMai(tongTienGoc, khuyenMai.getLoaiGiamGia(),
                    khuyenMai.getGiaTriGiam(), khuyenMai.getGiamToiDa());
        }

        // Tổng giảm không vượt quá tiền gốc (CSDL yêu cầu TongThanhToan >= 0)
        BigDecimal tienGiamGia = tienGiamThe.add(tienGiamKhuyenMai).min(tongTienGoc);
        BaoGiaDTO baoGia = BaoGiaDTO.builder()
                .maSan(san.getMaSan())
                .tenSan(san.getTenSan())
                .ngayDat(ngay)
                .gioBatDau(yeuCau.getGioBatDau())
                .gioKetThuc(yeuCau.getGioKetThuc())
                .soPhut(tienGoc.soPhut())
                .chiTietGia(tienGoc.chiTiet().stream()
                        .map(doan -> DoanGiaDTO.builder()
                                .tuGio(doan.tuGio())
                                .denGio(doan.denGio())
                                .soPhut(doan.soPhut())
                                .loaiGia(doan.loaiGia())
                                .donGiaMotGio(doan.donGiaMotGio())
                                .thanhTien(doan.thanhTien())
                                .build())
                        .toList())
                .tongTienGoc(tongTienGoc)
                .maKhachHang(khachHang != null ? khachHang.getMaKhachHang() : null)
                .tenKhachHang(khachHang != null ? khachHang.getHoTen() : null)
                .maThe(the != null ? the.getMaThe() : null)
                .phanTramGiamThe(phanTramGiamThe)
                .tienGiamThe(tienGiamThe)
                .maCodeKhuyenMai(khuyenMai != null ? khuyenMai.getMaCode() : null)
                .tienGiamKhuyenMai(tienGiamKhuyenMai)
                .tienGiamGia(tienGiamGia)
                .tongThanhToan(tongTienGoc.subtract(tienGiamGia))
                .build();
        return new KetQuaBaoGia(baoGia, the, khuyenMai);
    }

    /**
     * Kiểm tra mã khuyến mãi dùng được cho đơn này không.
     *
     * @param khuyenMai   khuyến mãi
     * @param maCoSo      cơ sở của nhân viên
     * @param ngay        ngày chơi
     * @param tongTienGoc tiền gốc của đơn
     * @throws NghiepVuNhanVienException 400 kèm lý do mã không dùng được
     */
    private void kiemTraKhuyenMai(KhuyenMai khuyenMai, String maCoSo, LocalDate ngay, BigDecimal tongTienGoc) {
        String maCode = khuyenMai.getMaCode();
        if (!TrangThaiNghiepVu.KM_DANG_AP_DUNG.equals(khuyenMai.getTrangThai())) {
            throw loiKhuyenMai(maCode, "đang ở trạng thái '" + khuyenMai.getTrangThai() + "'");
        }
        if (khuyenMai.getSoLuotDaDung() >= khuyenMai.getSoLuotToiDa()) {
            throw loiKhuyenMai(maCode, "đã hết lượt sử dụng");
        }
        if (ngay.isBefore(khuyenMai.getNgayBatDau()) || ngay.isAfter(khuyenMai.getNgayKetThuc())) {
            throw loiKhuyenMai(maCode, "chỉ áp dụng từ " + khuyenMai.getNgayBatDau().format(DINH_DANG_NGAY_HIEN_THI)
                    + " đến " + khuyenMai.getNgayKetThuc().format(DINH_DANG_NGAY_HIEN_THI));
        }
        if (khuyenMai.getCoSoSan() != null && !maCoSo.equals(khuyenMai.getCoSoSan().getMaCoSo())) {
            throw loiKhuyenMai(maCode, "không áp dụng tại cơ sở này");
        }
        if (khuyenMai.getDonToiThieu() != null && tongTienGoc.compareTo(khuyenMai.getDonToiThieu()) < 0) {
            throw loiKhuyenMai(maCode, "chỉ áp dụng cho đơn từ " + dinhDangTien(khuyenMai.getDonToiThieu()));
        }
    }

    /**
     * Tạo lỗi 400 cho mã khuyến mãi không dùng được.
     *
     * @param maCode mã khuyến mãi
     * @param lyDo   lý do
     * @return lỗi nghiệp vụ
     */
    private NghiepVuNhanVienException loiKhuyenMai(String maCode, String lyDo) {
        return new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST, "Mã khuyến mãi " + maCode + " " + lyDo);
    }

    /**
     * Tìm khách hàng theo số điện thoại.
     *
     * @param soDienThoai số điện thoại nhân viên nhập
     * @return khách hàng
     * @throws NghiepVuNhanVienException 404 nếu khách chưa có tài khoản
     */
    private KhachHang timKhachHang(String soDienThoai) {
        String soChuanHoa = chuanHoaSoDienThoai(soDienThoai);
        return khachHangRepository.findBySoDienThoai(soChuanHoa)
                .orElseThrow(() -> new NghiepVuNhanVienException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy khách hàng có số điện thoại " + soChuanHoa
                                + ". Khách cần đăng ký tài khoản trước khi đặt sân"));
    }

    /**
     * Chuẩn hóa số điện thoại: bỏ ký tự không phải số, đổi đầu số +84 / 84 thành 0.
     *
     * @param soDienThoai số điện thoại nhân viên nhập, ví dụ "+84 988.123.456"
     * @return số đã chuẩn hóa, ví dụ "0988123456"
     */
    private String chuanHoaSoDienThoai(String soDienThoai) {
        String chuSo = soDienThoai.replaceAll("\\D", "");
        if (chuSo.startsWith("84") && chuSo.length() == 11) {
            chuSo = "0" + chuSo.substring(2);
        }
        return chuSo;
    }

    /**
     * Ghi nhận khách đã trả tiền: cập nhật hóa đơn (tạo mới nếu đơn chưa có) và trạng thái đơn.
     * Không làm gì nếu hóa đơn đã thanh toán.
     *
     * @param don       đơn đặt sân
     * @param thanhToan phương thức và mã giao dịch
     * @param thoiDiem  thời điểm thu tiền
     */
    private void ghiNhanThanhToan(DonDatSan don, ThanhToanRequest thanhToan, LocalDateTime thoiDiem) {
        HoaDon hoaDon = don.getHoaDon();
        if (daThanhToan(hoaDon)) {
            return;
        }
        boolean hoaDonMoi = hoaDon == null; // Đơn cũ trong CSDL có thể chưa có hóa đơn
        if (hoaDonMoi) {
            hoaDon = HoaDon.builder()
                    .maHoaDon(sinhMaHoaDon(don.getMaDatSan()))
                    .donDatSan(don)
                    .build();
            don.setHoaDon(hoaDon);
        }
        hoaDon.setTongTien(don.getTongThanhToan());
        hoaDon.setPhuongThucTT(thanhToan.getPhuongThucTT().trim());
        hoaDon.setMaGiaoDich(catKhoangTrangHoacNull(thanhToan.getMaGiaoDich()));
        hoaDon.setNgayThanhToan(thoiDiem);
        hoaDon.setTrangThaiTT(TrangThaiNghiepVu.HD_DA_THANH_TOAN);
        if (hoaDonMoi) {
            entityManager.persist(hoaDon);
        }

        String trangThaiDon = don.getTrangThaiDon();
        if (TrangThaiNghiepVu.DON_CHO_THANH_TOAN.equals(trangThaiDon)
                || TrangThaiNghiepVu.DON_CHO_THANH_TOAN_TAI_QUAY.equals(trangThaiDon)) {
            don.setTrangThaiDon(TrangThaiNghiepVu.DON_DA_THANH_TOAN);
        }
    }

    /**
     * Sinh mã đơn mới theo ngày chơi, dạng SHB-yyyyMMdd-NNN (giống dữ liệu mẫu của nhóm).
     *
     * @param ngayDat ngày chơi
     * @return mã đơn chưa được dùng tại thời điểm gọi
     */
    private String sinhMaDatSan(LocalDate ngayDat) {
        String tienTo = "SHB-" + ngayDat.format(DINH_DANG_NGAY_MA_DON) + "-";
        int soLonNhat = donDatSanRepository.timMaTheoTienTo(tienTo).stream()
                .map(ma -> ma.substring(tienTo.length()))
                .filter(duoi -> duoi.matches("\\d{1,7}"))
                .mapToInt(Integer::parseInt)
                .max()
                .orElse(0);
        return tienTo + String.format("%03d", soLonNhat + 1);
    }

    /**
     * Sinh mã hóa đơn từ mã đơn, ví dụ SHB-20261207-001 → HD-20261207-001.
     *
     * @param maDatSan mã đơn
     * @return mã hóa đơn, tối đa 20 ký tự
     */
    private String sinhMaHoaDon(String maDatSan) {
        String duoi = maDatSan.startsWith("SHB-") ? maDatSan.substring(4) : maDatSan;
        String maHoaDon = "HD-" + duoi;
        return maHoaDon.length() <= DO_DAI_MA_TOI_DA
                ? maHoaDon
                : "HD-" + duoi.substring(duoi.length() - (DO_DAI_MA_TOI_DA - 3));
    }

    /**
     * Kiểm tra hóa đơn đã thu tiền chưa.
     *
     * @param hoaDon hóa đơn (có thể null)
     * @return true nếu đã thanh toán
     */
    private boolean daThanhToan(HoaDon hoaDon) {
        return hoaDon != null && TrangThaiNghiepVu.HD_DA_THANH_TOAN.equals(hoaDon.getTrangThaiTT());
    }

    /**
     * Đếm số sân theo trạng thái.
     *
     * @param dsSan     danh sách sân
     * @param trangThai trạng thái cần đếm
     * @return số sân
     */
    private int demSanTheoTrangThai(List<SanTheThao> dsSan, String trangThai) {
        return (int) dsSan.stream().filter(san -> trangThai.equals(san.getTrangThai())).count();
    }

    /**
     * Kiểm tra chuỗi có nội dung (khác null và không chỉ có khoảng trắng).
     *
     * @param chuoi chuỗi cần kiểm tra
     * @return true nếu có nội dung
     */
    private boolean coNoiDung(String chuoi) {
        return chuoi != null && !chuoi.isBlank();
    }

    /**
     * Cắt khoảng trắng hai đầu, trả về null nếu chuỗi rỗng.
     *
     * @param chuoi chuỗi đầu vào
     * @return chuỗi đã cắt hoặc null
     */
    private String catKhoangTrangHoacNull(String chuoi) {
        return coNoiDung(chuoi) ? chuoi.trim() : null;
    }

    /**
     * Định dạng số tiền để hiển thị trong thông báo, ví dụ 446250 → "446.250đ".
     *
     * @param soTien số tiền
     * @return chuỗi hiển thị
     */
    private String dinhDangTien(BigDecimal soTien) {
        return String.format(Locale.US, "%,d", soTien.setScale(0, RoundingMode.HALF_UP).longValue())
                .replace(',', '.') + "đ";
    }

    /**
     * Chuyển đơn đặt sân (entity) sang DTO trả về frontend.
     *
     * @param don đơn đặt sân
     * @return DTO đơn
     */
    private DonDatSanNhanVienDTO chuyenSangDTO(DonDatSan don) {
        SanTheThao san = don.getSanTheThao();
        KhachHang khachHang = don.getKhachHang();
        NhanVien nhanVienTao = don.getNhanVienTao();
        HoaDon hoaDon = don.getHoaDon();
        boolean daHuy = TrangThaiNghiepVu.DON_DA_HUY.equals(don.getTrangThaiDon());

        return DonDatSanNhanVienDTO.builder()
                .maDatSan(don.getMaDatSan())
                .maQRCheckIn(don.getMaQRCheckIn())
                .maSan(san.getMaSan())
                .tenSan(san.getTenSan())
                .monTheThao(san.getLoaiSan().getMonTheThao())
                .tenLoaiSan(san.getLoaiSan().getTenLoai())
                .ngayDat(don.getNgayDat())
                .gioBatDau(don.getGioBatDau())
                .gioKetThuc(don.getGioKetThuc())
                .maKhachHang(khachHang.getMaKhachHang())
                .tenKhachHang(khachHang.getHoTen())
                .soDienThoaiKhach(khachHang.getSoDienThoai())
                .nguonDat(nhanVienTao != null ? TrangThaiNghiepVu.NGUON_TAI_QUAY : TrangThaiNghiepVu.NGUON_ONLINE)
                .maNhanVienTao(nhanVienTao != null ? nhanVienTao.getMaNhanVien() : null)
                .tenNhanVienTao(nhanVienTao != null ? nhanVienTao.getHoTen() : null)
                .maCodeKhuyenMai(don.getKhuyenMai() != null ? don.getKhuyenMai().getMaCode() : null)
                .maThe(don.getTheThanhVien() != null ? don.getTheThanhVien().getMaThe() : null)
                .tongTienGoc(don.getTongTienGoc())
                .tienGiamGia(don.getTienGiamGia())
                .tongThanhToan(don.getTongThanhToan())
                .conPhaiThu(daHuy || daThanhToan(hoaDon) ? BigDecimal.ZERO : don.getTongThanhToan())
                .trangThaiDon(don.getTrangThaiDon())
                .maHoaDon(hoaDon != null ? hoaDon.getMaHoaDon() : null)
                .trangThaiThanhToan(hoaDon != null ? hoaDon.getTrangThaiTT() : TrangThaiNghiepVu.HD_CHO_THANH_TOAN)
                .phuongThucTT(hoaDon != null ? hoaDon.getPhuongThucTT() : null)
                .ngayThanhToan(hoaDon != null ? hoaDon.getNgayThanhToan() : null)
                .thoiGianHetHanGiuCho(don.getThoiGianHetHanGiuCho())
                .gioCheckIn(don.getGioCheckIn())
                .gioCheckOut(don.getGioCheckOut())
                .ghiChu(don.getGhiChu())
                .lyDoHuy(don.getLyDoHuy())
                .build();
    }
}
