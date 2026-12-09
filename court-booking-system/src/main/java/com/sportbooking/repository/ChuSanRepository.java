package com.sportbooking.repository;

import com.sportbooking.model.ChuSan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ChuSanRepository extends JpaRepository<ChuSan, String> {
    Optional<ChuSan> findByEmailIgnoreCase(String email);
    Optional<ChuSan> findBySoDienThoai(String soDienThoai);
    Optional<ChuSan> findByTaiKhoan_MaTaiKhoan(String maTaiKhoan);
}
