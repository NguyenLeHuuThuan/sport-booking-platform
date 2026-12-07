package com.sportbooking.exception;

import org.springframework.http.HttpStatus;

/**
 * Ngoại lệ nghiệp vụ cho phân hệ Chủ sân (Quản lý cơ sở, sân, bảng giá, voucher, gói thẻ, nhân viên, đánh giá, bài đăng).
 */
public class OwnerException extends RuntimeException {

    private final HttpStatus status;

    public OwnerException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }
}
