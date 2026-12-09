package com.sportbooking.service.StaffServices;

import com.sportbooking.model.BangGiaKhungGio;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

/**
 * Kiểm thử cách tính tiền đặt sân. Số liệu lấy theo dữ liệu mẫu trong database/SportHubDB_Pro.sql.
 */
class GiaDatSanCalculatorTest {

    /** Bộ tính tiền cần kiểm thử */
    private final GiaDatSanCalculator calculator = new GiaDatSanCalculator();

    /** Thứ Hai */
    private static final LocalDate NGAY_THUONG = LocalDate.of(2026, 12, 7);
    /** Chủ Nhật (ngày của đơn mẫu SHB-20261025-090) */
    private static final LocalDate CHU_NHAT = LocalDate.of(2026, 10, 25);

    /**
     * Tạo một dòng bảng giá.
     *
     * @param batDau giờ bắt đầu "HH:mm"
     * @param ketThuc giờ kết thúc "HH:mm"
     * @param loai   loại khung giờ
     * @param donGia đơn giá 1 giờ
     * @return dòng bảng giá
     */
    private static BangGiaKhungGio khung(String batDau, String ketThuc, String loai, long donGia) {
        return BangGiaKhungGio.builder()
                .gioBatDau(LocalTime.parse(batDau))
                .gioKetThuc(LocalTime.parse(ketThuc))
                .loaiKhungGio(loai)
                .donGia(BigDecimal.valueOf(donGia))
                .build();
    }

    /**
     * Tính tiền gốc với giờ dạng chuỗi cho gọn.
     */
    private GiaDatSanCalculator.KetQuaTienGoc tinh(long giaThamKhao, List<BangGiaKhungGio> bangGia,
                                                   LocalDate ngay, String batDau, String ketThuc) {
        return calculator.tinhTienGoc(BigDecimal.valueOf(giaThamKhao), bangGia, ngay,
                LocalTime.parse(batDau), LocalTime.parse(ketThuc));
    }

    /** Sân không có bảng giá thì tính theo giá tham khảo. */
    @Test
    void khongCoBangGia_tinhTheoGiaThamKhao() {
        var ketQua = tinh(150_000, List.of(), NGAY_THUONG, "18:00", "19:30");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("225000");
        assertThat(ketQua.soPhut()).isEqualTo(90);
        assertThat(ketQua.chiTiet()).hasSize(1);
        assertThat(ketQua.chiTiet().get(0).loaiGia()).isEqualTo(TrangThaiNghiepVu.KG_GIA_THAM_KHAO);
    }

    /** Đơn mẫu SHB-20261025-090: sân SB7-A2, Chủ Nhật 18:30 - 20:00, khung "Cuối tuần" 380.000đ/giờ. */
    @Test
    void cuoiTuan_apDungKhungCuoiTuan_khopDonMau() {
        var bangGia = List.of(khung("17:30", "20:30", TrangThaiNghiepVu.KG_CUOI_TUAN, 380_000));

        var ketQua = tinh(350_000, bangGia, CHU_NHAT, "18:30", "20:00");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("570000");
    }

    /** Khung "Cuối tuần" không áp dụng vào ngày thường. */
    @Test
    void ngayThuong_khongApDungKhungCuoiTuan() {
        var bangGia = List.of(khung("17:30", "20:30", TrangThaiNghiepVu.KG_CUOI_TUAN, 380_000));

        var ketQua = tinh(350_000, bangGia, NGAY_THUONG, "18:30", "20:00");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("525000");
    }

    /** Sân CL-C1: đặt 15:00 - 18:00 thứ Hai đi qua 3 mức giá: ngày thường, giá tham khảo, giờ vàng. */
    @Test
    void datVatQuaNhieuKhung_tinhTungDoan() {
        var bangGia = List.of(
                khung("05:00", "16:00", TrangThaiNghiepVu.KG_NGAY_THUONG, 90_000),
                khung("17:00", "21:00", TrangThaiNghiepVu.KG_GIO_VANG, 120_000));

        var ketQua = tinh(120_000, bangGia, NGAY_THUONG, "15:00", "18:00");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("330000");
        assertThat(ketQua.chiTiet()).extracting(GiaDatSanCalculator.DoanGia::loaiGia).containsExactly(
                TrangThaiNghiepVu.KG_NGAY_THUONG, TrangThaiNghiepVu.KG_GIA_THAM_KHAO, TrangThaiNghiepVu.KG_GIO_VANG);
        assertThat(ketQua.chiTiet()).extracting(GiaDatSanCalculator.DoanGia::soPhut).containsExactly(60, 60, 60);
    }

    /** Hai khung chồng nhau thì "Giờ vàng" được ưu tiên hơn "Ngày thường". */
    @Test
    void khungChongNhau_uuTienGioVang() {
        var bangGia = List.of(
                khung("05:00", "22:00", TrangThaiNghiepVu.KG_NGAY_THUONG, 90_000),
                khung("17:00", "21:00", TrangThaiNghiepVu.KG_GIO_VANG, 120_000));

        var ketQua = tinh(100_000, bangGia, NGAY_THUONG, "16:30", "17:30");

        // 30 phút × 90.000đ + 30 phút × 120.000đ
        assertThat(ketQua.tongTien()).isEqualByComparingTo("105000");
    }

    /** Khung "Ngày lễ" chưa được áp dụng vì hệ thống chưa có lịch ngày lễ. */
    @Test
    void khungNgayLe_chuaApDung() {
        var bangGia = List.of(khung("05:00", "22:00", TrangThaiNghiepVu.KG_NGAY_LE, 500_000));

        var ketQua = tinh(100_000, bangGia, NGAY_THUONG, "18:00", "19:00");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("100000");
    }

    /** Tiền được làm tròn đến đồng: 50 phút × 100.000đ/giờ = 83.333,33đ → 83.333đ. */
    @Test
    void lamTronDenDong() {
        var ketQua = tinh(100_000, List.of(), NGAY_THUONG, "18:00", "18:50");

        assertThat(ketQua.tongTien()).isEqualByComparingTo("83333");
    }

    /** Giờ kết thúc không sau giờ bắt đầu thì báo lỗi. */
    @Test
    void gioKhongHopLe_baoLoi() {
        assertThatThrownBy(() -> tinh(100_000, List.of(), NGAY_THUONG, "19:00", "19:00"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    /** Đơn mẫu SHB-20261025-089: thẻ Gold giảm 15% trên 525.000đ = 78.750đ. */
    @Test
    void giamTheThanhVien_khopDonMau() {
        assertThat(calculator.tinhGiamTheThanhVien(new BigDecimal("525000"), 15)).isEqualByComparingTo("78750");
    }

    /**
     * Đơn mẫu SHB-20261025-090: thẻ Silver 10% (57.000đ) + mã WEEKEND10 10% tối đa 80.000đ (57.000đ)
     * = tổng giảm 114.000đ.
     */
    @Test
    void giamKhuyenMaiPhanTram_khopDonMau() {
        BigDecimal tienGoc = new BigDecimal("570000");
        BigDecimal giamThe = calculator.tinhGiamTheThanhVien(tienGoc, 10);
        BigDecimal giamKhuyenMai = calculator.tinhGiamKhuyenMai(tienGoc, TrangThaiNghiepVu.KM_PHAN_TRAM,
                new BigDecimal("10.00"), new BigDecimal("80000.00"));

        assertThat(giamKhuyenMai).isEqualByComparingTo("57000");
        assertThat(giamThe.add(giamKhuyenMai)).isEqualByComparingTo("114000");
    }

    /** Khuyến mãi phần trăm không vượt mức giảm tối đa. */
    @Test
    void giamKhuyenMaiPhanTram_khongVuotToiDa() {
        BigDecimal giam = calculator.tinhGiamKhuyenMai(new BigDecimal("1000000"), TrangThaiNghiepVu.KM_PHAN_TRAM,
                new BigDecimal("10.00"), new BigDecimal("80000.00"));

        assertThat(giam).isEqualByComparingTo("80000");
    }

    /** Khuyến mãi tiền mặt không vượt quá tiền gốc của đơn. */
    @Test
    void giamKhuyenMaiTienMat_khongVuotTienGoc() {
        BigDecimal giam = calculator.tinhGiamKhuyenMai(new BigDecimal("30000"), "Tiền mặt",
                new BigDecimal("50000.00"), new BigDecimal("50000.00"));

        assertThat(giam).isEqualByComparingTo("30000");
    }
}
