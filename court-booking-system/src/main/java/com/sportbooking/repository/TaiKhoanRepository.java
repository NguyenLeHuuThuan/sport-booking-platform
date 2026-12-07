package com.sportbooking.repository;

import com.sportbooking.model.TaiKhoan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface TaiKhoanRepository extends JpaRepository<TaiKhoan, String> {
    Optional<TaiKhoan> findByTenDangNhapIgnoreCase(String tenDangNhap);
    boolean existsByTenDangNhapIgnoreCase(String tenDangNhap);
}
