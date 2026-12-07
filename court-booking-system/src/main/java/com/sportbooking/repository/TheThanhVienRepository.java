package com.sportbooking.repository;

import com.sportbooking.model.TheThanhVien;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TheThanhVienRepository extends JpaRepository<TheThanhVien, String> {
    List<TheThanhVien> findByGoiThe_CoSoSan_MaCoSo(String maCoSo);
    List<TheThanhVien> findByKhachHang_MaKhachHang(String maKhachHang);
}
