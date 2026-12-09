package com.sportbooking.service.StaffServices;

import com.sportbooking.dto.StaffDTOs.CapNhatTrangThaiSanRequest;
import com.sportbooking.dto.StaffDTOs.KhungGioGiaDTO;
import com.sportbooking.dto.StaffDTOs.SanNhanVienDTO;
import com.sportbooking.model.BangGiaKhungGio;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.NhanVien;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.repository.StaffRepositories.StaffBangGiaKhungGioRepository;
import com.sportbooking.repository.StaffRepositories.StaffDonDatSanRepository;
import com.sportbooking.repository.StaffRepositories.StaffSanTheThaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Nghiệp vụ về sân của nhân viên: xem sân và bảng giá, tìm sân trống, chuyển sân bảo trì / mở lại.
 */
@Service
@RequiredArgsConstructor
public class StaffCourtService {

    private final StaffAccessService accessService;
    private final StaffSanTheThaoRepository sanTheThaoRepository;
    private final StaffBangGiaKhungGioRepository bangGiaRepository;
    private final StaffDonDatSanRepository donDatSanRepository;

    /**
     * Lấy toàn bộ sân của cơ sở nhân viên, kèm bảng giá theo khung giờ.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return danh sách sân
     */
    @Transactional(readOnly = true)
    public List<SanNhanVienDTO> layDanhSachSan(String maTaiKhoan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        List<SanTheThao> dsSan = sanTheThaoRepository.timTheoCoSo(nhanVien.getCoSoSan().getMaCoSo());
        return chuyenDanhSachSangDTO(dsSan);
    }

    /**
     * Tìm các sân còn trống (không bảo trì, không có đơn chưa hủy trùng giờ) trong một khung giờ.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param ngay       ngày chơi
     * @param gioBatDau  giờ bắt đầu
     * @param gioKetThuc giờ kết thúc
     * @return các sân còn trống
     * @throws NghiepVuNhanVienException 400 nếu giờ kết thúc không sau giờ bắt đầu
     */
    @Transactional(readOnly = true)
    public List<SanNhanVienDTO> timSanTrong(String maTaiKhoan, LocalDate ngay,
                                            LocalTime gioBatDau, LocalTime gioKetThuc) {
        if (!gioKetThuc.isAfter(gioBatDau)) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST, "Giờ kết thúc phải sau giờ bắt đầu");
        }
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        String maCoSo = nhanVien.getCoSoSan().getMaCoSo();
        Set<String> sanDaBan = donDatSanRepository.timKhungGioDaDat(maCoSo, ngay, TrangThaiNghiepVu.DON_DA_HUY)
                .stream()
                .filter(khung -> khung.trungVoi(gioBatDau, gioKetThuc))
                .map(StaffDonDatSanRepository.KhungGioDaDat::getMaSan)
                .collect(Collectors.toSet());
        List<SanTheThao> sanTrong = sanTheThaoRepository.timTheoCoSo(maCoSo).stream()
                .filter(san -> !TrangThaiNghiepVu.SAN_BAO_TRI.equals(san.getTrangThai()))
                .filter(san -> !sanDaBan.contains(san.getMaSan()))
                .toList();
        return chuyenDanhSachSangDTO(sanTrong);
    }

    /**
     * Chuyển sân sang "Bảo trì" hoặc mở lại thành "Trống".
     * "Đang sử dụng" không đặt tay được mà tự đổi khi check-in / trả sân.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maSan      mã sân
     * @param yeuCau     trạng thái mới
     * @return sân sau khi cập nhật
     * @throws NghiepVuNhanVienException 400 nếu trạng thái không hợp lệ, 409 nếu sân đang có khách
     *                                   hoặc còn đơn chờ trong hôm nay (khi chuyển bảo trì)
     */
    @Transactional
    public SanNhanVienDTO capNhatTrangThai(String maTaiKhoan, String maSan, CapNhatTrangThaiSanRequest yeuCau) {
        String trangThaiMoi = yeuCau.getTrangThai().trim();
        if (!TrangThaiNghiepVu.SAN_TRONG.equals(trangThaiMoi) && !TrangThaiNghiepVu.SAN_BAO_TRI.equals(trangThaiMoi)) {
            throw new NghiepVuNhanVienException(HttpStatus.BAD_REQUEST,
                    "Nhân viên chỉ được chuyển sân sang '" + TrangThaiNghiepVu.SAN_TRONG
                            + "' hoặc '" + TrangThaiNghiepVu.SAN_BAO_TRI + "'");
        }
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        SanTheThao san = accessService.layVaKhoaSan(nhanVien, maSan);
        if (trangThaiMoi.equals(san.getTrangThai())) {
            return chuyenSangDTO(san, bangGiaRepository.findBySanTheThao_MaSanOrderByGioBatDau(maSan));
        }

        // Không được bảo trì hoặc mở lại khi vẫn còn khách chưa trả sân
        List<DonDatSan> donDangDung = donDatSanRepository.timTheoSanVaTrangThai(maSan, TrangThaiNghiepVu.DON_DANG_SU_DUNG);
        if (!donDangDung.isEmpty()) {
            throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                    san.getTenSan() + " đang có khách (đơn " + donDangDung.get(0).getMaDatSan()
                            + "), cần trả sân trước khi đổi trạng thái");
        }

        if (TrangThaiNghiepVu.SAN_BAO_TRI.equals(trangThaiMoi)) {
            // Cơ sở dữ liệu chặn mọi thao tác trên đơn của sân đang bảo trì, nên phải xử lý các đơn còn lại trong ngày trước
            LocalDateTime bayGio = LocalDateTime.now();
            List<String> donConLaiHomNay = donDatSanRepository
                    .timTheoSanNgayVaTrangThai(maSan, bayGio.toLocalDate(), TrangThaiNghiepVu.DON_CHO_NHAN_SAN)
                    .stream()
                    .filter(don -> don.getGioKetThuc().isAfter(bayGio.toLocalTime()))
                    .map(DonDatSan::getMaDatSan)
                    .toList();
            if (!donConLaiHomNay.isEmpty()) {
                throw new NghiepVuNhanVienException(HttpStatus.CONFLICT,
                        san.getTenSan() + " còn " + donConLaiHomNay.size() + " đơn chờ khách hôm nay ("
                                + String.join(", ", donConLaiHomNay) + "), hãy hủy hoặc xử lý các đơn này trước khi bảo trì");
            }
        }

        san.setTrangThai(trangThaiMoi);
        return chuyenSangDTO(san, bangGiaRepository.findBySanTheThao_MaSanOrderByGioBatDau(maSan));
    }

    /**
     * Chuyển danh sách sân sang DTO, lấy bảng giá của tất cả sân bằng một câu truy vấn.
     *
     * @param dsSan danh sách sân
     * @return danh sách DTO
     */
    private List<SanNhanVienDTO> chuyenDanhSachSangDTO(List<SanTheThao> dsSan) {
        if (dsSan.isEmpty()) {
            return List.of();
        }
        List<String> dsMaSan = dsSan.stream().map(SanTheThao::getMaSan).toList();
        Map<String, List<BangGiaKhungGio>> bangGiaTheoSan = bangGiaRepository.timTheoDanhSachSan(dsMaSan).stream()
                .collect(Collectors.groupingBy(khung -> khung.getSanTheThao().getMaSan()));
        return dsSan.stream()
                .map(san -> chuyenSangDTO(san, bangGiaTheoSan.getOrDefault(san.getMaSan(), List.of())))
                .toList();
    }

    /**
     * Chuyển một sân (entity) và bảng giá của nó sang DTO.
     *
     * @param san     sân
     * @param bangGia bảng giá khung giờ của sân
     * @return DTO sân
     */
    private SanNhanVienDTO chuyenSangDTO(SanTheThao san, List<BangGiaKhungGio> bangGia) {
        return SanNhanVienDTO.builder()
                .maSan(san.getMaSan())
                .tenSan(san.getTenSan())
                .maLoaiSan(san.getLoaiSan().getMaLoaiSan())
                .tenLoaiSan(san.getLoaiSan().getTenLoai())
                .monTheThao(san.getLoaiSan().getMonTheThao())
                .giaThueThamKhao(san.getGiaThueThamKhao())
                .moTa(san.getMoTa())
                .hinhAnh(san.getHinhAnh())
                .trangThai(san.getTrangThai())
                .bangGia(bangGia.stream()
                        .map(khung -> KhungGioGiaDTO.builder()
                                .maKhungGio(khung.getMaKhungGio())
                                .gioBatDau(khung.getGioBatDau())
                                .gioKetThuc(khung.getGioKetThuc())
                                .loaiKhungGio(khung.getLoaiKhungGio())
                                .donGia(khung.getDonGia())
                                .build())
                        .toList())
                .build();
    }
}
