package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.ChangePasswordDTO;
import com.sportbooking.dto.CustomerDTOs.ProfileDTO;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.model.TheThanhVien;
import com.sportbooking.repository.CustomerRepositories.ProfileRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProfileServiceImpl implements ProfileService {

    @Autowired
    private ProfileRepository profileRepository;

    /**
     * Lấy đầy đủ thông tin hồ sơ khách hàng:
     * - Thông tin cá nhân (KhachHang)
     * - Thông tin tài khoản & ngày tham gia (TaiKhoan)
     * - Thẻ hội viên ưu đãi cao nhất đang hoạt động (TheThanhVien + GoiTheThanhVien)
     * - Thống kê số đơn đặt sân, số trận đã tham gia và tổng chi tiêu (DonDatSan, YeuCauGhepTran)
     */
    @Override
    @Transactional(readOnly = true)
    public ProfileDTO getProfileCustomerById(String maKH) {
        KhachHang kh = profileRepository.findByIdWithAccount(maKH)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách hàng với mã: " + maKH));

        return toFullDTO(kh);
    }

    /**
     * Cập nhật thông tin hồ sơ khách hàng:
     * - Kiểm tra trùng số điện thoại và email với khách hàng khác (tránh lỗi UNIQUE constraint của SQL Server)
     * - Lưu các thông tin cơ bản và trả về DTO đầy đủ sau khi cập nhật
     */
    @Override
    @Transactional
    public ProfileDTO updateProfile(ProfileDTO dto) {
        KhachHang kh = profileRepository.findByIdWithAccount(dto.getMaKhachHang())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách hàng!"));

        // Kiểm tra trùng SĐT với khách hàng khác
        if (profileRepository.existsBySoDienThoaiAndMaKhachHangNot(dto.getPhoneNumber(), dto.getMaKhachHang())) {
            throw new IllegalArgumentException("Số điện thoại này đã được tài khoản khác sử dụng!");
        }

        // Kiểm tra trùng Email với khách hàng khác
        if (profileRepository.existsByEmailAndMaKhachHangNot(dto.getEmail(), dto.getMaKhachHang())) {
            throw new IllegalArgumentException("Email này đã được tài khoản khác sử dụng!");
        }

        // Cập nhật các trường cho phép chỉnh sửa trong bảng KhachHang
        kh.setHoTen(dto.getName().trim());
        kh.setSoDienThoai(dto.getPhoneNumber().trim());
        kh.setEmail(dto.getEmail().trim());
        kh.setBietDanh(dto.getNickName() != null ? dto.getNickName().trim() : null);
        kh.setMonTheThaoYeuThich(dto.getFavouriteSport() != null ? dto.getFavouriteSport().trim() : null);
        kh.setTrinhDoKyThuat(dto.getLevel() != null ? dto.getLevel().trim() : null);

        profileRepository.save(kh);
        return toFullDTO(kh);
    }

    /**
     * Đổi mật khẩu đăng nhập của khách hàng trong bảng TaiKhoan
     */
    @Override
    @Transactional
    public void changePassword(ChangePasswordDTO dto) {
        KhachHang kh = profileRepository.findByIdWithAccount(dto.getMaKhachHang())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách hàng!"));

        TaiKhoan taiKhoan = kh.getTaiKhoan();
        if (taiKhoan == null) {
            throw new IllegalArgumentException("Khách hàng chưa liên kết tài khoản đăng nhập!");
        }

        // Kiểm tra mật khẩu hiện tại có khớp với mật khẩu trong DB không
        if (!taiKhoan.getMatKhau().equals(dto.getCurrentPassword())) {
            throw new IllegalArgumentException("Mật khẩu hiện tại không chính xác!");
        }

        // Không cho phép mật khẩu mới trùng mật khẩu cũ
        if (dto.getNewPassword().equals(dto.getCurrentPassword())) {
            throw new IllegalArgumentException("Mật khẩu mới phải khác mật khẩu hiện tại!");
        }

        // Cập nhật mật khẩu mới (JPA tự động flush xuống bảng TaiKhoan nhờ @Transactional)
        taiKhoan.setMatKhau(dto.getNewPassword());
    }

    /**
     * Cập nhật ảnh đại diện (AnhDaiDien) của khách hàng
     */
    @Override
    @Transactional
    public String updateAvatar(String maKH, String avatarUrl) {
        if (avatarUrl == null || avatarUrl.trim().isEmpty()) {
            throw new IllegalArgumentException("Đường dẫn ảnh đại diện không được để trống!");
        }
        if (avatarUrl.trim().length() > 255) {
            throw new IllegalArgumentException("Đường dẫn ảnh đại diện tối đa 255 ký tự!");
        }

        KhachHang kh = profileRepository.findById(maKH)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách hàng!"));

        kh.setAnhDaiDien(avatarUrl.trim());
        profileRepository.save(kh);
        return kh.getAnhDaiDien();
    }

    /**
     * Chuyển đổi Entity KhachHang + các bảng liên quan sang ProfileDTO
     */
    private ProfileDTO toFullDTO(KhachHang kh) {
        String maKH = kh.getMaKhachHang();
        TaiKhoan tk = kh.getTaiKhoan();

        // Lấy thẻ thành viên đang hoạt động có ưu đãi cao nhất (nếu có)
        List<TheThanhVien> activeCards = profileRepository.findActiveMemberships(maKH);
        TheThanhVien primaryCard = activeCards.isEmpty() ? null : activeCards.get(0);

        // Thống kê hoạt động đặt sân & ghép trận
        Long totalBookings = profileRepository.countValidBookings(maKH);
        Long completedBookings = profileRepository.countCompletedBookings(maKH);
        Long acceptedMatches = profileRepository.countAcceptedMatchRequests(maKH);
        BigDecimal totalSpent = profileRepository.sumTotalSpent(maKH);

        return ProfileDTO.builder()
                .maKhachHang(maKH)
                .name(kh.getHoTen())
                .phoneNumber(kh.getSoDienThoai())
                .email(kh.getEmail())
                .nickName(kh.getBietDanh())
                .favouriteSport(kh.getMonTheThaoYeuThich())
                .level(kh.getTrinhDoKyThuat())
                .reputationScore(kh.getDiemUyTin())
                .avatar(kh.getAnhDaiDien())
                // Thông tin TaiKhoan
                .username(tk != null ? tk.getTenDangNhap() : null)
                .accountStatus(tk != null ? tk.getTrangThai() : null)
                .joinedDate(tk != null ? tk.getNgayThamGia() : null)
                // Thông tin TheThanhVien + GoiTheThanhVien
                .membershipName(primaryCard != null ? primaryCard.getGoiThe().getTenGoi() : "Thành viên tiêu chuẩn")
                .membershipTier(primaryCard != null ? primaryCard.getGoiThe().getHangThe() : "Standard")
                .loyaltyPoints(primaryCard != null ? primaryCard.getDiemTichLuy() : 0)
                .discountPercent(primaryCard != null ? primaryCard.getGoiThe().getPhanTramGiam() : 0)
                // Thống kê từ DonDatSan & YeuCauGhepTran
                .totalBookings(totalBookings != null ? totalBookings : 0L)
                .completedMatches((completedBookings != null ? completedBookings : 0L)
                        + (acceptedMatches != null ? acceptedMatches : 0L))
                .totalSpent(totalSpent != null ? totalSpent : BigDecimal.ZERO)
                .build();
    }
}
