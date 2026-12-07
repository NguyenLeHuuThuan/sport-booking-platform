package com.sportbooking.service.StaffServices;

import java.util.List;

/**
 * Các giá trị trạng thái dùng trong nghiệp vụ Nhân viên.
 * Chuỗi phải khớp chính xác với ràng buộc CHECK trong cơ sở dữ liệu (database/SportHubDB_Pro.sql).
 */
public final class TrangThaiNghiepVu {

    // ===================== ĐƠN ĐẶT SÂN (DonDatSan.TrangThaiDon) =====================
    /** Đơn khách đặt online, đang chờ thanh toán */
    public static final String DON_CHO_THANH_TOAN = "Chờ thanh toán";
    /** Đơn sẽ thanh toán tại quầy khi khách đến */
    public static final String DON_CHO_THANH_TOAN_TAI_QUAY = "Chờ thanh toán tại quầy";
    /** Đơn đã thanh toán, chờ khách đến nhận sân */
    public static final String DON_DA_THANH_TOAN = "Đã thanh toán";
    /** Khách đã nhận sân (check-in) và đang chơi */
    public static final String DON_DANG_SU_DUNG = "Đang sử dụng";
    /** Khách đã trả sân (check-out) */
    public static final String DON_DA_HOAN_THANH = "Đã hoàn thành";
    /** Đơn đã bị hủy */
    public static final String DON_DA_HUY = "Đã hủy";

    /** Các trạng thái của đơn còn đang chờ khách đến nhận sân */
    public static final List<String> DON_CHO_NHAN_SAN =
            List.of(DON_CHO_THANH_TOAN, DON_CHO_THANH_TOAN_TAI_QUAY, DON_DA_THANH_TOAN);

    // ===================== HÓA ĐƠN (HoaDon.TrangThaiTT) =====================
    /** Hóa đơn chưa thu tiền */
    public static final String HD_CHO_THANH_TOAN = "Chờ thanh toán";
    /** Hóa đơn đã thu tiền */
    public static final String HD_DA_THANH_TOAN = "Đã thanh toán";
    /** Hóa đơn đã hoàn tiền cho khách (khi hủy đơn đã thanh toán) */
    public static final String HD_DA_HOAN_TIEN = "Đã hoàn tiền";

    // ===================== SÂN THỂ THAO (SanTheThao.TrangThai) =====================
    /** Sân đang trống, sẵn sàng cho thuê */
    public static final String SAN_TRONG = "Trống";
    /** Sân đang có khách chơi */
    public static final String SAN_DANG_SU_DUNG = "Đang sử dụng";
    /** Sân đang bảo trì, không cho đặt */
    public static final String SAN_BAO_TRI = "Bảo trì";

    // ===================== CÁC BẢNG KHÁC =====================
    /** Tài khoản đang hoạt động (TaiKhoan.TrangThai) */
    public static final String TAI_KHOAN_DANG_MO = "Đang mở";
    /** Thẻ thành viên còn hiệu lực (TheThanhVien.TrangThai) */
    public static final String THE_DANG_HOAT_DONG = "Đang hoạt động";
    /** Khuyến mãi còn hiệu lực (KhuyenMai.TrangThai) */
    public static final String KM_DANG_AP_DUNG = "Đang áp dụng";
    /** Khuyến mãi giảm theo phần trăm (KhuyenMai.LoaiGiamGia) */
    public static final String KM_PHAN_TRAM = "Phần trăm";

    // ===================== LOẠI KHUNG GIỜ (BangGiaKhungGio.LoaiKhungGio) =====================
    /** Áp dụng từ thứ Hai đến thứ Sáu */
    public static final String KG_NGAY_THUONG = "Ngày thường";
    /** Áp dụng mọi ngày trong tuần */
    public static final String KG_GIO_VANG = "Giờ vàng";
    /** Áp dụng thứ Bảy và Chủ Nhật */
    public static final String KG_CUOI_TUAN = "Cuối tuần";
    /** Áp dụng ngày lễ (hệ thống chưa có lịch ngày lễ nên chưa áp dụng) */
    public static final String KG_NGAY_LE = "Ngày lễ";
    /** Nhãn hiển thị khi một đoạn giờ không thuộc khung giá nào và dùng giá tham khảo của sân */
    public static final String KG_GIA_THAM_KHAO = "Giá tham khảo";

    // ===================== THANH TOÁN & NGUỒN ĐƠN =====================
    /** Phương thức thanh toán mặc định khi nhân viên tạo đơn tại quầy */
    public static final String PTTT_MAC_DINH = "Tiền mặt tại quầy";
    /** Đơn do nhân viên tạo (có MaNhanVien_Tao) */
    public static final String NGUON_TAI_QUAY = "Tại quầy";
    /** Đơn khách tự đặt qua web/app (MaNhanVien_Tao = null) */
    public static final String NGUON_ONLINE = "Online";

    /** Lớp chỉ chứa hằng số, không cho tạo đối tượng */
    private TrangThaiNghiepVu() {
    }
}
