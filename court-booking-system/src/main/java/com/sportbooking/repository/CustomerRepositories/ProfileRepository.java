package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.model.KhachHang;
import com.sportbooking.model.TheThanhVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProfileRepository extends JpaRepository<KhachHang, String> {

    // Lấy khách hàng kèm thông tin tài khoản để tránh lỗi LazyInitializationException
    @Query("""
        SELECT kh FROM KhachHang kh
        LEFT JOIN FETCH kh.taiKhoan
        WHERE kh.maKhachHang = :maKH
    """)
    Optional<KhachHang> findByIdWithAccount(@Param("maKH") String maKH);

    // Kiểm tra trùng số điện thoại với khách hàng khác trước khi cập nhật
    boolean existsBySoDienThoaiAndMaKhachHangNot(String soDienThoai, String maKhachHang);

    // Kiểm tra trùng email với khách hàng khác trước khi cập nhật
    boolean existsByEmailAndMaKhachHangNot(String email, String maKhachHang);

    // Lấy danh sách thẻ thành viên đang hoạt động kèm gói thẻ của khách hàng
    @Query("""
        SELECT tv FROM TheThanhVien tv
        JOIN FETCH tv.goiThe gt
        WHERE tv.khachHang.maKhachHang = :maKH
          AND tv.trangThai = 'Đang hoạt động'
        ORDER BY gt.phanTramGiam DESC
    """)
    List<TheThanhVien> findActiveMemberships(@Param("maKH") String maKH);

    // Đếm số đơn đặt sân hợp lệ (không tính đơn Đã hủy) của khách hàng
    @Query("""
        SELECT COUNT(d) FROM DonDatSan d
        WHERE d.khachHang.maKhachHang = :maKH
          AND d.trangThaiDon <> 'Đã hủy'
    """)
    Long countValidBookings(@Param("maKH") String maKH);

    // Đếm số đơn đã hoàn thành của khách hàng
    @Query("""
        SELECT COUNT(d) FROM DonDatSan d
        WHERE d.khachHang.maKhachHang = :maKH
          AND d.trangThaiDon = 'Đã hoàn thành'
    """)
    Long countCompletedBookings(@Param("maKH") String maKH);

    // Đếm số kèo ghép trận cộng đồng đã được chấp nhận của khách hàng
    @Query("""
        SELECT COUNT(yc) FROM YeuCauGhepTran yc
        WHERE yc.khachHang.maKhachHang = :maKH
          AND yc.trangThai = 'Đã chấp nhận'
    """)
    Long countAcceptedMatchRequests(@Param("maKH") String maKH);

    // Tính tổng chi tiêu tích lũy từ các đơn đã thanh toán / đang sử dụng / đã hoàn thành
    @Query("""
        SELECT COALESCE(SUM(d.tongThanhToan), 0) FROM DonDatSan d
        WHERE d.khachHang.maKhachHang = :maKH
          AND d.trangThaiDon IN ('Đã thanh toán', 'Đang sử dụng', 'Đã hoàn thành')
    """)
    BigDecimal sumTotalSpent(@Param("maKH") String maKH);
}
