package com.sportbooking.repository;

import com.sportbooking.model.DanhGia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DanhGiaRepository extends JpaRepository<DanhGia, String> {
    List<DanhGia> findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDanhGiaDesc(String maCoSo);
}
