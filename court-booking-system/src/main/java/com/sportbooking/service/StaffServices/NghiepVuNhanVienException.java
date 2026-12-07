package com.sportbooking.service.StaffServices;

import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * Lỗi nghiệp vụ của phân hệ Nhân viên (ví dụ: sân đã có người đặt, đơn đã hủy...).
 * Mang theo mã HTTP để controller trả về đúng cho frontend.
 */
@Getter
public class NghiepVuNhanVienException extends RuntimeException {

    /** Mã HTTP trả về cho frontend (400, 403, 404, 409...) */
    private final HttpStatus trangThaiHttp;

    /**
     * Tạo lỗi nghiệp vụ.
     *
     * @param trangThaiHttp mã HTTP trả về
     * @param thongBao      nội dung lỗi hiển thị cho nhân viên (tiếng Việt)
     */
    public NghiepVuNhanVienException(HttpStatus trangThaiHttp, String thongBao) {
        super(thongBao);
        this.trangThaiHttp = trangThaiHttp;
    }
}
