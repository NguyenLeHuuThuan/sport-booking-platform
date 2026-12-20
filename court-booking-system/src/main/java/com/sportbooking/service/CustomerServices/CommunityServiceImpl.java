package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CommunityCommentDTO;
import com.sportbooking.dto.CustomerDTOs.CommunityCommentRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostCreateRequest;
import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;
import com.sportbooking.model.BaiDangCongDong;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.model.YeuCauGhepTran;
import com.sportbooking.repository.BaiDangCongDongRepository;
import com.sportbooking.repository.KhachHangRepository;
import com.sportbooking.repository.TaiKhoanRepository;
import com.sportbooking.repository.YeuCauGhepTranRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CommunityServiceImpl implements CommunityService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final BaiDangCongDongRepository baiDangCongDongRepository;
    private final KhachHangRepository khachHangRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final YeuCauGhepTranRepository yeuCauGhepTranRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CommunityPostDTO> getCommunityPosts() {
        return baiDangCongDongRepository.findAllByOrderByNgayDangDesc().stream()
                .filter(post -> !"Bị khóa".equalsIgnoreCase(post.getTrangThai()))
                .map(this::toPostDTO)
                .toList();
    }

    @Override
    @Transactional
    public CommunityPostDTO createPost(CommunityPostCreateRequest request) {
        String maTaiKhoan = request != null && request.getMaTaiKhoan() != null ? request.getMaTaiKhoan().trim() : "";
        String tieuDe = request != null && request.getTieuDe() != null ? request.getTieuDe().trim() : "";
        String monTheThao = request != null && request.getMonTheThao() != null ? request.getMonTheThao().trim() : "";
        String noiDung = request != null && request.getNoiDung() != null ? request.getNoiDung().trim() : "";

        if (maTaiKhoan.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng đăng nhập để đăng tin tìm kèo.");
        }
        if (tieuDe.isEmpty() || monTheThao.isEmpty() || noiDung.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ tiêu đề, môn thể thao và nội dung.");
        }

        TaiKhoan taiKhoan = taiKhoanRepository.findById(maTaiKhoan)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản người đăng."));

        String loaiBaiDang = request.getLoaiBaiDang() != null && !request.getLoaiBaiDang().isBlank()
                ? request.getLoaiBaiDang().trim()
                : "Tìm đối giao lưu";
        int soLuong = request.getSoLuongCanTuyen() != null && request.getSoLuongCanTuyen() > 0
                ? request.getSoLuongCanTuyen()
                : 2;

        String maBaiDang = "BD-" + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        BaiDangCongDong post = BaiDangCongDong.builder()
                .maBaiDang(maBaiDang)
                .taiKhoanDang(taiKhoan)
                .loaiBaiDang(loaiBaiDang)
                .tieuDe(tieuDe)
                .monTheThao(monTheThao)
                .trinhDoMongMuon(request.getTrinhDoMongMuon() != null ? request.getTrinhDoMongMuon().trim() : "Mọi trình độ")
                .soLuongCanTuyen(soLuong)
                .mucChiaSeChiPhi(request.getMucChiaSeChiPhi() != null ? request.getMucChiaSeChiPhi().trim() : "Chia đều")
                .noiDung(noiDung)
                .ngayDang(LocalDateTime.now())
                .trangThai("Đang tìm đối")
                .build();

        BaiDangCongDong saved = baiDangCongDongRepository.save(post);
        return toPostDTO(saved);
    }

    @Override
    @Transactional
    public CommunityCommentDTO addComment(CommunityCommentRequest request) {
        String maBaiDang = request != null && request.getMaBaiDang() != null ? request.getMaBaiDang().trim() : "";
        String maKhachHang = request != null && request.getMaKhachHang() != null ? request.getMaKhachHang().trim() : "";
        String noiDung = request != null && request.getNoiDung() != null ? request.getNoiDung().trim() : "";

        if (maBaiDang.isEmpty() || maKhachHang.isEmpty() || noiDung.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập đầy đủ nội dung bình luận.");
        }
        if (noiDung.length() > 255) {
            throw new IllegalArgumentException("Nội dung bình luận tối đa 255 ký tự.");
        }

        BaiDangCongDong baiDang = baiDangCongDongRepository.findById(maBaiDang)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bài đăng cộng đồng."));

        if ("Bị khóa".equalsIgnoreCase(baiDang.getTrangThai()) || "Đã hủy".equalsIgnoreCase(baiDang.getTrangThai())) {
            throw new IllegalArgumentException("Bài đăng này hiện không cho phép bình luận.");
        }

        KhachHang khachHang = khachHangRepository.findById(maKhachHang)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thông tin khách hàng."));

        // Sinh mã YC- tối đa 15 ký tự (khớp VARCHAR(20) của bảng YeuCauGhepTran)
        String maYeuCau = "YC-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();

        YeuCauGhepTran comment = YeuCauGhepTran.builder()
                .maYeuCau(maYeuCau)
                .baiDang(baiDang)
                .khachHang(khachHang)
                .loiNhan(noiDung)
                .thoiGianGui(LocalDateTime.now())
                .trangThai("Chờ duyệt")
                .build();

        YeuCauGhepTran saved = yeuCauGhepTranRepository.save(comment);
        return toCommentDTO(saved);
    }

    @Override
    @Transactional
    public void deleteComment(String maYeuCau, String maKhachHang) {
        String commentId = maYeuCau != null ? maYeuCau.trim() : "";
        String customerId = maKhachHang != null ? maKhachHang.trim() : "";

        if (commentId.isEmpty() || customerId.isEmpty()) {
            throw new IllegalArgumentException("Thiếu mã bình luận hoặc mã khách hàng.");
        }

        YeuCauGhepTran yc = yeuCauGhepTranRepository.findById(commentId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy bình luận cần xóa."));

        // Chỉ cho phép chính khách hàng đã gửi bình luận này xóa
        if (yc.getKhachHang() == null || !customerId.equals(yc.getKhachHang().getMaKhachHang())) {
            throw new IllegalArgumentException("Bạn chỉ có thể xóa bình luận của chính mình.");
        }

        yeuCauGhepTranRepository.delete(yc);
    }

    private CommunityPostDTO toPostDTO(BaiDangCongDong post) {
        TaiKhoan account = post.getTaiKhoanDang();
        String authorName = resolveAuthorName(account);
        String authorAvatar = account != null && account.getKhachHang() != null
                ? account.getKhachHang().getAnhDaiDien()
                : null;

        DonDatSan booking = post.getDonDatSan();
        SanTheThao court = booking != null ? booking.getSanTheThao() : null;
        CoSoSan facility = court != null ? court.getCoSoSan() : null;

        String matchSchedule = buildMatchSchedule(booking, court);
        String stadiumName = facility != null ? facility.getTenCoSo() : null;
        String stadiumAddress = facility != null ? facility.getDiaChiChiTiet() : null;
        String stadiumImage = post.getHinhAnh() != null ? post.getHinhAnh()
                : (court != null ? court.getHinhAnh() : null);

        List<CommunityCommentDTO> comments = (post.getDanhSachYeuCau() == null ? List.<YeuCauGhepTran>of() : post.getDanhSachYeuCau())
                .stream()
                .filter(yc -> yc.getLoiNhan() != null && !yc.getLoiNhan().trim().isEmpty())
                .sorted(Comparator.comparing(YeuCauGhepTran::getThoiGianGui, Comparator.nullsLast(Comparator.reverseOrder())))
                .map(this::toCommentDTO)
                .toList();

        return CommunityPostDTO.builder()
                .id(post.getMaBaiDang())
                .authorName(authorName)
                .authorAvatar(authorAvatar)
                .sportTag(post.getMonTheThao())
                .postType(post.getLoaiBaiDang())
                .title(post.getTieuDe())
                .postedAt(post.getNgayDang())
                .matchSchedule(matchSchedule)
                .statusLabel(post.getTrangThai())
                .desiredLevel(post.getTrinhDoMongMuon())
                .playersNeeded(post.getSoLuongCanTuyen())
                .costShare(post.getMucChiaSeChiPhi())
                .content(post.getNoiDung())
                .stadiumName(stadiumName)
                .stadiumAddress(stadiumAddress)
                .stadiumImage(stadiumImage)
                .comments(comments)
                .build();
    }

    private CommunityCommentDTO toCommentDTO(YeuCauGhepTran yc) {
        KhachHang kh = yc.getKhachHang();
        String author = "Thành viên SportHub";
        if (kh != null) {
            author = kh.getBietDanh() != null && !kh.getBietDanh().isBlank()
                    ? kh.getHoTen() + " (" + kh.getBietDanh() + ")"
                    : kh.getHoTen();
        }

        String badge = kh != null && kh.getTrinhDoKyThuat() != null && !kh.getTrinhDoKyThuat().isBlank()
                ? kh.getTrinhDoKyThuat()
                : "Thành viên SportHub";

        return CommunityCommentDTO.builder()
                .id(yc.getMaYeuCau())
                .maKhachHang(kh != null ? kh.getMaKhachHang() : null)
                .author(author)
                .badge(badge)
                .avatar(kh != null ? kh.getAnhDaiDien() : null)
                .content(yc.getLoiNhan())
                .time(yc.getThoiGianGui())
                .status(yc.getTrangThai())
                .build();
    }

    private String resolveAuthorName(TaiKhoan account) {
        if (account == null) return "Người dùng SportHub";
        if (account.getKhachHang() != null) {
            KhachHang kh = account.getKhachHang();
            return kh.getBietDanh() != null && !kh.getBietDanh().isBlank()
                    ? kh.getHoTen() + " (" + kh.getBietDanh() + ")"
                    : kh.getHoTen();
        }
        if (account.getChuSan() != null) return account.getChuSan().getHoTen();
        if (account.getNhanVien() != null) return account.getNhanVien().getHoTen();
        return account.getTenDangNhap();
    }

    private String buildMatchSchedule(DonDatSan booking, SanTheThao court) {
        if (booking == null) return "Thỏa thuận thời gian & sân";
        String timeRange = booking.getGioBatDau().format(TIME_FORMATTER) + " - " + booking.getGioKetThuc().format(TIME_FORMATTER);
        String dateStr = booking.getNgayDat().format(DATE_FORMATTER);
        String courtName = court != null ? " • " + court.getTenSan() : "";
        return timeRange + " ngày " + dateStr + courtName;
    }
}
