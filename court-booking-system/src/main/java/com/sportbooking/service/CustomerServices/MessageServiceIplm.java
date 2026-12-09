package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.MessageDTO;
import com.sportbooking.dto.CustomerDTOs.MessageSenderDTO;
import com.sportbooking.model.TinNhan;
import com.sportbooking.repository.CustomerRepositories.ChatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageServiceIplm implements MessageService{
    private final ChatRepository chat;

    @Override
    public List<MessageDTO> getConversation(String user1, String user2) {

        System.out.println("user1 = " + user1);
        System.out.println("user2 = " + user2);

        List<TinNhan> data = chat.findConversation(user1, user2);

        System.out.println("===SIZE===" + data.size());
        // gọi repository để lấy toàn bộ tin nhắn
        return data.stream()
                // chuyển đối tượng message(Entiry) thành DTO
                .map(this::toDTO)
                .toList();
    }

    @Override
    public List<MessageSenderDTO> getSentMessagesByCustomer(String maKhachHang) {
        // Repository đã trả về trực tiếp List<MessageSenderDTO> nên không cần map lại
        return chat.findSentMessagesByCustomer(maKhachHang);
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
