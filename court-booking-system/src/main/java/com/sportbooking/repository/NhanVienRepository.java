package com.sportbooking.repository;

import com.sportbooking.model.NhanVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NhanVienRepository extends JpaRepository<NhanVien, String> {
    Optional<NhanVien> findByEmailIgnoreCase(String email);
    Optional<NhanVien> findBySoDienThoai(String soDienThoai);
    Optional<NhanVien> findByTaiKhoan_MaTaiKhoan(String maTaiKhoan);
    List<NhanVien> findByCoSoSan_MaCoSo(String maCoSo);
}
