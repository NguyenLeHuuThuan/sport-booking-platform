package com.sportbooking.repository;

import com.sportbooking.model.ThongBao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ThongBaoRepository extends JpaRepository<ThongBao, String> {
    List<ThongBao> findByTaiKhoan_MaTaiKhoanOrderByThoiGianDesc(String maTaiKhoan);
}
