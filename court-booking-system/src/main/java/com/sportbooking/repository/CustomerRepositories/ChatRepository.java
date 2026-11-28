package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.model.TinNhan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatRepository extends JpaRepository<TinNhan, String> {
    @Query("""
        SELECT tn
        FROM TinNhan tn
        WHERE
        (
            tn.nguoiGui.maTaiKhoan = :user1
            AND tn.nguoiNhan.maTaiKhoan = :user2
        )
        OR
        (
            tn.nguoiGui.maTaiKhoan = :user2
            AND tn.nguoiNhan.maTaiKhoan = :user1
        )
        ORDER BY tn.thoiGianGui ASC
    """)
    List<TinNhan> findConversation(String user1, String user2);
}
