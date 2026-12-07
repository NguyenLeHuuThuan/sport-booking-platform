package com.sportbooking.repository;

import com.sportbooking.model.BangGiaKhungGio;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BangGiaKhungGioRepository extends JpaRepository<BangGiaKhungGio, String> {
    List<BangGiaKhungGio> findBySanTheThao_MaSan(String maSan);
    List<BangGiaKhungGio> findBySanTheThao_CoSoSan_MaCoSo(String maCoSo);
}
