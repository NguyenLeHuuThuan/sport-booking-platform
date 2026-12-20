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
}
