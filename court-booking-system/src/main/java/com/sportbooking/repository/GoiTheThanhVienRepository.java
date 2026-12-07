package com.sportbooking.repository;

import com.sportbooking.model.GoiTheThanhVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoiTheThanhVienRepository extends JpaRepository<GoiTheThanhVien, String> {
    List<GoiTheThanhVien> findByCoSoSan_MaCoSo(String maCoSo);
}
