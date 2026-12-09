package com.sportbooking.repository;

import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.model.TinNhan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Repository thao tác bảng TinNhan dùng chung cho luồng trao đổi tin nhắn.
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

    @Query("""
        SELECT new com.sportbooking.dto.CustomerDTOs.MessageSenderDTO(
            tn.maTinNhan,
            khGui.hoTen,
            khGui.anhDaiDien,
            tn.nguoiGui.maTaiKhoan,
            tn.nguoiNhan.maTaiKhoan,
            COALESCE(khNhan.hoTen, tn.nguoiNhan.tenDangNhap),
            tn.noiDung,
            tn.tepDinhKem,
            tn.thoiGianGui,
            tn.trangThaiDoc
        )
        FROM TinNhan tn
        JOIN KhachHang khGui ON khGui.taiKhoan.maTaiKhoan = tn.nguoiGui.maTaiKhoan
        LEFT JOIN KhachHang khNhan ON khNhan.taiKhoan.maTaiKhoan = tn.nguoiNhan.maTaiKhoan
        WHERE khGui.maKhachHang = :maKhachHang
        ORDER BY tn.thoiGianGui ASC
    """)
    List<MessageSenderDTO> findSentMessagesByCustomer(@Param("maKhachHang") String maKhachHang);
}
