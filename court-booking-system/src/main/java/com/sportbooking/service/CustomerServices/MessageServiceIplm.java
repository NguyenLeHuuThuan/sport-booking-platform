package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.model.TinNhan;
import com.sportbooking.repository.TaiKhoanRepository;
import com.sportbooking.repository.TinNhanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MessageServiceIplm implements MessageService{
    private final TinNhanRepository tinNhanRepository;
    private final TaiKhoanRepository taiKhoanRepository;

    @Override
    public List<MessageDTO> getConversation(String user1, String user2) {
        List<TinNhan> data = tinNhanRepository.findConversationBetween(user1, user2);

        // gọi repository để lấy toàn bộ tin nhắn và chuyển sang DTO
        return data.stream()
                .map(this::toDTO)
                .toList();
    }

    @Override
    public List<MessageSenderDTO> getSentMessagesByCustomer(String maKhachHang) {
        // Repository đã trả về trực tiếp List<MessageSenderDTO> nên không cần map lại
        return tinNhanRepository.findSentMessagesByCustomer(maKhachHang);
    }


    @Override
    @Transactional
    public MessageDTO sendMessage(MessageDTO dto) {
        String senderId = dto.getSenderID() != null ? dto.getSenderID().trim() : "";
        String receiverId = dto.getReceiverID() != null ? dto.getReceiverID().trim() : "";
        String content = dto.getContent() != null ? dto.getContent().trim() : "";

        if (senderId.isEmpty() || receiverId.isEmpty() || content.isEmpty()) {
            throw new IllegalArgumentException("Thiếu thông tin người gửi, người nhận hoặc nội dung tin nhắn.");
        }

        // Kiểm tra tài khoản gửi và nhận tồn tại trong CSDL trước khi lưu
        TaiKhoan nguoiGui = taiKhoanRepository.findById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản người gửi: " + senderId));
        TaiKhoan nguoiNhan = taiKhoanRepository.findById(receiverId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản người nhận: " + receiverId));

        // Sinh mã tin nhắn tối đa 16 ký tự (phù hợp VARCHAR(20) và tránh trùng lặp khi gửi liên tiếp)
        String maTinNhan = "MSG-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        LocalDateTime now = LocalDateTime.now();

        // Lưu bằng JPA save() để Hibernate xử lý đúng kiểu NVARCHAR(MAX), NULL cho TepDinhKem và LocalDateTime cho SQL Server
        TinNhan tinNhan = TinNhan.builder()
                .maTinNhan(maTinNhan)
                .nguoiGui(nguoiGui)
                .nguoiNhan(nguoiNhan)
                .noiDung(content)
                .tepDinhKem(dto.getAttachment())
                .thoiGianGui(now)
                .trangThaiDoc(false)
                .build();

        TinNhan saved = tinNhanRepository.save(tinNhan);
        return toDTO(saved);
    }

    private MessageDTO toDTO(TinNhan tinNhan){
        MessageDTO messageDTO = new MessageDTO();

        messageDTO.setMaTinNhan(tinNhan.getMaTinNhan());
        messageDTO.setSenderID(tinNhan.getNguoiGui().getMaTaiKhoan());
        messageDTO.setReceiverID(tinNhan.getNguoiNhan().getMaTaiKhoan());
        messageDTO.setContent(tinNhan.getNoiDung());
        messageDTO.setAttachment(tinNhan.getTepDinhKem());
        messageDTO.setSendTime(tinNhan.getThoiGianGui());
        messageDTO.setReadStatus(tinNhan.getTrangThaiDoc());

        return messageDTO;
    }

}
