package com.sportbooking.repository;

import com.sportbooking.model.KhachHang;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface KhachHangRepository extends JpaRepository<KhachHang, String> {
    Optional<KhachHang> findByEmailIgnoreCase(String email);
    Optional<KhachHang> findBySoDienThoai(String soDienThoai);
    Optional<KhachHang> findByTaiKhoan_MaTaiKhoan(String maTaiKhoan);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsBySoDienThoai(String soDienThoai);
}
