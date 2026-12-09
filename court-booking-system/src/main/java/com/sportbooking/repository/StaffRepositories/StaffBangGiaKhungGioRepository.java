package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.BangGiaKhungGio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;

/**
 * Truy vấn bảng BangGiaKhungGio (giá theo khung giờ của từng sân).
 */
@Repository
public interface StaffBangGiaKhungGioRepository extends JpaRepository<BangGiaKhungGio, String> {

    /**
     * Lấy bảng giá của một sân.
     *
     * @param maSan mã sân
     * @return các khung giá, sắp theo giờ bắt đầu
     */
    List<BangGiaKhungGio> findBySanTheThao_MaSanOrderByGioBatDau(String maSan);

    /**
     * Lấy bảng giá của nhiều sân trong một câu truy vấn (tránh truy vấn lặp từng sân).
     * Không gọi với danh sách rỗng.
     *
     * @param dsMaSan danh sách mã sân
     * @return các khung giá, sắp theo giờ bắt đầu
     */
    @Query("""
        SELECT bg
        FROM BangGiaKhungGio bg
        WHERE bg.sanTheThao.maSan IN :dsMaSan
        ORDER BY bg.gioBatDau
    """)
    List<BangGiaKhungGio> timTheoDanhSachSan(@Param("dsMaSan") Collection<String> dsMaSan);
}
