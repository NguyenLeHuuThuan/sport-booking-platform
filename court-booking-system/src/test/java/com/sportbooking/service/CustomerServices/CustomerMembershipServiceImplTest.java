package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.CustomerMembershipCardDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipPackageDTO;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipRegisterRequest;
import com.sportbooking.dto.CustomerDTOs.CustomerMembershipUsageDTO;
import com.sportbooking.model.CoSoSan;
import com.sportbooking.model.DonDatSan;
import com.sportbooking.model.GoiTheThanhVien;
import com.sportbooking.model.KhachHang;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.model.TheThanhVien;
import com.sportbooking.repository.DonDatSanRepository;
import com.sportbooking.repository.GoiTheThanhVienRepository;
import com.sportbooking.repository.KhachHangRepository;
import com.sportbooking.repository.TheThanhVienRepository;
import com.sportbooking.service.StaffServices.TrangThaiNghiepVu;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CustomerMembershipServiceImplTest {

    @Mock private TheThanhVienRepository theThanhVienRepository;
    @Mock private GoiTheThanhVienRepository goiTheThanhVienRepository;
    @Mock private KhachHangRepository khachHangRepository;
    @Mock private DonDatSanRepository donDatSanRepository;

    private CustomerMembershipServiceImpl service;
    private CoSoSan facility;
    private KhachHang customer;
    private GoiTheThanhVien goldPkg;

    @BeforeEach
    void setUp() {
        service = new CustomerMembershipServiceImpl(
                theThanhVienRepository,
                goiTheThanhVienRepository,
                khachHangRepository,
                donDatSanRepository
        );

        facility = CoSoSan.builder()
                .maCoSo("CS-01")
                .tenCoSo("A-Sport Mỹ Đình")
                .trangThaiDuyet("Đã duyệt")
                .build();

        customer = KhachHang.builder()
                .maKhachHang("KH001")
                .hoTen("Nguyễn Văn Minh")
                .build();

        goldPkg = GoiTheThanhVien.builder()
                .maGoiThe("VIP-GOLD")
                .coSoSan(facility)
                .tenGoi("Gói Hội Viên Vàng 30 Ngày")
                .hangThe("Gold")
                .giaGoi(new BigDecimal("1500000"))
                .thoiHanNgay(30)
                .phanTramGiam(15)
                .moTaDacQuyen("Giảm 15% mọi khung giờ, Miễn phí nước suối")
                .trangThai("Đang mở bán")
                .build();
    }

    @Test
    void getMyMembershipCards_computesUsageStatsAndEffectiveExpiredStatus() {
        LocalDate today = LocalDate.now();
        TheThanhVien activeCard = TheThanhVien.builder()
                .maThe("THE-001")
                .khachHang(customer)
                .goiThe(goldPkg)
                .ngayKichHoat(today.minusDays(5))
                .ngayHetHan(today.plusDays(25))
                .diemTichLuy(120)
                .trangThai(TrangThaiNghiepVu.THE_DANG_HOAT_DONG)
                .build();

        TheThanhVien expiredCard = TheThanhVien.builder()
                .maThe("THE-002")
                .khachHang(customer)
                .goiThe(goldPkg)
                .ngayKichHoat(today.minusDays(40))
                .ngayHetHan(today.minusDays(1))
                .diemTichLuy(10)
                .trangThai(TrangThaiNghiepVu.THE_DANG_HOAT_DONG)
                .build();

        DonDatSan validBooking = DonDatSan.builder()
                .maDatSan("DON-1")
                .theThanhVien(activeCard)
                .tienGiamGia(new BigDecimal("45000"))
                .trangThaiDon(TrangThaiNghiepVu.DON_DA_HOAN_THANH)
                .build();

        DonDatSan cancelledBooking = DonDatSan.builder()
                .maDatSan("DON-2")
                .theThanhVien(activeCard)
                .tienGiamGia(new BigDecimal("45000"))
                .trangThaiDon(TrangThaiNghiepVu.DON_DA_HUY)
                .build();

        when(donDatSanRepository.findByKhachHang_MaKhachHangAndTheThanhVienIsNotNullOrderByNgayDatDescGioBatDauDesc("KH001"))
                .thenReturn(List.of(validBooking, cancelledBooking));
        when(theThanhVienRepository.findByKhachHang_MaKhachHang("KH001"))
                .thenReturn(List.of(expiredCard, activeCard));

        List<CustomerMembershipCardDTO> cards = service.getMyMembershipCards("KH001");

        assertThat(cards).hasSize(2);
        CustomerMembershipCardDTO first = cards.get(0);
        assertThat(first.getMaThe()).isEqualTo("THE-001");
        assertThat(first.getSoLanSuDung()).isEqualTo(1);
        assertThat(first.getTongTienTietKiem()).isEqualByComparingTo("45000");

        CustomerMembershipCardDTO second = cards.get(1);
        assertThat(second.getMaThe()).isEqualTo("THE-002");
        assertThat(second.getTrangThai()).isEqualTo("Hết hạn");
    }

    @Test
    void getAvailablePackages_marksOwnedPackages() {
        LocalDate today = LocalDate.now();
        TheThanhVien activeCard = TheThanhVien.builder()
                .maThe("THE-001")
                .khachHang(customer)
                .goiThe(goldPkg)
                .ngayKichHoat(today)
                .ngayHetHan(today.plusDays(30))
                .trangThai(TrangThaiNghiepVu.THE_DANG_HOAT_DONG)
                .build();

        when(theThanhVienRepository.findByKhachHang_MaKhachHang("KH001"))
                .thenReturn(List.of(activeCard));
        when(goiTheThanhVienRepository.findAll())
                .thenReturn(List.of(goldPkg));

        List<CustomerMembershipPackageDTO> packages = service.getAvailablePackages("KH001");

        assertThat(packages).hasSize(1);
        assertThat(packages.get(0).getDaSoHuu()).isTrue();
    }

    @Test
    void registerPackage_createsActiveCardWhenNotOwned() {
        when(khachHangRepository.findById("KH001")).thenReturn(Optional.of(customer));
        when(goiTheThanhVienRepository.findById("VIP-GOLD")).thenReturn(Optional.of(goldPkg));
        when(theThanhVienRepository.findByKhachHang_MaKhachHang("KH001")).thenReturn(List.of());
        when(theThanhVienRepository.save(any(TheThanhVien.class))).thenAnswer(inv -> inv.getArgument(0));

        CustomerMembershipCardDTO created = service.registerPackage(
                new CustomerMembershipRegisterRequest("KH001", "VIP-GOLD"));

        assertThat(created.getMaThe()).startsWith("THE-");
        assertThat(created.getTrangThai()).isEqualTo(TrangThaiNghiepVu.THE_DANG_HOAT_DONG);
        assertThat(created.getSoNgayConLai()).isEqualTo(30);
    }

    @Test
    void renewCard_rejectsLockedCard() {
        TheThanhVien locked = TheThanhVien.builder()
                .maThe("THE-LOCKED")
                .khachHang(customer)
                .goiThe(goldPkg)
                .trangThai("Đã khóa")
                .build();
        when(theThanhVienRepository.findById("THE-LOCKED")).thenReturn(Optional.of(locked));

        assertThatThrownBy(() -> service.renewCard("THE-LOCKED", "KH001"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("đã bị khóa");
    }

    @Test
    void getUsageHistory_mapsBookingsCorrectly() {
        TheThanhVien card = TheThanhVien.builder()
                .maThe("THE-001")
                .goiThe(goldPkg)
                .build();
        SanTheThao san = SanTheThao.builder()
                .maSan("SAN-01")
                .tenSan("Sân Bóng 7 - A1")
                .coSoSan(facility)
                .build();
        DonDatSan don = DonDatSan.builder()
                .maDatSan("SHB-001")
                .theThanhVien(card)
                .sanTheThao(san)
                .ngayDat(LocalDate.of(2026, 12, 10))
                .gioBatDau(LocalTime.of(18, 0))
                .gioKetThuc(LocalTime.of(19, 30))
                .tienGiamGia(new BigDecimal("60000"))
                .tongThanhToan(new BigDecimal("340000"))
                .trangThaiDon(TrangThaiNghiepVu.DON_DA_HOAN_THANH)
                .build();

        when(donDatSanRepository.findByKhachHang_MaKhachHangAndTheThanhVienIsNotNullOrderByNgayDatDescGioBatDauDesc("KH001"))
                .thenReturn(List.of(don));

        List<CustomerMembershipUsageDTO> history = service.getUsageHistory("KH001");

        assertThat(history).hasSize(1);
        assertThat(history.get(0).getMaDatSan()).isEqualTo("SHB-001");
        assertThat(history.get(0).getGioBatDau()).isEqualTo("18:00");
        assertThat(history.get(0).getTienGiamGia()).isEqualByComparingTo("60000");
    }
}
