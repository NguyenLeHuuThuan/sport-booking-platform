package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.ChangePasswordDTO;
import com.sportbooking.dto.CustomerDTOs.ProfileDTO;

public interface ProfileService {

    // Lấy toàn bộ thông tin hồ sơ khách hàng theo mã khách hàng
    ProfileDTO getProfileCustomerById(String maKH);

    // Cập nhật thông tin cá nhân & thể thao của khách hàng
    ProfileDTO updateProfile(ProfileDTO dto);

    // Đổi mật khẩu đăng nhập trong bảng TaiKhoan
    void changePassword(ChangePasswordDTO dto);

    // Cập nhật đường dẫn ảnh đại diện trong bảng KhachHang
    String updateAvatar(String maKH, String avatarUrl);
}
