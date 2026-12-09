package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.NhanVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Truy vấn bảng NhanVien cho phân hệ Nhân viên.
 */
@Repository
public interface StaffNhanVienRepository extends JpaRepository<NhanVien, String> {

    /**
     * Tìm nhân viên theo mã tài khoản đăng nhập, lấy kèm tài khoản và cơ sở sân
     * (kèm địa chỉ phường/xã, tỉnh/thành) trong một câu truy vấn.
     *
     * @param maTaiKhoan mã tài khoản (TaiKhoan.MaTaiKhoan), ví dụ "STF-8824"
     * @return nhân viên nếu có
     */
    @Query("""
        SELECT nv
        FROM NhanVien nv
        JOIN FETCH nv.taiKhoan
        JOIN FETCH nv.coSoSan cs
        LEFT JOIN FETCH cs.phuongXa px
        LEFT JOIN FETCH px.tinhThanh
        WHERE nv.taiKhoan.maTaiKhoan = :maTaiKhoan
    """)
    Optional<NhanVien> timTheoMaTaiKhoan(@Param("maTaiKhoan") String maTaiKhoan);
}
