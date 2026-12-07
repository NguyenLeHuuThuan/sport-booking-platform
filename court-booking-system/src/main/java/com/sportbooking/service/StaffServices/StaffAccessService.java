package com.sportbooking.service.StaffServices;

import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.NhanVien;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.repository.StaffRepositories.StaffDonDatSanRepository;
import com.sportbooking.repository.StaffRepositories.StaffNhanVienRepository;
import com.sportbooking.repository.StaffRepositories.StaffSanTheThaoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

/**
 * Xác định nhân viên đang thao tác và kiểm tra nhân viên chỉ làm việc với sân / đơn
 * thuộc cơ sở của mình. Các service khác của phân hệ Nhân viên đều đi qua lớp này.
 */
@Service
@RequiredArgsConstructor
public class StaffAccessService {

    private final StaffNhanVienRepository nhanVienRepository;
    private final StaffSanTheThaoRepository sanTheThaoRepository;
    private final StaffDonDatSanRepository donDatSanRepository;

    /**
     * Lấy nhân viên theo mã tài khoản đăng nhập, chỉ khi tài khoản đang mở.
     *
     * @param maTaiKhoan mã tài khoản, ví dụ "STF-8824"
     * @return nhân viên (đã kèm tài khoản và cơ sở sân)
     * @throws NghiepVuNhanVienException 404 nếu không có nhân viên, 403 nếu tài khoản bị khóa
     */
    public NhanVien layNhanVien(String maTaiKhoan) {
        NhanVien nhanVien = nhanVienRepository.timTheoMaTaiKhoan(maTaiKhoan)
                .orElseThrow(() -> new NghiepVuNhanVienException(HttpStatus.NOT_FOUND,
                        "Không tìm thấy nhân viên ứng với tài khoản " + maTaiKhoan));
        String trangThaiTaiKhoan = nhanVien.getTaiKhoan().getTrangThai();
        if (!TrangThaiNghiepVu.TAI_KHOAN_DANG_MO.equals(trangThaiTaiKhoan)) {
            throw new NghiepVuNhanVienException(HttpStatus.FORBIDDEN,
                    "Tài khoản nhân viên đang ở trạng thái '" + trangThaiTaiKhoan + "', không thể thao tác");
        }
        return nhanVien;
    }

    /**
     * Lấy một sân thuộc cơ sở của nhân viên (chỉ đọc, không khóa).
     *
     * @param nhanVien nhân viên đang thao tác
     * @param maSan    mã sân
     * @return sân
     * @throws NghiepVuNhanVienException 404 nếu sân không có hoặc thuộc cơ sở khác
     */
    public SanTheThao laySan(NhanVien nhanVien, String maSan) {
        SanTheThao san = sanTheThaoRepository.findById(maSan)
                .orElseThrow(() -> khongThuocCoSo("sân", maSan));
        if (!thuocCoSo(nhanVien, san.getCoSoSan().getMaCoSo())) {
            throw khongThuocCoSo("sân", maSan);
        }
        return san;
    }

    /**
     * Lấy một sân thuộc cơ sở của nhân viên và khóa dòng dữ liệu đến hết giao dịch.
     * Phải gọi bên trong một giao dịch (@Transactional).
     *
     * @param nhanVien nhân viên đang thao tác
     * @param maSan    mã sân
     * @return sân đã khóa
     * @throws NghiepVuNhanVienException 404 nếu sân không có hoặc thuộc cơ sở khác
     */
    public SanTheThao layVaKhoaSan(NhanVien nhanVien, String maSan) {
        SanTheThao san = sanTheThaoRepository.khoaTheoMa(maSan)
                .orElseThrow(() -> khongThuocCoSo("sân", maSan));
        if (!thuocCoSo(nhanVien, san.getCoSoSan().getMaCoSo())) {
            throw khongThuocCoSo("sân", maSan);
        }
        return san;
    }

    /**
     * Lấy chi tiết một đơn thuộc cơ sở của nhân viên (chỉ đọc).
     *
     * @param nhanVien nhân viên đang thao tác
     * @param maDatSan mã đơn
     * @return đơn đặt sân
     * @throws NghiepVuNhanVienException 404 nếu đơn không có hoặc thuộc cơ sở khác
     */
    public DonDatSan layDon(NhanVien nhanVien, String maDatSan) {
        DonDatSan don = donDatSanRepository.timChiTiet(maDatSan)
                .orElseThrow(() -> khongThuocCoSo("đơn", maDatSan));
        if (!thuocCoSo(nhanVien, don.getSanTheThao().getCoSoSan().getMaCoSo())) {
            throw khongThuocCoSo("đơn", maDatSan);
        }
        return don;
    }

    /**
     * Lấy một đơn thuộc cơ sở của nhân viên và khóa dòng dữ liệu đến hết giao dịch,
     * dùng trước khi thay đổi đơn. Phải gọi bên trong một giao dịch (@Transactional).
     *
     * @param nhanVien nhân viên đang thao tác
     * @param maDatSan mã đơn
     * @return đơn đã khóa
     * @throws NghiepVuNhanVienException 404 nếu đơn không có hoặc thuộc cơ sở khác
     */
    public DonDatSan layVaKhoaDon(NhanVien nhanVien, String maDatSan) {
        DonDatSan don = donDatSanRepository.khoaTheoMa(maDatSan)
                .orElseThrow(() -> khongThuocCoSo("đơn", maDatSan));
        if (!thuocCoSo(nhanVien, don.getSanTheThao().getCoSoSan().getMaCoSo())) {
            throw khongThuocCoSo("đơn", maDatSan);
        }
        return don;
    }

    /**
     * Kiểm tra một cơ sở có phải nơi nhân viên làm việc không.
     *
     * @param nhanVien nhân viên
     * @param maCoSo   mã cơ sở cần so
     * @return true nếu cùng cơ sở
     */
    private boolean thuocCoSo(NhanVien nhanVien, String maCoSo) {
        return nhanVien.getCoSoSan().getMaCoSo().equals(maCoSo);
    }

    /**
     * Tạo lỗi 404 khi không tìm thấy dữ liệu trong cơ sở của nhân viên.
     * Không phân biệt "không tồn tại" và "thuộc cơ sở khác" để không lộ dữ liệu cơ sở khác.
     *
     * @param loai loại dữ liệu ("sân", "đơn")
     * @param ma   mã dữ liệu
     * @return lỗi nghiệp vụ
     */
    private NghiepVuNhanVienException khongThuocCoSo(String loai, String ma) {
        return new NghiepVuNhanVienException(HttpStatus.NOT_FOUND,
                "Không tìm thấy " + loai + " " + ma + " tại cơ sở của bạn");
    }
}
