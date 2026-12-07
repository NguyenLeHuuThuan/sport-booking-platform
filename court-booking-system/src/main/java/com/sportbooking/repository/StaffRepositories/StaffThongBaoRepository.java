package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.ThongBao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Truy vấn bảng ThongBao của tài khoản nhân viên.
 */
@Repository
public interface StaffThongBaoRepository extends JpaRepository<ThongBao, String> {

    /**
     * Lấy thông báo của một tài khoản, mới nhất trước.
     *
     * @param maTaiKhoan mã tài khoản
     * @return danh sách thông báo
     */
    List<ThongBao> findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(String maTaiKhoan);

    /**
     * Lấy một thông báo, chỉ khi nó thuộc về tài khoản cho trước.
     *
     * @param maThongBao mã thông báo
     * @param maTaiKhoan mã tài khoản sở hữu
     * @return thông báo nếu có
     */
    Optional<ThongBao> findByMaThongBaoAndTaiKhoan_MaTaiKhoan(String maThongBao, String maTaiKhoan);

    /**
     * Đánh dấu đã đọc toàn bộ thông báo chưa đọc của một tài khoản.
     *
     * @param maTaiKhoan mã tài khoản
     * @return số thông báo được cập nhật
     */
    @Modifying
    @Query("UPDATE ThongBao tb SET tb.daDoc = true WHERE tb.taiKhoan.maTaiKhoan = :maTaiKhoan AND tb.daDoc = false")
    int danhDauDaDocTatCa(@Param("maTaiKhoan") String maTaiKhoan);
}
