package com.sportbooking.service.StaffServices;

import com.sportbooking.dto.StaffDTOs.HoSoNhanVienDTO;
import com.sportbooking.dto.StaffDTOs.ThongBaoDTO;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.NhanVien;
import com.sportbooking.model.PhuongXa;
import com.sportbooking.model.ThongBao;
import com.sportbooking.repository.StaffRepositories.StaffThongBaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/**
 * Hồ sơ nhân viên và thông báo của tài khoản nhân viên.
 */
@Service
@RequiredArgsConstructor
public class StaffProfileService {

    private final StaffAccessService accessService;
    private final StaffThongBaoRepository thongBaoRepository;

    /**
     * Lấy hồ sơ nhân viên kèm thông tin cơ sở làm việc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return hồ sơ nhân viên
     */
    @Transactional(readOnly = true)
    public HoSoNhanVienDTO layHoSo(String maTaiKhoan) {
        NhanVien nhanVien = accessService.layNhanVien(maTaiKhoan);
        CoSoSan coSo = nhanVien.getCoSoSan();
        return HoSoNhanVienDTO.builder()
                .maNhanVien(nhanVien.getMaNhanVien())
                .maTaiKhoan(nhanVien.getTaiKhoan().getMaTaiKhoan())
                .tenDangNhap(nhanVien.getTaiKhoan().getTenDangNhap())
                .hoTen(nhanVien.getHoTen())
                .soDienThoai(nhanVien.getSoDienThoai())
                .email(nhanVien.getEmail())
                .caTruc(nhanVien.getCaTruc())
                .phanQuyen(nhanVien.getPhanQuyen())
                .maCoSo(coSo.getMaCoSo())
                .tenCoSo(coSo.getTenCoSo())
                .diaChiCoSo(ghepDiaChi(coSo))
                .soDienThoaiCoSo(coSo.getSoDienThoai())
                .gioMoCua(coSo.getGioMoCua())
                .gioDongCua(coSo.getGioDongCua())
                .build();
    }

    /**
     * Lấy danh sách thông báo của nhân viên, mới nhất trước.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return danh sách thông báo
     */
    @Transactional(readOnly = true)
    public List<ThongBaoDTO> layThongBao(String maTaiKhoan) {
        accessService.layNhanVien(maTaiKhoan);
        return thongBaoRepository.findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(maTaiKhoan)
                .stream()
                .map(this::chuyenSangDTO)
                .toList();
    }

    /**
     * Đánh dấu một thông báo là đã đọc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @param maThongBao mã thông báo
     * @return thông báo sau khi cập nhật
     * @throws NghiepVuNhanVienException 404 nếu thông báo không thuộc tài khoản này
     */
    @Transactional
    public ThongBaoDTO danhDauDaDoc(String maTaiKhoan, String maThongBao) {
        accessService.layNhanVien(maTaiKhoan);
        ThongBao thongBao = thongBaoRepository.findByMaThongBaoAndTaiKhoan_MaTaiKhoan(maThongBao, maTaiKhoan)
                .orElseThrow(() -> new NghiepVuNhanVienException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy thông báo " + maThongBao));
        thongBao.setDaDoc(true);
        return chuyenSangDTO(thongBao);
    }

    /**
     * Đánh dấu tất cả thông báo của nhân viên là đã đọc.
     *
     * @param maTaiKhoan mã tài khoản nhân viên
     * @return số thông báo được cập nhật
     */
    @Transactional
    public int danhDauTatCaDaDoc(String maTaiKhoan) {
        accessService.layNhanVien(maTaiKhoan);
        return thongBaoRepository.danhDauDaDocTatCa(maTaiKhoan);
    }

    /**
     * Ghép địa chỉ đầy đủ của cơ sở: số nhà/đường, phường/xã, tỉnh/thành.
     *
     * @param coSo cơ sở sân
     * @return địa chỉ đầy đủ
     */
    private String ghepDiaChi(CoSoSan coSo) {
        List<String> phan = new ArrayList<>();
        phan.add(coSo.getDiaChiChiTiet());
        PhuongXa phuongXa = coSo.getPhuongXa();
        if (phuongXa != null) {
            phan.add(phuongXa.getTenPhuongXa());
            if (phuongXa.getTinhThanh() != null) {
                phan.add(phuongXa.getTinhThanh().getTenTinhThanh());
            }
        }
        return String.join(", ", phan);
    }

    /**
     * Chuyển thông báo (entity) sang DTO trả về frontend.
     *
     * @param thongBao entity thông báo
     * @return DTO thông báo
     */
    private ThongBaoDTO chuyenSangDTO(ThongBao thongBao) {
        return ThongBaoDTO.builder()
                .maThongBao(thongBao.getMaThongBao())
                .tieuDe(thongBao.getTieuDe())
                .noiDung(thongBao.getNoiDung())
                .thoiGian(thongBao.getThoiGian())
                .daDoc(thongBao.getDaDoc())
                .build();
    }
}
