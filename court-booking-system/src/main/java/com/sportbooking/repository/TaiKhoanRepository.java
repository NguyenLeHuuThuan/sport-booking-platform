package com.sportbooking.repository;

import com.sportbooking.model.TaiKhoan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface TaiKhoanRepository extends JpaRepository<TaiKhoan, String> {
    Optional<TaiKhoan> findByTenDangNhapIgnoreCase(String tenDangNhap);
    boolean existsByTenDangNhapIgnoreCase(String tenDangNhap);
    Optional<TaiKhoan> findFirstByVaiTro_MaVaiTroOrderByMaTaiKhoanAsc(String maVaiTro);

    // Đếm số tài khoản theo vai trò
    @Query("SELECT COUNT(t) FROM TaiKhoan t WHERE t.vaiTro.maVaiTro = :maVaiTro")
    long countByMaVaiTro(@Param("maVaiTro") String maVaiTro);

    // Đếm số tài khoản đăng ký trong khoảng thời gian
    @Query("SELECT COUNT(t) FROM TaiKhoan t WHERE t.ngayThamGia >= :start AND t.ngayThamGia < :end")
    long countByNgayThamGiaBetween(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end);

    // Thống kê tài khoản đăng ký mới theo tháng trong 1 năm
    @Query(value = """
        SELECT MONTH(NgayThamGia) AS thang, COUNT(*) AS soLuong
        FROM TaiKhoan
        WHERE YEAR(NgayThamGia) = :year
        GROUP BY MONTH(NgayThamGia)
        ORDER BY MONTH(NgayThamGia)
    """, nativeQuery = true)
    List<Object[]> countNewAccountsByMonth(@Param("year") int year);
}
