package com.sportbooking.repository;

import com.sportbooking.model.KhuyenMai;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface KhuyenMaiRepository extends JpaRepository<KhuyenMai, String> {
    List<KhuyenMai> findByCoSoSan_MaCoSo(String maCoSo);
    Optional<KhuyenMai> findByMaCodeIgnoreCase(String maCode);
}
