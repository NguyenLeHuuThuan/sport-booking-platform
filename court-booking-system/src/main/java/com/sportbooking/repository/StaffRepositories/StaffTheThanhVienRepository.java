package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.TheThanhVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

/**
 * Truy vấn bảng TheThanhVien để áp dụng giảm giá hội viên khi tạo đơn.
 */
@Repository
public interface StaffTheThanhVienRepository extends JpaRepository<TheThanhVien, String> {

    /**
     * Tìm các thẻ còn hiệu lực của khách tại một cơ sở vào ngày đặt, thẻ giảm nhiều nhất đứng đầu.
     *
     * @param maKhachHang mã khách hàng
     * @param maCoSo      mã cơ sở phát hành gói thẻ
     * @param trangThai   trạng thái thẻ hợp lệ ("Đang hoạt động")
     * @param ngay        ngày đặt sân
     * @return các thẻ hợp lệ
     */
    @Query("""
        SELECT tv
        FROM TheThanhVien tv
        JOIN FETCH tv.goiThe gt
        WHERE tv.khachHang.maKhachHang = :maKhachHang
          AND gt.coSoSan.maCoSo = :maCoSo
          AND tv.trangThai = :trangThai
          AND :ngay BETWEEN tv.ngayKichHoat AND tv.ngayHetHan
        ORDER BY gt.phanTramGiam DESC
    """)
    List<TheThanhVien> timTheHopLe(@Param("maKhachHang") String maKhachHang,
                                   @Param("maCoSo") String maCoSo,
                                   @Param("trangThai") String trangThai,
                                   @Param("ngay") LocalDate ngay);
}
