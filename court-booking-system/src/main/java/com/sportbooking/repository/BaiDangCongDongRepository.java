package com.sportbooking.repository;

import com.sportbooking.model.BaiDangCongDong;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BaiDangCongDongRepository extends JpaRepository<BaiDangCongDong, String> {
    List<BaiDangCongDong> findAllByOrderByNgayDangDesc();

    // Lọc bài đăng theo trạng thái
    List<BaiDangCongDong> findByTrangThaiOrderByNgayDangDesc(String trangThai);
}
