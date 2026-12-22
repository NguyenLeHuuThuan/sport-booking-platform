package com.sportbooking.repository;

import com.sportbooking.model.DonDatSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface DonDatSanRepository extends JpaRepository<DonDatSan, String> {
    List<DonDatSan> findByKhachHang_MaKhachHangOrderByNgayDatDescGioBatDauDesc(String maKhachHang);
    List<DonDatSan> findByKhachHang_MaKhachHangAndTheThanhVienIsNotNullOrderByNgayDatDescGioBatDauDesc(String maKhachHang);
    List<DonDatSan> findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDatDescGioBatDauDesc(String maCoSo);
    List<DonDatSan> findBySanTheThao_CoSoSan_MaCoSoAndNgayDat(String maCoSo, LocalDate ngayDat);
    List<DonDatSan> findAllByOrderByNgayDatDescGioBatDauDesc();

    @Query("SELECT d FROM DonDatSan d WHERE d.sanTheThao.maSan = :maSan AND d.ngayDat = :ngayDat AND d.trangThaiDon <> 'Đã hủy'")
    List<DonDatSan> findActiveBySanAndDate(@Param("maSan") String maSan, @Param("ngayDat") LocalDate ngayDat);

    // Thống kê lượt đặt sân theo tháng (không tính đơn đã hủy)
    @Query(value = """
        SELECT MONTH(NgayDat) AS thang, COUNT(*) AS soLuong
        FROM DonDatSan
        WHERE YEAR(NgayDat) = :year AND TrangThaiDon <> N'Đã hủy'
        GROUP BY MONTH(NgayDat)
        ORDER BY MONTH(NgayDat)
    """, nativeQuery = true)
    List<Object[]> countBookingsByMonth(@Param("year") int year);

    // Tính tỷ lệ % đơn đặt rơi vào khung giờ vàng 17:30 - 21:00
    @Query(value = """
        SELECT 
            COUNT(*) AS tongDon,
            SUM(CASE WHEN GioBatDau >= '17:30:00' AND GioBatDau < '21:00:00' THEN 1 ELSE 0 END) AS donGioVang
        FROM DonDatSan
        WHERE TrangThaiDon <> N'Đã hủy'
    """, nativeQuery = true)
    List<Object[]> getPeakHourStats();
}
