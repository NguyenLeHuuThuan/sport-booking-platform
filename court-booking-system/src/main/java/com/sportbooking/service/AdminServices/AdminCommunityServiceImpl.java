package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminCommunityPostDTO;
import com.sportbooking.dto.admin.AdminHandleReportRequestDTO;
import com.sportbooking.dto.admin.AdminViolationReportDTO;
import com.sportbooking.model.BaiDangCongDong;
import com.sportbooking.model.BaoCaoViPham;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.repository.BaiDangCongDongRepository;
import com.sportbooking.repository.BaoCaoViPhamRepository;
import com.sportbooking.repository.TaiKhoanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminCommunityServiceImpl implements AdminCommunityService {

    private final BaoCaoViPhamRepository baoCaoViPhamRepository;
    private final BaiDangCongDongRepository baiDangCongDongRepository;
    private final TaiKhoanRepository taiKhoanRepository;

    @Override
    public List<AdminViolationReportDTO> getPendingReports(String lyDo) {
        List<BaoCaoViPham> reports;

        // Nếu không chọn lý do hoặc chọn "Tất cả lý do" thì lấy hết báo cáo chờ xử lý
        if (lyDo == null || lyDo.trim().isEmpty() || lyDo.equalsIgnoreCase("ALL")) {
            reports = baoCaoViPhamRepository.findByTrangThai("Chờ xử lý");
        } else {
            reports = baoCaoViPhamRepository.findByTrangThaiAndLyDoViPhamContainingIgnoreCase("Chờ xử lý", lyDo.trim());
        }

        List<AdminViolationReportDTO> result = new ArrayList<>();
        for (BaoCaoViPham bc : reports) {
            BaiDangCongDong baiDang = bc.getBaiDang();
            TaiKhoan nguoiBaoCao = bc.getTaiKhoanBaoCao();
            TaiKhoan nguoiDang = (baiDang != null) ? baiDang.getTaiKhoanDang() : null;

            AdminViolationReportDTO dto = AdminViolationReportDTO.builder()
                    .maBaoCao(bc.getMaBaoCao())
                    .lyDoViPham(bc.getLyDoViPham())
                    .moTaChiTiet(bc.getMoTaChiTiet())
                    .bangChungHinhAnh(bc.getBangChungHinhAnh())
                    .huongXuLy(bc.getHuongXuLy())
                    .trangThai(bc.getTrangThai())
                    .maBaiDang(baiDang != null ? baiDang.getMaBaiDang() : null)
                    .tieuDeBaiDang(baiDang != null ? baiDang.getTieuDe() : null)
                    .noiDungBaiDang(baiDang != null ? baiDang.getNoiDung() : null)
                    .monTheThao(baiDang != null ? baiDang.getMonTheThao() : null)
                    .trangThaiBaiDang(baiDang != null ? baiDang.getTrangThai() : null)
                    .ngayDangBai(baiDang != null ? baiDang.getNgayDang() : null)
                    .maTaiKhoanBaoCao(nguoiBaoCao != null ? nguoiBaoCao.getMaTaiKhoan() : null)
                    .tenDangNhapBaoCao(nguoiBaoCao != null ? nguoiBaoCao.getTenDangNhap() : null)
                    .maTaiKhoanBiToCao(nguoiDang != null ? nguoiDang.getMaTaiKhoan() : null)
                    .tenDangNhapBiToCao(nguoiDang != null ? nguoiDang.getTenDangNhap() : null)
                    .build();
            result.add(dto);
        }
        return result;
    }

    @Override
    @Transactional
    public void handleViolationReport(String maBaoCao, AdminHandleReportRequestDTO request) {
        BaoCaoViPham baoCao = baoCaoViPhamRepository.findById(maBaoCao)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy báo cáo vi phạm: " + maBaoCao));

        // Gắn tài khoản Admin xử lý (nếu FE gửi lên mã admin)
        if (request.getMaAdminXuLy() != null && !request.getMaAdminXuLy().isBlank()) {
            TaiKhoan admin = taiKhoanRepository.findById(request.getMaAdminXuLy()).orElse(null);
            baoCao.setAdminXuLy(admin);
        }

        String hanhDong = request.getHanhDong();
        BaiDangCongDong baiDang = baoCao.getBaiDang();

        if ("BAN_7_DAYS".equalsIgnoreCase(hanhDong)) {
            baoCao.setHuongXuLy("Cấm đăng bài 7 ngày");
            baoCao.setTrangThai("Đã xử lý");
            if (baiDang != null) {
                baiDang.setTrangThai("Bị khóa");
                baiDangCongDongRepository.save(baiDang);
            }
        } else if ("DELETE_AND_WARN".equalsIgnoreCase(hanhDong)) {
            baoCao.setHuongXuLy("Xóa bài & Cảnh cáo");
            baoCao.setTrangThai("Đã xử lý");
            if (baiDang != null) {
                baiDang.setTrangThai("Bị khóa");
                baiDangCongDongRepository.save(baiDang);
            }
        } else if ("IGNORE".equalsIgnoreCase(hanhDong)) {
            baoCao.setHuongXuLy("Bỏ qua báo cáo (Giữ bài)");
            baoCao.setTrangThai("Bỏ qua");
        } else {
            throw new RuntimeException("Hành động xử lý không hợp lệ: " + hanhDong);
        }

        baoCaoViPhamRepository.save(baoCao);
    }

    @Override
    public List<AdminCommunityPostDTO> getAllPosts(String trangThai, String keyword) {
        List<BaiDangCongDong> posts;
        if (trangThai == null || trangThai.trim().isEmpty() || trangThai.equalsIgnoreCase("ALL")) {
            posts = baiDangCongDongRepository.findAllByOrderByNgayDangDesc();
        } else {
            posts = baiDangCongDongRepository.findByTrangThaiOrderByNgayDangDesc(trangThai.trim());
        }

        String kw = (keyword != null) ? keyword.trim().toLowerCase() : "";
        List<AdminCommunityPostDTO> result = new ArrayList<>();

        for (BaiDangCongDong p : posts) {
            // Lọc theo từ khóa nếu có (tìm theo tiêu đề hoặc môn thể thao)
            if (!kw.isEmpty()) {
                boolean matchTitle = p.getTieuDe() != null && p.getTieuDe().toLowerCase().contains(kw);
                boolean matchSport = p.getMonTheThao() != null && p.getMonTheThao().toLowerCase().contains(kw);
                if (!matchTitle && !matchSport) {
                    continue;
                }
            }

            TaiKhoan nguoiDang = p.getTaiKhoanDang();
            result.add(AdminCommunityPostDTO.builder()
                    .maBaiDang(p.getMaBaiDang())
                    .tieuDe(p.getTieuDe())
                    .loaiBaiDang(p.getLoaiBaiDang())
                    .monTheThao(p.getMonTheThao())
                    .trinhDoMongMuon(p.getTrinhDoMongMuon())
                    .soLuongCanTuyen(p.getSoLuongCanTuyen())
                    .mucChiaSeChiPhi(p.getMucChiaSeChiPhi())
                    .noiDung(p.getNoiDung())
                    .hinhAnh(p.getHinhAnh())
                    .ngayDang(p.getNgayDang())
                    .trangThai(p.getTrangThai())
                    .maTaiKhoanDang(nguoiDang != null ? nguoiDang.getMaTaiKhoan() : null)
                    .tenDangNhapDang(nguoiDang != null ? nguoiDang.getTenDangNhap() : null)
                    .build());
        }
        return result;
    }

    @Override
    @Transactional
    public void updatePostStatus(String maBaiDang, String trangThaiMoi) {
        BaiDangCongDong baiDang = baiDangCongDongRepository.findById(maBaiDang)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài đăng: " + maBaiDang));

        baiDang.setTrangThai(trangThaiMoi);
        baiDangCongDongRepository.save(baiDang);
    }

    @Override
    public long countPendingReports() {
        return baoCaoViPhamRepository.countByTrangThai("Chờ xử lý");
    }

    @Override
    public long countTotalPosts() {
        return baiDangCongDongRepository.count();
    }
}