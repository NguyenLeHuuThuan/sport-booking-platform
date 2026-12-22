package com.sportbooking.repository;

import com.sportbooking.model.BaoCaoViPham;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BaoCaoViPhamRepository extends JpaRepository<BaoCaoViPham, String> {
    long countByTrangThai(String trangThai);
}