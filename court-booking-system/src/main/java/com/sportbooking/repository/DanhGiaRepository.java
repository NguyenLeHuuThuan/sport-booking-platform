package com.sportbooking.repository;

import com.sportbooking.model.DanhGia;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DanhGiaRepository extends JpaRepository<DanhGia, String> {
    List<DanhGia> findBySanTheThao_CoSoSan_MaCoSoOrderByNgayDanhGiaDesc(String maCoSo);


    /**
     * tính điểm đánh giá trung bình (số sao) của một sn thể thao
     * Chỉ tính các đánh giá có trạng "Hiển thị"
     * @param maSan
     * @return
     */
    @Query("SELECT AVG(d.soSao) " +
            "FROM DanhGia d " +
            "WHERE d.sanTheThao.maSan = :maSan AND d.trangThai = 'Hiển thị'")
    Double getAverageRatingByMaSan(@Param("maSan") String maSan);

    /**
     * Đếm tổng số lượt đánh giá hiển thị của một sân thể thao.
     */
    @Query("SELECT COUNT(d) " +
            "FROM DanhGia d " +
            "WHERE d.sanTheThao.maSan = :maSan AND d.trangThai = 'Hiển thị'")
    Integer countReviewsByMaSan(@Param("maSan") String maSan);
}
