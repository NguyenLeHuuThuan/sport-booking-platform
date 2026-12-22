package com.sportbooking.repository;

import com.sportbooking.model.BaoCaoViPham;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BaoCaoViPhamRepository extends JpaRepository<BaoCaoViPham, String> {
    long countByTrangThai(String trangThai);
    // Lấy danh sách báo cáo theo trạng thái (vd: "Chờ xử lý")
    List<BaoCaoViPham> findByTrangThai(String trangThai);

    // Lấy danh sách báo cáo theo trạng thái và lý do vi phạm
    List<BaoCaoViPham> findByTrangThaiAndLyDoViPhamContainingIgnoreCase(String trangThai, String lyDoViPham);

}