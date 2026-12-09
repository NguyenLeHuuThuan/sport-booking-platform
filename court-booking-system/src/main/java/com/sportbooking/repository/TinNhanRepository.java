package com.sportbooking.repository;

import com.sportbooking.model.TinNhan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository thao tác bảng TinNhan cho luồng trao đổi nội bộ của Chủ sân và Quản trị viên.
 */
@Repository
public interface TinNhanRepository extends JpaRepository<TinNhan, String> {

    @Query("""
        SELECT t FROM TinNhan t
        WHERE (t.nguoiGui.maTaiKhoan = :user1 AND t.nguoiNhan.maTaiKhoan = :user2)
           OR (t.nguoiGui.maTaiKhoan = :user2 AND t.nguoiNhan.maTaiKhoan = :user1)
        ORDER BY t.thoiGianGui ASC
    """)
    List<TinNhan> findConversationBetween(@Param("user1") String user1, @Param("user2") String user2);
}
