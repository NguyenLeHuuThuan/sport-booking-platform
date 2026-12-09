package com.sportbooking.service.StaffServices;

import com.sportbooking.model.BangGiaKhungGio;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Tính tiền đặt sân: tiền gốc theo bảng giá khung giờ, giảm giá thẻ thành viên và khuyến mãi.
 * Không truy cập cơ sở dữ liệu nên có thể kiểm thử độc lập.
 * <p>
 * Quy tắc áp dụng bảng giá:
 * <ul>
 *   <li>"Ngày thường" áp dụng thứ Hai - thứ Sáu, "Cuối tuần" áp dụng thứ Bảy - Chủ Nhật,
 *       "Giờ vàng" áp dụng mọi ngày. "Ngày lễ" chưa áp dụng vì hệ thống chưa có lịch ngày lễ.</li>
 *   <li>Một phút thuộc nhiều khung thì ưu tiên: Cuối tuần &gt; Giờ vàng &gt; Ngày thường.</li>
 *   <li>Phút không thuộc khung nào tính theo giá thuê tham khảo của sân.</li>
 *   <li>Tiền được làm tròn đến đồng.</li>
 * </ul>
 */
@Component
public class GiaDatSanCalculator {

    /** Số phút trong một giờ, dùng để đổi đơn giá theo giờ sang tiền theo phút */
    private static final BigDecimal SO_PHUT_MOT_GIO = BigDecimal.valueOf(60);
    /** Dùng khi tính phần trăm */
    private static final BigDecimal MOT_TRAM = BigDecimal.valueOf(100);

    /**
     * Một đoạn thời gian liên tục có cùng đơn giá.
     *
     * @param tuGio        giờ bắt đầu đoạn
     * @param denGio       giờ kết thúc đoạn
     * @param loaiGia      loại khung giờ, hoặc "Giá tham khảo"
     * @param donGiaMotGio đơn giá cho 1 giờ
     */
    public record DoanGia(LocalTime tuGio, LocalTime denGio, String loaiGia, BigDecimal donGiaMotGio) {

        /**
         * Độ dài đoạn tính bằng phút.
         *
         * @return số phút
         */
        public int soPhut() {
            return (denGio.toSecondOfDay() - tuGio.toSecondOfDay()) / 60;
        }

        /**
         * Tiền của đoạn, làm tròn đến đồng.
         *
         * @return thành tiền
         */
        public BigDecimal thanhTien() {
            return donGiaMotGio.multiply(BigDecimal.valueOf(soPhut()))
                    .divide(SO_PHUT_MOT_GIO, 0, RoundingMode.HALF_UP);
        }
    }

    /**
     * Kết quả tính tiền gốc.
     *
     * @param chiTiet  các đoạn giá theo thứ tự thời gian
     * @param tongTien tổng tiền gốc, làm tròn đến đồng
     * @param soPhut   tổng thời lượng (phút)
     */
    public record KetQuaTienGoc(List<DoanGia> chiTiet, BigDecimal tongTien, int soPhut) {
    }

    /**
     * Tính tiền gốc của một lượt đặt sân theo bảng giá khung giờ.
     *
     * @param giaThamKhao giá thuê tham khảo 1 giờ của sân (dùng cho phút không thuộc khung nào)
     * @param bangGia     bảng giá khung giờ của sân (có thể rỗng)
     * @param ngay        ngày chơi, để biết ngày thường hay cuối tuần
     * @param gioBatDau   giờ bắt đầu
     * @param gioKetThuc  giờ kết thúc, phải sau giờ bắt đầu
     * @return chi tiết và tổng tiền gốc
     * @throws IllegalArgumentException nếu giờ kết thúc không sau giờ bắt đầu
     */
    public KetQuaTienGoc tinhTienGoc(BigDecimal giaThamKhao, List<BangGiaKhungGio> bangGia,
                                     LocalDate ngay, LocalTime gioBatDau, LocalTime gioKetThuc) {
        int phutBatDau = gioBatDau.toSecondOfDay() / 60;
        int phutKetThuc = gioKetThuc.toSecondOfDay() / 60;
        if (phutKetThuc <= phutBatDau) {
            throw new IllegalArgumentException("Giờ kết thúc phải sau giờ bắt đầu");
        }

        // Chỉ giữ các khung áp dụng cho ngày này, sắp theo độ ưu tiên
        List<BangGiaKhungGio> khungApDung = bangGia.stream()
                .filter(khung -> apDungChoNgay(khung.getLoaiKhungGio(), ngay))
                .sorted(Comparator.comparingInt(khung -> doUuTien(khung.getLoaiKhungGio())))
                .toList();

        List<DoanGia> chiTiet = new ArrayList<>();
        BigDecimal tongGiaNhanPhut = BigDecimal.ZERO; // Tổng (đơn giá × số phút), chia 60 ở cuối để tránh sai số làm tròn
        int phut = phutBatDau;
        while (phut < phutKetThuc) {
            BangGiaKhungGio khung = timKhungChuaPhut(khungApDung, phut);
            // Kéo dài đoạn đến khi khung giá đổi hoặc hết giờ đặt
            int cuoiDoan = phut + 1;
            while (cuoiDoan < phutKetThuc && timKhungChuaPhut(khungApDung, cuoiDoan) == khung) {
                cuoiDoan++;
            }
            BigDecimal donGia = khung != null ? khung.getDonGia() : giaThamKhao;
            String loaiGia = khung != null ? khung.getLoaiKhungGio() : TrangThaiNghiepVu.KG_GIA_THAM_KHAO;
            chiTiet.add(new DoanGia(LocalTime.ofSecondOfDay(phut * 60L), LocalTime.ofSecondOfDay(cuoiDoan * 60L),
                    loaiGia, donGia));
            tongGiaNhanPhut = tongGiaNhanPhut.add(donGia.multiply(BigDecimal.valueOf(cuoiDoan - phut)));
            phut = cuoiDoan;
        }

        BigDecimal tongTien = tongGiaNhanPhut.divide(SO_PHUT_MOT_GIO, 0, RoundingMode.HALF_UP);
        return new KetQuaTienGoc(chiTiet, tongTien, phutKetThuc - phutBatDau);
    }

    /**
     * Kiểm tra một loại khung giờ có áp dụng cho ngày chơi không.
     *
     * @param loaiKhungGio loại khung giờ trong bảng giá
     * @param ngay         ngày chơi
     * @return true nếu áp dụng
     */
    public boolean apDungChoNgay(String loaiKhungGio, LocalDate ngay) {
        if (loaiKhungGio == null) {
            return true;
        }
        boolean cuoiTuan = ngay.getDayOfWeek() == DayOfWeek.SATURDAY || ngay.getDayOfWeek() == DayOfWeek.SUNDAY;
        return switch (loaiKhungGio) {
            case TrangThaiNghiepVu.KG_CUOI_TUAN -> cuoiTuan;
            case TrangThaiNghiepVu.KG_NGAY_THUONG -> !cuoiTuan;
            case TrangThaiNghiepVu.KG_NGAY_LE -> false; // Chưa có dữ liệu ngày lễ
            default -> true; // Giờ vàng và các loại khác áp dụng mọi ngày
        };
    }

    /**
     * Tính tiền giảm nhờ thẻ thành viên.
     *
     * @param tienGoc  tiền gốc của đơn
     * @param phanTram phần trăm giảm của gói thẻ
     * @return tiền giảm, làm tròn đến đồng
     */
    public BigDecimal tinhGiamTheThanhVien(BigDecimal tienGoc, int phanTram) {
        return tienGoc.multiply(BigDecimal.valueOf(phanTram)).divide(MOT_TRAM, 0, RoundingMode.HALF_UP);
    }

    /**
     * Tính tiền giảm nhờ mã khuyến mãi (đã kiểm tra mã hợp lệ trước đó).
     *
     * @param tienGoc     tiền gốc của đơn
     * @param loaiGiamGia "Tiền mặt" hoặc "Phần trăm"
     * @param giaTriGiam  số tiền giảm, hoặc số phần trăm giảm
     * @param giamToiDa   mức giảm tối đa (null = không giới hạn)
     * @return tiền giảm, không vượt quá tiền gốc, làm tròn đến đồng
     */
    public BigDecimal tinhGiamKhuyenMai(BigDecimal tienGoc, String loaiGiamGia,
                                        BigDecimal giaTriGiam, BigDecimal giamToiDa) {
        BigDecimal tienGiam = TrangThaiNghiepVu.KM_PHAN_TRAM.equals(loaiGiamGia)
                ? tienGoc.multiply(giaTriGiam).divide(MOT_TRAM, 0, RoundingMode.HALF_UP)
                : giaTriGiam;
        if (giamToiDa != null && tienGiam.compareTo(giamToiDa) > 0) {
            tienGiam = giamToiDa;
        }
        return tienGiam.min(tienGoc).setScale(0, RoundingMode.HALF_UP);
    }

    /**
     * Tìm khung giá chứa một phút trong ngày (khung đã được sắp theo độ ưu tiên).
     *
     * @param khungApDung các khung áp dụng cho ngày chơi
     * @param phut        phút trong ngày (0 - 1439)
     * @return khung đầu tiên chứa phút đó, hoặc null nếu không có
     */
    private BangGiaKhungGio timKhungChuaPhut(List<BangGiaKhungGio> khungApDung, int phut) {
        for (BangGiaKhungGio khung : khungApDung) {
            int batDau = khung.getGioBatDau().toSecondOfDay() / 60;
            int ketThuc = khung.getGioKetThuc().toSecondOfDay() / 60;
            if (phut >= batDau && phut < ketThuc) {
                return khung;
            }
        }
        return null;
    }

    /**
     * Độ ưu tiên của loại khung giờ khi các khung chồng lên nhau (số nhỏ được ưu tiên hơn).
     *
     * @param loaiKhungGio loại khung giờ
     * @return độ ưu tiên
     */
    private int doUuTien(String loaiKhungGio) {
        if (loaiKhungGio == null) {
            return 9;
        }
        return switch (loaiKhungGio) {
            case TrangThaiNghiepVu.KG_NGAY_LE -> 0;
            case TrangThaiNghiepVu.KG_CUOI_TUAN -> 1;
            case TrangThaiNghiepVu.KG_GIO_VANG -> 2;
            case TrangThaiNghiepVu.KG_NGAY_THUONG -> 3;
            default -> 4;
        };
    }
}
