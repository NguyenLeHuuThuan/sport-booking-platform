package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.KhachHang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Truy vấn bảng KhachHang khi nhân viên tạo đơn tại quầy.
 */
@Repository
public interface StaffKhachHangRepository extends JpaRepository<KhachHang, String> {

    /**
     * Tìm khách hàng theo số điện thoại (cột SoDienThoai là duy nhất).
     *
     * @param soDienThoai số điện thoại đã chuẩn hóa, ví dụ "0988123456"
     * @return khách hàng nếu có
     */
    Optional<KhachHang> findBySoDienThoai(String soDienThoai);
}
