package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.KhuyenMai;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * Truy vấn bảng KhuyenMai khi nhân viên nhập mã giảm giá cho khách.
 */
@Repository
public interface StaffKhuyenMaiRepository extends JpaRepository<KhuyenMai, String> {

    /**
     * Tìm khuyến mãi theo mã code khách nhập (ví dụ "WELCOME50K").
     *
     * @param maCode mã code
     * @return khuyến mãi nếu có
     */
    @Query("SELECT km FROM KhuyenMai km LEFT JOIN FETCH km.coSoSan WHERE km.maCode = :maCode")
    Optional<KhuyenMai> timTheoMaCode(@Param("maCode") String maCode);
}
