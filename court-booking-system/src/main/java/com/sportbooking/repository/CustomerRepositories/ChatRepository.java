package com.sportbooking.repository.CustomerRepositories;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.model.TinNhan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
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
