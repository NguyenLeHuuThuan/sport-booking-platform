package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CommunityCommentDTO;
import com.sportbooking.dto.CustomerDTOs.CommunityPostDTO;
import com.sportbooking.model.BaiDangCongDong;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.model.YeuCauGhepTran;
import com.sportbooking.repository.BaiDangCongDongRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.format.DateTimeFormatter;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CommunityServiceImpl implements CommunityService {

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm");

    private final BaiDangCongDongRepository baiDangCongDongRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CommunityPostDTO> getCommunityPosts() {
        return baiDangCongDongRepository.findAllByOrderByNgayDangDesc().stream()
                .filter(post -> !"Bị khóa".equalsIgnoreCase(post.getTrangThai()))
                .map(this::toPostDTO)
                .toList();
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
