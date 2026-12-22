package com.sportbooking.repository;

import com.sportbooking.model.CoSoSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CoSoSanRepository extends JpaRepository<CoSoSan, String> {
    List<CoSoSan> findByChuSan_MaChuSan(String maChuSan);

    long countByTrangThaiDuyet(String trangThaiDuyet);

    // Lấy top cơ sở chờ duyệt kèm số lượng sân con và địa chỉ chuẩn hóa
    @Query(value = """
        SELECT TOP 5 cs.MaCoSo, cs.TenCoSo,
               px.TenPhuongXa + N', ' + tt.TenTinhThanh AS DiaChi,
               COUNT(s.MaSan) AS SoSan
        FROM CoSoSan cs
        JOIN PhuongXa px ON cs.MaPhuongXa = px.MaPhuongXa
        JOIN TinhThanh tt ON px.MaTinhThanh = tt.MaTinhThanh
        LEFT JOIN SanTheThao s ON cs.MaCoSo = s.MaCoSo
        WHERE cs.TrangThaiDuyet = N'Chờ duyệt'
        GROUP BY cs.MaCoSo, cs.TenCoSo, px.TenPhuongXa, tt.TenTinhThanh
        ORDER BY cs.MaCoSo DESC
    """, nativeQuery = true)
    List<Object[]> findTop5PendingFacilities();
}
