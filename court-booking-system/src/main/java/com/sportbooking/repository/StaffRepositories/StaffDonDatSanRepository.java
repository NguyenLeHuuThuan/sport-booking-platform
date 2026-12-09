package com.sportbooking.repository.StaffRepositories;

import com.sportbooking.model.DonDatSan;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * Truy vấn bảng DonDatSan cho phân hệ Nhân viên.
 */
@Repository
public interface StaffDonDatSanRepository extends JpaRepository<DonDatSan, String> {

    /**
     * Phần đầu câu truy vấn lấy đơn kèm sân, loại sân, khách hàng, hóa đơn, nhân viên tạo, khuyến mãi.
     * Hóa đơn, đánh giá, bài đăng là quan hệ 1-1 phía không sở hữu: nếu không JOIN FETCH,
     * Hibernate sẽ truy vấn thêm từng đơn một.
     */
    String LAY_DON_DAY_DU = """
        SELECT d
        FROM DonDatSan d
        JOIN FETCH d.sanTheThao s
        JOIN FETCH s.loaiSan
        JOIN FETCH d.khachHang kh
        LEFT JOIN FETCH d.hoaDon
        LEFT JOIN FETCH d.nhanVienTao
        LEFT JOIN FETCH d.khuyenMai
        LEFT JOIN FETCH d.danhGia
        LEFT JOIN FETCH d.baiDangCongDong
    """;

    /**
     * Lấy toàn bộ đơn của một cơ sở trong một ngày (lịch sân).
     *
     * @param maCoSo mã cơ sở
     * @param ngay   ngày đặt
     * @return danh sách đơn, sắp theo sân rồi giờ bắt đầu
     */
    @Query(LAY_DON_DAY_DU + """
        WHERE s.coSoSan.maCoSo = :maCoSo
          AND d.ngayDat = :ngay
        ORDER BY s.maSan, d.gioBatDau
    """)
    List<DonDatSan> timTheoCoSoVaNgay(@Param("maCoSo") String maCoSo, @Param("ngay") LocalDate ngay);

    /**
     * Lấy chi tiết một đơn.
     *
     * @param maDatSan mã đơn
     * @return đơn nếu có
     */
    @Query(LAY_DON_DAY_DU + "WHERE d.maDatSan = :maDatSan")
    Optional<DonDatSan> timChiTiet(@Param("maDatSan") String maDatSan);

    /**
     * Tra cứu đơn tại quầy theo mã đơn, mã QR, số điện thoại hoặc tên khách.
     *
     * @param maCoSo      mã cơ sở của nhân viên
     * @param tuKhoa      từ khóa (so khớp mã đơn, mã QR, tên khách)
     * @param soDienThoai phần số trong từ khóa (chuỗi rỗng = không tìm theo số điện thoại)
     * @param phanTrang   giới hạn số kết quả
     * @return các đơn khớp, mới nhất trước
     */
    @Query(LAY_DON_DAY_DU + """
        WHERE s.coSoSan.maCoSo = :maCoSo
          AND (
                LOWER(d.maDatSan) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
             OR LOWER(d.maQRCheckIn) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
             OR LOWER(kh.hoTen) LIKE LOWER(CONCAT('%', :tuKhoa, '%'))
             OR (:soDienThoai <> '' AND kh.soDienThoai LIKE CONCAT('%', :soDienThoai, '%'))
          )
        ORDER BY d.ngayDat DESC, d.gioBatDau DESC
    """)
    List<DonDatSan> traCuu(@Param("maCoSo") String maCoSo,
                           @Param("tuKhoa") String tuKhoa,
                           @Param("soDienThoai") String soDienThoai,
                           Pageable phanTrang);

    /**
     * Lấy một đơn và khóa dòng dữ liệu đến hết giao dịch, dùng khi check-in, thu tiền,
     * trả sân, hủy đơn để hai thao tác cùng lúc không ghi đè nhau.
     *
     * @param maDatSan mã đơn
     * @return đơn nếu có
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM DonDatSan d WHERE d.maDatSan = :maDatSan")
    Optional<DonDatSan> khoaTheoMa(@Param("maDatSan") String maDatSan);

    /**
     * Khung giờ đã có người đặt của một đơn (chỉ lấy các cột cần để kiểm tra trùng lịch).
     */
    interface KhungGioDaDat {

        /** @return mã đơn */
        String getMaDatSan();

        /** @return mã sân */
        String getMaSan();

        /** @return giờ bắt đầu */
        LocalTime getGioBatDau();

        /** @return giờ kết thúc */
        LocalTime getGioKetThuc();

        /**
         * Kiểm tra khung giờ này có trùng với khung [gioBatDau, gioKetThuc) không.
         * Hai khung [a, b) và [c, d) trùng nhau khi a &lt; d và b &gt; c, nên đặt nối tiếp (b = c) không tính là trùng.
         *
         * @param gioBatDau  giờ bắt đầu khung cần kiểm tra
         * @param gioKetThuc giờ kết thúc khung cần kiểm tra
         * @return true nếu trùng
         */
        default boolean trungVoi(LocalTime gioBatDau, LocalTime gioKetThuc) {
            return getGioBatDau().isBefore(gioKetThuc) && getGioKetThuc().isAfter(gioBatDau);
        }
    }

    /**
     * Lấy khung giờ của mọi đơn chưa hủy tại một cơ sở trong một ngày, để kiểm tra trùng lịch.
     * <p>
     * Việc so giờ làm bằng Java ({@link KhungGioDaDat#trungVoi}) thay vì trong câu truy vấn: driver JDBC của
     * SQL Server mặc định gửi tham số giờ dưới dạng datetime (sendTimeAsDatetime=true), so với cột TIME sẽ báo lỗi
     * "The data types time and datetime are incompatible".
     *
     * @param maCoSo mã cơ sở
     * @param ngay   ngày đặt
     * @param daHuy  trạng thái "Đã hủy" (bỏ qua các đơn này)
     * @return khung giờ đã đặt, sắp theo sân rồi giờ bắt đầu
     */
    @Query("""
        SELECT d.maDatSan AS maDatSan,
               d.sanTheThao.maSan AS maSan,
               d.gioBatDau AS gioBatDau,
               d.gioKetThuc AS gioKetThuc
        FROM DonDatSan d
        WHERE d.sanTheThao.coSoSan.maCoSo = :maCoSo
          AND d.ngayDat = :ngay
          AND d.trangThaiDon <> :daHuy
        ORDER BY d.sanTheThao.maSan, d.gioBatDau
    """)
    List<KhungGioDaDat> timKhungGioDaDat(@Param("maCoSo") String maCoSo,
                                         @Param("ngay") LocalDate ngay,
                                         @Param("daHuy") String daHuy);

    /**
     * Lấy các đơn của một sân theo trạng thái (ví dụ: đơn đang sử dụng sân).
     *
     * @param maSan     mã sân
     * @param trangThai trạng thái đơn
     * @return các đơn khớp
     */
    @Query("SELECT d FROM DonDatSan d WHERE d.sanTheThao.maSan = :maSan AND d.trangThaiDon = :trangThai")
    List<DonDatSan> timTheoSanVaTrangThai(@Param("maSan") String maSan, @Param("trangThai") String trangThai);

    /**
     * Lấy các đơn của một sân trong một ngày, thuộc một trong các trạng thái cho trước.
     *
     * @param maSan       mã sân
     * @param ngay        ngày đặt
     * @param dsTrangThai các trạng thái cần lấy
     * @return các đơn khớp, sắp theo giờ bắt đầu
     */
    @Query("""
        SELECT d
        FROM DonDatSan d
        WHERE d.sanTheThao.maSan = :maSan
          AND d.ngayDat = :ngay
          AND d.trangThaiDon IN :dsTrangThai
        ORDER BY d.gioBatDau
    """)
    List<DonDatSan> timTheoSanNgayVaTrangThai(@Param("maSan") String maSan,
                                              @Param("ngay") LocalDate ngay,
                                              @Param("dsTrangThai") Collection<String> dsTrangThai);

    /**
     * Lấy các mã đơn bắt đầu bằng một tiền tố (ví dụ "SHB-20261207-") để sinh mã đơn tiếp theo.
     *
     * @param tienTo tiền tố mã đơn
     * @return các mã đơn khớp
     */
    @Query("SELECT d.maDatSan FROM DonDatSan d WHERE d.maDatSan LIKE CONCAT(:tienTo, '%')")
    List<String> timMaTheoTienTo(@Param("tienTo") String tienTo);
}
