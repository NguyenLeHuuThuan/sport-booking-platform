package com.sportbooking.service.AdminServices;

import com.sportbooking.dto.admin.AdminChatMessageDTO;
import com.sportbooking.dto.admin.AdminChatThreadDTO;
import com.sportbooking.dto.admin.AdminSendMessageRequestDTO;
import com.sportbooking.model.ChuSan;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.TaiKhoan;
import com.sportbooking.model.TinNhan;
import com.sportbooking.repository.ChuSanRepository;
import com.sportbooking.repository.CoSoSanRepository;
import com.sportbooking.repository.TaiKhoanRepository;
import com.sportbooking.repository.TinNhanRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminChatServiceImpl implements AdminChatService {

    private static final String DEFAULT_ADMIN_ID = "ADMIN-001";
    private static final String ADMIN_ROLE_CODE = "VT_ADMIN";
    private static final String ADMIN_DISPLAY_NAME = "Ban Quản Trị SportSlot";
    private static final DateTimeFormatter TIME_ONLY_FMT = DateTimeFormatter.ofPattern("HH:mm");
    private static final DateTimeFormatter DATE_TIME_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM/yyyy");
    private static final DateTimeFormatter SHORT_DATE_FMT = DateTimeFormatter.ofPattern("HH:mm dd/MM");

    private final TinNhanRepository tinNhanRepository;
    private final TaiKhoanRepository taiKhoanRepository;
    private final ChuSanRepository chuSanRepository;
    private final CoSoSanRepository coSoSanRepository;

    @Override
    @Transactional(readOnly = true)
    public List<AdminChatThreadDTO> getChatThreads(String maAdmin) {
        TaiKhoan adminAccount = resolveAdminAccount(maAdmin);
        String adminId = adminAccount.getMaTaiKhoan();

        List<ChuSan> owners = chuSanRepository.findAll();
        Map<String, List<CoSoSan>> facilitiesByOwner = coSoSanRepository.findAll().stream()
                .filter(cs -> cs.getChuSan() != null)
                .collect(Collectors.groupingBy(cs -> cs.getChuSan().getMaChuSan()));

        List<TinNhan> allAdminMessages = tinNhanRepository.findAllInvolvingAccount(adminId);
        Map<String, List<TinNhan>> messagesByOwnerAccount = new HashMap<>();
        for (TinNhan msg : allAdminMessages) {
            String senderId = msg.getNguoiGui().getMaTaiKhoan();
            String receiverId = msg.getNguoiNhan().getMaTaiKhoan();
            String partnerId = senderId.equals(adminId) ? receiverId : senderId;
            messagesByOwnerAccount.computeIfAbsent(partnerId, k -> new ArrayList<>()).add(msg);
        }

        List<AdminChatThreadDTO> threads = new ArrayList<>();
        for (ChuSan owner : owners) {
            TaiKhoan ownerAccount = owner.getTaiKhoan();
            if (ownerAccount == null) {
                continue;
            }
            String ownerAccountId = ownerAccount.getMaTaiKhoan();
            List<CoSoSan> ownerFacilities = facilitiesByOwner.getOrDefault(owner.getMaChuSan(), List.of());
            List<TinNhan> threadMessages = messagesByOwnerAccount.getOrDefault(ownerAccountId, List.of());

            CoSoSan primaryFacility = pickPrimaryFacility(ownerFacilities);
            boolean hasPending = ownerFacilities.stream()
                    .anyMatch(f -> "Chờ duyệt".equalsIgnoreCase(safeTrim(f.getTrangThaiDuyet())));
            boolean hasApproved = ownerFacilities.stream()
                    .anyMatch(f -> "Đã duyệt".equalsIgnoreCase(safeTrim(f.getTrangThaiDuyet())));

            long unreadCount = threadMessages.stream()
                    .filter(m -> m.getNguoiGui().getMaTaiKhoan().equals(ownerAccountId)
                            && !Boolean.TRUE.equals(m.getTrangThaiDoc()))
                    .count();

            TinNhan lastMsg = threadMessages.isEmpty() ? null : threadMessages.get(threadMessages.size() - 1);

            String filterGroup = unreadCount > 0 ? "urgent" : (hasPending ? "pending" : "normal");
            String tagType = hasPending ? "pending" : (hasApproved ? "approved" : "slot");
            String tagLabel = hasPending ? "Chờ duyệt sân" : (hasApproved ? "Đã xác minh" : "Hỗ trợ chung");
            String secondaryTag = ownerFacilities.isEmpty()
                    ? "Chưa có cơ sở"
                    : ownerFacilities.size() + " cơ sở";

            String facilityName = primaryFacility != null ? primaryFacility.getTenCoSo() : "Chưa đăng ký cơ sở";
            String location = buildLocation(primaryFacility);
            boolean isOnline = "Đang mở".equalsIgnoreCase(safeTrim(ownerAccount.getTrangThai()));

            threads.add(AdminChatThreadDTO.builder()
                    .id(ownerAccountId)
                    .maChuSan(owner.getMaChuSan())
                    .ownerName(owner.getHoTen())
                    .ownerCode(ownerAccountId)
                    .initials(extractInitials(owner.getHoTen()))
                    .facilityName(facilityName)
                    .location(location)
                    .verified(hasApproved)
                    .isOnline(isOnline)
                    .filterGroup(filterGroup)
                    .tagType(tagType)
                    .tagLabel(tagLabel)
                    .secondaryTag(secondaryTag)
                    .lastMessage(lastMsg != null ? lastMsg.getNoiDung() : "Chưa có tin nhắn nào")
                    .lastTime(lastMsg != null ? formatThreadTime(lastMsg.getThoiGianGui()) : "")
                    .lastMessageAt(lastMsg != null ? lastMsg.getThoiGianGui() : null)
                    .unreadCount(unreadCount)
                    .build());
        }

        threads.sort((a, b) -> {
            if (a.getUnreadCount() > 0 && b.getUnreadCount() == 0) return -1;
            if (a.getUnreadCount() == 0 && b.getUnreadCount() > 0) return 1;
            if (a.getLastMessageAt() != null && b.getLastMessageAt() != null) {
                return b.getLastMessageAt().compareTo(a.getLastMessageAt());
            }
            if (a.getLastMessageAt() != null) return -1;
            if (b.getLastMessageAt() != null) return 1;
            return a.getOwnerName().compareToIgnoreCase(b.getOwnerName());
        });

        return threads;
    }

    @Override
    @Transactional
    public List<AdminChatMessageDTO> getConversationMessages(String maAdmin, String ownerAccountId) {
        TaiKhoan adminAccount = resolveAdminAccount(maAdmin);
        TaiKhoan ownerAccount = taiKhoanRepository.findById(ownerAccountId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản chủ sân: " + ownerAccountId));

        tinNhanRepository.markMessagesAsRead(ownerAccount.getMaTaiKhoan(), adminAccount.getMaTaiKhoan());

        String ownerName = chuSanRepository.findByTaiKhoan_MaTaiKhoan(ownerAccountId)
                .map(ChuSan::getHoTen)
                .orElse(ownerAccount.getTenDangNhap());

        List<TinNhan> messages = tinNhanRepository.findConversationBetween(
                adminAccount.getMaTaiKhoan(),
                ownerAccount.getMaTaiKhoan()
        );

        return messages.stream()
                .map(msg -> toMessageDTO(msg, adminAccount.getMaTaiKhoan(), ownerName))
                .toList();
    }

    @Override
    @Transactional
    public AdminChatMessageDTO sendMessage(AdminSendMessageRequestDTO request) {
        if (request == null || safeTrim(request.getReceiverAccountId()).isEmpty()) {
            throw new IllegalArgumentException("Thiếu mã tài khoản chủ sân nhận tin nhắn.");
        }
        String text = safeTrim(request.getText());
        String attachment = safeTrim(request.getAttachment());
        if (text.isEmpty() && attachment.isEmpty()) {
            throw new IllegalArgumentException("Vui lòng nhập nội dung hoặc đính kèm tệp.");
        }
        String finalContent = text.isEmpty() ? "Đã gửi tệp đính kèm: " + attachment : text;

        TaiKhoan adminAccount = resolveAdminAccount(request.getMaAdmin());
        TaiKhoan ownerAccount = taiKhoanRepository.findById(request.getReceiverAccountId().trim())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản nhận: " + request.getReceiverAccountId()));

        String maTinNhan = "MSG-" + UUID.randomUUID().toString().replace("-", "").substring(0, 12).toUpperCase();
        TinNhan tinNhan = TinNhan.builder()
                .maTinNhan(maTinNhan)
                .nguoiGui(adminAccount)
                .nguoiNhan(ownerAccount)
                .noiDung(finalContent)
                .tepDinhKem(attachment.isEmpty() ? null : attachment)
                .thoiGianGui(LocalDateTime.now())
                .trangThaiDoc(false)
                .build();

        TinNhan saved = tinNhanRepository.save(tinNhan);
        return toMessageDTO(saved, adminAccount.getMaTaiKhoan(), "");
    }

    @Override
    @Transactional
    public void markThreadAsRead(String maAdmin, String ownerAccountId) {
        TaiKhoan adminAccount = resolveAdminAccount(maAdmin);
        tinNhanRepository.markMessagesAsRead(ownerAccountId, adminAccount.getMaTaiKhoan());
    }

    private TaiKhoan resolveAdminAccount(String maAdmin) {
        if (!safeTrim(maAdmin).isEmpty()) {
            Optional<TaiKhoan> byId = taiKhoanRepository.findById(maAdmin.trim());
            if (byId.isPresent()) {
                return byId.get();
            }
        }
        return taiKhoanRepository.findById(DEFAULT_ADMIN_ID)
                .or(() -> taiKhoanRepository.findFirstByVaiTro_MaVaiTroOrderByMaTaiKhoanAsc(ADMIN_ROLE_CODE))
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy tài khoản Admin trong hệ thống."));
    }

    private AdminChatMessageDTO toMessageDTO(TinNhan msg, String adminAccountId, String ownerName) {
        boolean isAdmin = msg.getNguoiGui().getMaTaiKhoan().equals(adminAccountId);
        return AdminChatMessageDTO.builder()
                .id(msg.getMaTinNhan())
                .sender(isAdmin ? "admin" : "owner")
                .senderName(isAdmin ? ADMIN_DISPLAY_NAME : ownerName)
                .text(msg.getNoiDung())
                .attachment(msg.getTepDinhKem())
                .time(formatMessageTime(msg.getThoiGianGui()))
                .sentAt(msg.getThoiGianGui())
                .read(Boolean.TRUE.equals(msg.getTrangThaiDoc()))
                .build();
    }

    private CoSoSan pickPrimaryFacility(List<CoSoSan> facilities) {
        if (facilities == null || facilities.isEmpty()) {
            return null;
        }
        return facilities.stream()
                .filter(f -> "Chờ duyệt".equalsIgnoreCase(safeTrim(f.getTrangThaiDuyet())))
                .findFirst()
                .orElse(facilities.get(0));
    }

    private String buildLocation(CoSoSan facility) {
        if (facility == null) {
            return "Chưa cập nhật địa chỉ";
        }
        if (facility.getPhuongXa() != null) {
            String px = facility.getPhuongXa().getTenPhuongXa();
            String tt = facility.getPhuongXa().getTinhThanh() != null
                    ? facility.getPhuongXa().getTinhThanh().getTenTinhThanh()
                    : "";
            if (!safeTrim(tt).isEmpty()) {
                return px + ", " + tt;
            }
            return px;
        }
        return safeTrim(facility.getDiaChiChiTiet());
    }

    private String extractInitials(String fullName) {
        String cleaned = safeTrim(fullName);
        if (cleaned.isEmpty()) {
            return "CS";
        }
        String[] parts = cleaned.split("\\s+");
        if (parts.length == 1) {
            return parts[0].substring(0, Math.min(2, parts[0].length())).toUpperCase();
        }
        String first = parts[parts.length - 2].substring(0, 1);
        String last = parts[parts.length - 1].substring(0, 1);
        return (first + last).toUpperCase();
    }

    private String formatThreadTime(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        if (dateTime.toLocalDate().equals(LocalDate.now())) {
            return dateTime.format(TIME_ONLY_FMT);
        }
        return dateTime.format(SHORT_DATE_FMT);
    }

    private String formatMessageTime(LocalDateTime dateTime) {
        if (dateTime == null) return "";
        if (dateTime.toLocalDate().equals(LocalDate.now())) {
            return dateTime.format(TIME_ONLY_FMT);
        }
        return dateTime.format(DATE_TIME_FMT);
    }

    private String safeTrim(String value) {
        return value == null ? "" : value.trim();
    }
}
