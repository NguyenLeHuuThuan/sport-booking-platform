package com.sportbooking.service.CustomerServices;

import com.sportbooking.dto.CustomerDTOs.DanhSachSanDTO;
import com.sportbooking.model.SanTheThao;
import com.sportbooking.repository.CustomerRepositories.SanTheThaoRepository;
import com.sportbooking.repository.DanhGiaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

/**
 * Service xử lý các nghiệp vụ liên quan đến sân thể thao dành cho phía khách hàng.
 */
@Service
public class SanTheThaoService {

    @Autowired
    private SanTheThaoRepository sanTheThaoRepository;

    @Autowired
    private DanhGiaRepository danhGiaRepository;
    /**
     * Lấy danh sách tất cả sân thể thao và chuyển đổi sang DTO để hiển thị trên trang chủ.
     *
     * @return Danh sách {@link DanhSachSanDTO} chứa thông tin sân đã được chuẩn hóa.
     */
    public List<DanhSachSanDTO> getCourtsForHomePage() {
        List<SanTheThao> courts = sanTheThaoRepository.findAll();
        List<DanhSachSanDTO> dtoList = new ArrayList<>();

        for (SanTheThao court : courts) {
            dtoList.add(convertToHomePageDTO(court));
        }

        return dtoList;
    }

    /**
     * Chuyển đổi một đối tượng entity {@link SanTheThao} sang {@link DanhSachSanDTO}.
     *
     * @param court Đối tượng sân thể thao lấy từ cơ sở dữ liệu.
     * @return Đối tượng {@link DanhSachSanDTO} tương ứng.
     */
    private DanhSachSanDTO convertToHomePageDTO(SanTheThao court) {
        return DanhSachSanDTO.builder()
                .id(court.getMaSan())
                .name(court.getTenSan())
                .sportType(getSportType(court))
                .facilityName(getFacilityName(court))
                .address(buildAddress(court))
                .price(court.getGiaThueThamKhao())
                .status(court.getTrangThai())
                .image(court.getHinhAnh())
                .rating(getAverageRating(court.getMaSan()))
                .reviews(getTotalReivews(court.getMaSan()))
                .amentities(buildAmenities(court))
                .gioMoCua(getOpeningTime(court))
                .gioDongCua(getClosingTime(court))
                .build();
    }

    /**
     * Lấy điểm đánh giá trung bình của sân
     * nếu chưa có đánh giá, trả về 0.0
     * @param maSan
     * @return
     */
    private Double getAverageRating(String maSan){
        Double avg = danhGiaRepository.getAverageRatingByMaSan(maSan);

        if(avg == null) return 0.0;

        return Math.round(avg * 10.0) / 10.0; // làm tròn
    }

    private Integer getTotalReivews(String maSan){
        Integer result = danhGiaRepository.countReviewsByMaSan(maSan);
        return result != null ? result : 0;
    }

    /**
     * Xây dựng danh sách tiện ích hiển thị dạng thẻ (tags) từ mô tả của sân.
     * Nếu sân chưa có mô tả, trả về danh sách tiện ích mặc định.
     *
     * @param court Đối tượng sân thể thao.
     * @return Danh sách chuỗi chứa các tiện ích của sân.
     */
    private List<String> buildAmenities(SanTheThao court) {
        List<String> amenities = new ArrayList<>();

        if (court.getMoTa() != null && !court.getMoTa().isBlank()) {
            amenities.add(court.getMoTa());
        } else {
            amenities.add("Đang cập nhật");
        }

        return amenities;
    }

    /**
     * Ghép chuỗi địa chỉ đầy đủ từ thông tin phường/xã và tỉnh/thành của cơ sở sân.
     *
     * @param court Đối tượng sân thể thao.
     * @return Chuỗi địa chỉ đã định dạng (VD: "Phường Mỹ Đình 1, Thành phố Hà Nội"),
     *         hoặc chuỗi rỗng nếu thiếu thông tin cơ sở/phường xã.
     */
    private String buildAddress(SanTheThao court) {
        if (court.getCoSoSan() == null || court.getCoSoSan().getPhuongXa() == null) {
            return "";
        }

        var px = court.getCoSoSan().getPhuongXa();
        return px.getTinhThanh() != null
                ? px.getTenPhuongXa() + ", " + px.getTinhThanh().getTenTinhThanh()
                : px.getTenPhuongXa();
    }

    /**
     * Lấy tên môn thể thao của sân.
     *
     * @param court Đối tượng sân thể thao.
     * @return Tên môn thể thao, hoặc "Khác" nếu chưa phân loại.
     */
    private String getSportType(SanTheThao court) {
        return court.getLoaiSan() != null ? court.getLoaiSan().getMonTheThao() : "Khác";
    }

    /**
     * Lấy tên cơ sở quản lý sân.
     *
     * @param court Đối tượng sân thể thao.
     * @return Tên cơ sở, hoặc chuỗi rỗng nếu không có thông tin.
     */
    private String getFacilityName(SanTheThao court) {
        return court.getCoSoSan() != null ? court.getCoSoSan().getTenCoSo() : "";
    }

    /**
     * Lấy giờ mở cửa của cơ sở sân.
     *
     * @param court Đối tượng sân thể thao.
     * @return Chuỗi giờ mở cửa, mặc định là "05:00" nếu không có dữ liệu.
     */
    private String getOpeningTime(SanTheThao court) {
        if (court.getCoSoSan() != null && court.getCoSoSan().getGioMoCua() != null) {
            return court.getCoSoSan().getGioMoCua().toString();
        }
        return "05:00";
    }

    /**
     * Lấy giờ đóng cửa của cơ sở sân.
     *
     * @param court Đối tượng sân thể thao.
     * @return Chuỗi giờ đóng cửa, mặc định là "23:00" nếu không có dữ liệu.
     */
    private String getClosingTime(SanTheThao court) {
        if (court.getCoSoSan() != null && court.getCoSoSan().getGioDongCua() != null) {
            return court.getCoSoSan().getGioDongCua().toString();
        }
        return "23:00";
    }
}