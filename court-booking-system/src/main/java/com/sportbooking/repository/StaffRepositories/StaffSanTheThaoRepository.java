package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.SanTheThao;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

/**
 * Truy vấn bảng SanTheThao cho phân hệ Nhân viên.
 */
@Repository
public interface StaffSanTheThaoRepository extends JpaRepository<SanTheThao, String> {

    /**
     * Lấy toàn bộ sân của một cơ sở, kèm loại sân.
     *
     * @param maCoSo mã cơ sở sân
     * @return danh sách sân, sắp theo mã sân
     */
    @Query("""
        SELECT s
        FROM SanTheThao s
        JOIN FETCH s.loaiSan
        WHERE s.coSoSan.maCoSo = :maCoSo
        ORDER BY s.maSan
    """)
    List<SanTheThao> timTheoCoSo(@Param("maCoSo") String maCoSo);

    /**
     * Lấy một sân và khóa dòng dữ liệu đến hết giao dịch (SELECT ... WITH UPDLOCK).
     * Dùng khi tạo đơn hoặc đổi trạng thái sân để hai nhân viên thao tác cùng lúc
     * không đặt trùng một khung giờ.
     *
     * @param maSan mã sân
     * @return sân nếu có
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM SanTheThao s WHERE s.maSan = :maSan")
    Optional<SanTheThao> khoaTheoMa(@Param("maSan") String maSan);
}
