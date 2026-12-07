package com.sportbooking.controller.StaffControllers;

import com.sportbooking.dto.StaffDTOs.LoiPhanHoiDTO;
import com.sportbooking.service.StaffServices.NghiepVuNhanVienException;
import org.springframework.core.NestedExceptionUtils;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.LocalDateTime;

/**
 * Chuyển lỗi của các API nhân viên thành JSON có thông báo tiếng Việt.
 * Chỉ áp dụng cho controller trong package StaffControllers, không ảnh hưởng API của phân hệ khác.
 */
@RestControllerAdvice(basePackages = "com.sportbooking.controller.StaffControllers")
public class StaffExceptionHandler {

    /**
     * Lỗi nghiệp vụ (sân trùng lịch, đơn đã hủy...): trả đúng mã HTTP mà service đặt.
     *
     * @param loi lỗi nghiệp vụ
     * @return phản hồi lỗi
     */
    @ExceptionHandler(NghiepVuNhanVienException.class)
    public ResponseEntity<LoiPhanHoiDTO> xuLyLoiNghiepVu(NghiepVuNhanVienException loi) {
        return taoPhanHoi(loi.getTrangThaiHttp(), loi.getMessage());
    }

    /**
     * Dữ liệu gửi lên vi phạm ràng buộc (@NotBlank, @Size...): trả 400 với thông báo của trường đầu tiên.
     *
     * @param loi lỗi kiểm tra dữ liệu
     * @return phản hồi lỗi
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<LoiPhanHoiDTO> xuLyDuLieuKhongHopLe(MethodArgumentNotValidException loi) {
        FieldError truongLoi = loi.getBindingResult().getFieldError();
        String thongBao = truongLoi != null ? truongLoi.getDefaultMessage() : "Dữ liệu gửi lên không hợp lệ";
        return taoPhanHoi(HttpStatus.BAD_REQUEST, thongBao);
    }

    /**
     * JSON sai cú pháp hoặc sai định dạng ngày giờ.
     *
     * @param loi lỗi đọc dữ liệu
     * @return phản hồi lỗi
     */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<LoiPhanHoiDTO> xuLyJsonKhongDocDuoc(HttpMessageNotReadableException loi) {
        return taoPhanHoi(HttpStatus.BAD_REQUEST,
                "Dữ liệu gửi lên không đúng định dạng (ngày: yyyy-MM-dd, giờ: HH:mm)");
    }

    /**
     * Thiếu tham số trên URL hoặc tham số sai kiểu.
     *
     * @param loi lỗi tham số
     * @return phản hồi lỗi
     */
    @ExceptionHandler({MissingServletRequestParameterException.class, MethodArgumentTypeMismatchException.class})
    public ResponseEntity<LoiPhanHoiDTO> xuLyThamSoKhongHopLe(Exception loi) {
        String tenThamSo = loi instanceof MissingServletRequestParameterException thieu
                ? thieu.getParameterName()
                : ((MethodArgumentTypeMismatchException) loi).getName();
        return taoPhanHoi(HttpStatus.BAD_REQUEST,
                "Tham số '" + tenThamSo + "' bị thiếu hoặc sai định dạng (ngày: yyyy-MM-dd, giờ: HH:mm)");
    }

    /**
     * Cơ sở dữ liệu từ chối thao tác (trùng mã do thao tác đồng thời, trigger chặn...).
     * Trả kèm nội dung lỗi gốc, ví dụ thông báo RAISERROR của trigger.
     *
     * @param loi lỗi truy cập dữ liệu
     * @return phản hồi lỗi
     */
    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<LoiPhanHoiDTO> xuLyLoiCoSoDuLieu(DataAccessException loi) {
        Throwable nguyenNhan = NestedExceptionUtils.getMostSpecificCause(loi);
        return taoPhanHoi(HttpStatus.CONFLICT,
                "Cơ sở dữ liệu từ chối thao tác, vui lòng thử lại. Chi tiết: " + nguyenNhan.getMessage());
    }

    /**
     * Tạo phản hồi lỗi chung.
     *
     * @param trangThai mã HTTP
     * @param thongBao  nội dung lỗi
     * @return phản hồi lỗi
     */
    private ResponseEntity<LoiPhanHoiDTO> taoPhanHoi(HttpStatus trangThai, String thongBao) {
        LoiPhanHoiDTO noiDung = LoiPhanHoiDTO.builder()
                .trangThai(trangThai.value())
                .loi(trangThai.getReasonPhrase())
                .thongBao(thongBao)
                .thoiGian(LocalDateTime.now())
                .build();
        return ResponseEntity.status(trangThai).body(noiDung);
    }
}
