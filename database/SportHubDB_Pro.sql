-- =========================================================================================
-- ĐỒ ÁN PHẦN MỀM: HỆ THỐNG ĐẶT LỊCH SÂN THỂ THAO (SPORTHUB / SPORTSLOT)
-- CHUẨN HÓA ĐỒNG BỘ 100% VỚI SƠ ĐỒ ERD (QuanLiLichDatSanTheThao.mdj) & SPRING BOOT JPA
--   + PHẦN 1: Khởi tạo CSDL & 22 Bảng chuẩn hóa (PK, FK, UNIQUE, CHECK, DEFAULT)
--             (Đã chuẩn hóa địa chỉ cơ sở sân: tách bảng TinhThanh & PhuongXa)
--   + PHẦN 2: Dữ liệu mẫu đầy đủ cho toàn bộ 22 bảng (Chuẩn Unicode N'...')
--   + PHẦN 3: Hàm (Function), Thủ tục (Stored Procedure), Trigger & Truy vấn kiểm thử
-- =========================================================================================

USE master;
GO

IF EXISTS (SELECT name FROM sys.databases WHERE name = N'SportHubDB_Pro')
BEGIN
    ALTER DATABASE SportHubDB_Pro SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE SportHubDB_Pro;
END
GO

CREATE DATABASE SportHubDB_Pro;
GO

USE SportHubDB_Pro;
GO

-- =========================================================================================
-- PHẦN 1: CÀI ĐẶT CƠ SỞ DỮ LIỆU & THIẾT LẬP RÀNG BUỘC (22 BẢNG CHUẨN HÓA)
-- =========================================================================================

-- 1. Bảng VaiTro
CREATE TABLE VaiTro (
    MaVaiTro VARCHAR(20) NOT NULL,
    TenVaiTro NVARCHAR(50) NOT NULL,
    MoTa NVARCHAR(255) NULL,
    CONSTRAINT PK_VaiTro PRIMARY KEY (MaVaiTro),
    CONSTRAINT UQ_VaiTro_TenVaiTro UNIQUE (TenVaiTro)
);

-- 2. Bảng TaiKhoan
CREATE TABLE TaiKhoan (
    MaTaiKhoan VARCHAR(20) NOT NULL,
    MaVaiTro VARCHAR(20) NOT NULL,
    TenDangNhap VARCHAR(50) NOT NULL,
    MatKhau VARCHAR(255) NOT NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_TaiKhoan_TrangThai DEFAULT N'Đang mở',
    OTP VARCHAR(10) NULL,
    NgayThamGia DATETIME NOT NULL CONSTRAINT DF_TaiKhoan_NgayThamGia DEFAULT GETDATE(),
    CONSTRAINT PK_TaiKhoan PRIMARY KEY (MaTaiKhoan),
    CONSTRAINT UQ_TaiKhoan_TenDangNhap UNIQUE (TenDangNhap),
    CONSTRAINT FK_TaiKhoan_VaiTro FOREIGN KEY (MaVaiTro) REFERENCES VaiTro(MaVaiTro),
    CONSTRAINT CHK_TaiKhoan_TrangThai CHECK (TrangThai IN (N'Đang mở', N'Đã khóa', N'Chờ kích hoạt'))
);

-- 3. Bảng ThongBao
CREATE TABLE ThongBao (
    MaThongBao VARCHAR(20) NOT NULL,
    MaTaiKhoan VARCHAR(20) NOT NULL,
    TieuDe NVARCHAR(150) NOT NULL,
    NoiDung NVARCHAR(255) NOT NULL,
    ThoiGian DATETIME NOT NULL CONSTRAINT DF_ThongBao_ThoiGian DEFAULT GETDATE(),
    DaDoc BIT NOT NULL CONSTRAINT DF_ThongBao_DaDoc DEFAULT 0,
    CONSTRAINT PK_ThongBao PRIMARY KEY (MaThongBao),
    CONSTRAINT FK_ThongBao_TaiKhoan FOREIGN KEY (MaTaiKhoan) REFERENCES TaiKhoan(MaTaiKhoan)
);

-- 4. Bảng TinNhan
CREATE TABLE TinNhan (
    MaTinNhan VARCHAR(20) NOT NULL,
    MaTaiKhoan_Gui VARCHAR(20) NOT NULL,
    MaTaiKhoan_Nhan VARCHAR(20) NOT NULL,
    NoiDung NVARCHAR(MAX) NOT NULL,
    TepDinhKem VARCHAR(255) NULL,
    ThoiGianGui DATETIME NOT NULL CONSTRAINT DF_TinNhan_ThoiGianGui DEFAULT GETDATE(),
    TrangThaiDoc BIT NOT NULL CONSTRAINT DF_TinNhan_TrangThaiDoc DEFAULT 0,
    CONSTRAINT PK_TinNhan PRIMARY KEY (MaTinNhan),
    CONSTRAINT FK_TinNhan_TaiKhoanGui FOREIGN KEY (MaTaiKhoan_Gui) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_TinNhan_TaiKhoanNhan FOREIGN KEY (MaTaiKhoan_Nhan) REFERENCES TaiKhoan(MaTaiKhoan)
);

-- 5. Bảng KhachHang
CREATE TABLE KhachHang (
    MaKhachHang VARCHAR(20) NOT NULL,
    MaTaiKhoan VARCHAR(20) NOT NULL,
    HoTen NVARCHAR(100) NOT NULL,
    BietDanh NVARCHAR(50) NULL,
    SoDienThoai VARCHAR(15) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    MonTheThaoYeuThich NVARCHAR(100) NULL,
    TrinhDoKyThuat NVARCHAR(100) NULL,
    DiemUyTin DECIMAL(3,1) NOT NULL CONSTRAINT DF_KhachHang_DiemUyTin DEFAULT 99.9,
    AnhDaiDien VARCHAR(255) NULL,
    CONSTRAINT PK_KhachHang PRIMARY KEY (MaKhachHang),
    CONSTRAINT UQ_KhachHang_MaTaiKhoan UNIQUE (MaTaiKhoan),
    CONSTRAINT UQ_KhachHang_SoDienThoai UNIQUE (SoDienThoai),
    CONSTRAINT UQ_KhachHang_Email UNIQUE (Email),
    CONSTRAINT FK_KhachHang_TaiKhoan FOREIGN KEY (MaTaiKhoan) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT CHK_KhachHang_DiemUyTin CHECK (DiemUyTin BETWEEN 0.0 AND 99.9)
);

-- 6. Bảng ChuSan
CREATE TABLE ChuSan (
    MaChuSan VARCHAR(20) NOT NULL,
    MaTaiKhoan VARCHAR(20) NOT NULL,
    HoTen NVARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_ChuSan_TrangThai DEFAULT N'Đang hoạt động',
    CONSTRAINT PK_ChuSan PRIMARY KEY (MaChuSan),
    CONSTRAINT UQ_ChuSan_MaTaiKhoan UNIQUE (MaTaiKhoan),
    CONSTRAINT UQ_ChuSan_Email UNIQUE (Email),
    CONSTRAINT FK_ChuSan_TaiKhoan FOREIGN KEY (MaTaiKhoan) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT CHK_ChuSan_TrangThai CHECK (TrangThai IN (N'Đang hoạt động', N'Tạm ngưng', N'Đã khóa'))
);

-- 7. Bảng TinhThanh (Tỉnh / Thành phố)
CREATE TABLE TinhThanh (
    MaTinhThanh VARCHAR(20) NOT NULL,
    TenTinhThanh NVARCHAR(100) NOT NULL,
    LoaiDonVi NVARCHAR(50) NOT NULL CONSTRAINT DF_TinhThanh_LoaiDonVi DEFAULT N'Tỉnh',
    CONSTRAINT PK_TinhThanh PRIMARY KEY (MaTinhThanh),
    CONSTRAINT UQ_TinhThanh_TenTinhThanh UNIQUE (TenTinhThanh),
    CONSTRAINT CHK_TinhThanh_LoaiDonVi CHECK (LoaiDonVi IN (N'Tỉnh', N'Thành phố trực thuộc TW'))
);

-- 8. Bảng PhuongXa (Phường / Xã thuộc Tỉnh / Thành phố)
CREATE TABLE PhuongXa (
    MaPhuongXa VARCHAR(20) NOT NULL,
    MaTinhThanh VARCHAR(20) NOT NULL,
    TenPhuongXa NVARCHAR(100) NOT NULL,
    CONSTRAINT PK_PhuongXa PRIMARY KEY (MaPhuongXa),
    CONSTRAINT FK_PhuongXa_TinhThanh FOREIGN KEY (MaTinhThanh) REFERENCES TinhThanh(MaTinhThanh),
    CONSTRAINT UQ_PhuongXa_TenTrongTinh UNIQUE (MaTinhThanh, TenPhuongXa)
);

-- 9. Bảng CoSoSan (Tham chiếu địa chỉ chuẩn hóa qua MaPhuongXa -> TinhThanh)
CREATE TABLE CoSoSan (
    MaCoSo VARCHAR(20) NOT NULL,
    MaChuSan VARCHAR(20) NOT NULL,
    MaAdmin_Duyet VARCHAR(20) NULL,
    MaPhuongXa VARCHAR(20) NOT NULL,
    TenCoSo NVARCHAR(150) NOT NULL,
    DiaChiChiTiet NVARCHAR(255) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL,
    GiayPhepKinhDoanh VARCHAR(255) NULL,
    GioMoCua TIME NOT NULL CONSTRAINT DF_CoSoSan_GioMoCua DEFAULT '05:00:00',
    GioDongCua TIME NOT NULL CONSTRAINT DF_CoSoSan_GioDongCua DEFAULT '23:00:00',
    HinhAnh VARCHAR(255) NULL,
    TrangThaiDuyet NVARCHAR(50) NOT NULL CONSTRAINT DF_CoSoSan_TrangThaiDuyet DEFAULT N'Chờ duyệt',
    LyDoTuChoi NVARCHAR(255) NULL,
    CONSTRAINT PK_CoSoSan PRIMARY KEY (MaCoSo),
    CONSTRAINT FK_CoSoSan_ChuSan FOREIGN KEY (MaChuSan) REFERENCES ChuSan(MaChuSan),
    CONSTRAINT FK_CoSoSan_AdminDuyet FOREIGN KEY (MaAdmin_Duyet) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_CoSoSan_PhuongXa FOREIGN KEY (MaPhuongXa) REFERENCES PhuongXa(MaPhuongXa),
    CONSTRAINT CHK_CoSoSan_GioHoatDong CHECK (GioDongCua > GioMoCua),
    CONSTRAINT CHK_CoSoSan_TrangThaiDuyet CHECK (TrangThaiDuyet IN (N'Chờ duyệt', N'Đã duyệt', N'Từ chối', N'Tạm ngưng'))
);

-- 10. Bảng NhanVien
CREATE TABLE NhanVien (
    MaNhanVien VARCHAR(20) NOT NULL,
    MaTaiKhoan VARCHAR(20) NOT NULL,
    MaCoSo VARCHAR(20) NOT NULL,
    HoTen NVARCHAR(100) NOT NULL,
    SoDienThoai VARCHAR(15) NOT NULL,
    Email VARCHAR(100) NOT NULL,
    CaTruc NVARCHAR(50) NOT NULL,
    PhanQuyen NVARCHAR(100) NOT NULL CONSTRAINT DF_NhanVien_PhanQuyen DEFAULT N'Lễ tân điều phối',
    CONSTRAINT PK_NhanVien PRIMARY KEY (MaNhanVien),
    CONSTRAINT UQ_NhanVien_MaTaiKhoan UNIQUE (MaTaiKhoan),
    CONSTRAINT FK_NhanVien_TaiKhoan FOREIGN KEY (MaTaiKhoan) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_NhanVien_CoSoSan FOREIGN KEY (MaCoSo) REFERENCES CoSoSan(MaCoSo)
);

-- 11. Bảng LoaiSan
CREATE TABLE LoaiSan (
    MaLoaiSan VARCHAR(20) NOT NULL,
    TenLoai NVARCHAR(100) NOT NULL,
    MonTheThao NVARCHAR(50) NOT NULL,
    MoTa NVARCHAR(255) NULL,
    CONSTRAINT PK_LoaiSan PRIMARY KEY (MaLoaiSan)
);

-- 12. Bảng SanTheThao
CREATE TABLE SanTheThao (
    MaSan VARCHAR(20) NOT NULL,
    MaCoSo VARCHAR(20) NOT NULL,
    MaLoaiSan VARCHAR(20) NOT NULL,
    TenSan NVARCHAR(100) NOT NULL,
    GiaThueThamKhao DECIMAL(18,2) NOT NULL,
    MoTa NVARCHAR(255) NULL,
    HinhAnh VARCHAR(255) NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_SanTheThao_TrangThai DEFAULT N'Trống',
    CONSTRAINT PK_SanTheThao PRIMARY KEY (MaSan),
    CONSTRAINT FK_SanTheThao_CoSoSan FOREIGN KEY (MaCoSo) REFERENCES CoSoSan(MaCoSo),
    CONSTRAINT FK_SanTheThao_LoaiSan FOREIGN KEY (MaLoaiSan) REFERENCES LoaiSan(MaLoaiSan),
    CONSTRAINT CHK_SanTheThao_Gia CHECK (GiaThueThamKhao >= 0),
    CONSTRAINT CHK_SanTheThao_TrangThai CHECK (TrangThai IN (N'Trống', N'Đang sử dụng', N'Bảo trì'))
);

-- 13. Bảng BangGiaKhungGio
CREATE TABLE BangGiaKhungGio (
    MaKhungGio VARCHAR(20) NOT NULL,
    MaSan VARCHAR(20) NOT NULL,
    GioBatDau TIME NOT NULL,
    GioKetThuc TIME NOT NULL,
    LoaiKhungGio NVARCHAR(50) NOT NULL CONSTRAINT DF_BangGia_LoaiKhungGio DEFAULT N'Ngày thường',
    DonGia DECIMAL(18,2) NOT NULL,
    CONSTRAINT PK_BangGiaKhungGio PRIMARY KEY (MaKhungGio),
    CONSTRAINT FK_BangGia_SanTheThao FOREIGN KEY (MaSan) REFERENCES SanTheThao(MaSan),
    CONSTRAINT CHK_BangGia_KhungGio CHECK (GioKetThuc > GioBatDau),
    CONSTRAINT CHK_BangGia_DonGia CHECK (DonGia >= 0),
    CONSTRAINT CHK_BangGia_LoaiKhungGio CHECK (LoaiKhungGio IN (N'Ngày thường', N'Giờ vàng', N'Cuối tuần', N'Ngày lễ'))
);

-- 14. Bảng GoiTheThanhVien
CREATE TABLE GoiTheThanhVien (
    MaGoiThe VARCHAR(20) NOT NULL,
    MaCoSo VARCHAR(20) NOT NULL,
    TenGoi NVARCHAR(100) NOT NULL,
    HangThe NVARCHAR(50) NOT NULL,
    GiaGoi DECIMAL(18,2) NOT NULL,
    ThoiHanNgay INT NOT NULL,
    PhanTramGiam INT NOT NULL CONSTRAINT DF_GoiThe_PhanTramGiam DEFAULT 10,
    MoTaDacQuyen NVARCHAR(MAX) NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_GoiThe_TrangThai DEFAULT N'Đang mở bán',
    CONSTRAINT PK_GoiTheThanhVien PRIMARY KEY (MaGoiThe),
    CONSTRAINT FK_GoiThe_CoSoSan FOREIGN KEY (MaCoSo) REFERENCES CoSoSan(MaCoSo),
    CONSTRAINT CHK_GoiThe_GiaGoi CHECK (GiaGoi >= 0),
    CONSTRAINT CHK_GoiThe_ThoiHan CHECK (ThoiHanNgay > 0),
    CONSTRAINT CHK_GoiThe_PhanTram CHECK (PhanTramGiam BETWEEN 1 AND 50),
    CONSTRAINT CHK_GoiThe_TrangThai CHECK (TrangThai IN (N'Đang mở bán', N'Ngừng phát hành'))
);

-- 15. Bảng TheThanhVien
CREATE TABLE TheThanhVien (
    MaThe VARCHAR(20) NOT NULL,
    MaKhachHang VARCHAR(20) NOT NULL,
    MaGoiThe VARCHAR(20) NOT NULL,
    NgayKichHoat DATE NOT NULL CONSTRAINT DF_TheTV_NgayKichHoat DEFAULT CAST(GETDATE() AS DATE),
    NgayHetHan DATE NOT NULL,
    DiemTichLuy INT NOT NULL CONSTRAINT DF_TheTV_DiemTichLuy DEFAULT 0,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_TheTV_TrangThai DEFAULT N'Đang hoạt động',
    CONSTRAINT PK_TheThanhVien PRIMARY KEY (MaThe),
    CONSTRAINT FK_TheTV_KhachHang FOREIGN KEY (MaKhachHang) REFERENCES KhachHang(MaKhachHang),
    CONSTRAINT FK_TheTV_GoiThe FOREIGN KEY (MaGoiThe) REFERENCES GoiTheThanhVien(MaGoiThe),
    CONSTRAINT CHK_TheTV_NgayHetHan CHECK (NgayHetHan > NgayKichHoat),
    CONSTRAINT CHK_TheTV_DiemTichLuy CHECK (DiemTichLuy >= 0),
    CONSTRAINT CHK_TheTV_TrangThai CHECK (TrangThai IN (N'Đang hoạt động', N'Hết hạn', N'Đã khóa'))
);

-- 16. Bảng KhuyenMai
CREATE TABLE KhuyenMai (
    MaKhuyenMai VARCHAR(20) NOT NULL,
    MaCoSo VARCHAR(20) NULL,
    MaTaiKhoan_Tao VARCHAR(20) NOT NULL,
    MaCode VARCHAR(50) NOT NULL,
    TenChuongTrinh NVARCHAR(100) NOT NULL,
    PhamViApDung NVARCHAR(50) NOT NULL CONSTRAINT DF_KhuyenMai_PhamVi DEFAULT N'Theo cơ sở',
    LoaiGiamGia NVARCHAR(50) NOT NULL CONSTRAINT DF_KhuyenMai_LoaiGiam DEFAULT N'Tiền mặt',
    GiaTriGiam DECIMAL(18,2) NOT NULL,
    GiamToiDa DECIMAL(18,2) NULL,
    DonToiThieu DECIMAL(18,2) NOT NULL CONSTRAINT DF_KhuyenMai_DonToiThieu DEFAULT 0,
    NgayBatDau DATE NOT NULL,
    NgayKetThuc DATE NOT NULL,
    SoLuotToiDa INT NOT NULL CONSTRAINT DF_KhuyenMai_SoLuotToiDa DEFAULT 100,
    SoLuotDaDung INT NOT NULL CONSTRAINT DF_KhuyenMai_SoLuotDaDung DEFAULT 0,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_KhuyenMai_TrangThai DEFAULT N'Đang áp dụng',
    CONSTRAINT PK_KhuyenMai PRIMARY KEY (MaKhuyenMai),
    CONSTRAINT UQ_KhuyenMai_MaCode UNIQUE (MaCode),
    CONSTRAINT FK_KhuyenMai_CoSoSan FOREIGN KEY (MaCoSo) REFERENCES CoSoSan(MaCoSo),
    CONSTRAINT FK_KhuyenMai_TaiKhoanTao FOREIGN KEY (MaTaiKhoan_Tao) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT CHK_KhuyenMai_GiaTriGiam CHECK (GiaTriGiam > 0),
    CONSTRAINT CHK_KhuyenMai_SoLuot CHECK (SoLuotToiDa >= SoLuotDaDung AND SoLuotDaDung >= 0),
    CONSTRAINT CHK_KhuyenMai_ThoiHan CHECK (NgayKetThuc >= NgayBatDau),
    CONSTRAINT CHK_KhuyenMai_LoaiGiam CHECK (LoaiGiamGia IN (N'Tiền mặt', N'Phần trăm')),
    CONSTRAINT CHK_KhuyenMai_TrangThai CHECK (TrangThai IN (N'Đang áp dụng', N'Hết lượt', N'Hết hạn', N'Tạm dừng'))
);

-- 17. Bảng DonDatSan
CREATE TABLE DonDatSan (
    MaDatSan VARCHAR(20) NOT NULL,
    MaKhachHang VARCHAR(20) NOT NULL,
    MaNhanVien_Tao VARCHAR(20) NULL,
    MaSan VARCHAR(20) NOT NULL,
    MaKhuyenMai VARCHAR(20) NULL,
    MaThe VARCHAR(20) NULL,
    NgayDat DATE NOT NULL,
    GioBatDau TIME NOT NULL,
    GioKetThuc TIME NOT NULL,
    ThoiGianHetHanGiuCho DATETIME NULL,
    MaQRCheckIn VARCHAR(100) NULL,
    GioCheckIn DATETIME NULL,
    GioCheckOut DATETIME NULL,
    TongTienGoc DECIMAL(18,2) NOT NULL,
    TienGiamGia DECIMAL(18,2) NOT NULL CONSTRAINT DF_DonDatSan_TienGiamGia DEFAULT 0,
    TongThanhToan DECIMAL(18,2) NOT NULL,
    GhiChu NVARCHAR(255) NULL,
    TrangThaiDon NVARCHAR(50) NOT NULL CONSTRAINT DF_DonDatSan_TrangThai DEFAULT N'Chờ thanh toán',
    LyDoHuy NVARCHAR(255) NULL,
    CONSTRAINT PK_DonDatSan PRIMARY KEY (MaDatSan),
    CONSTRAINT FK_DonDatSan_KhachHang FOREIGN KEY (MaKhachHang) REFERENCES KhachHang(MaKhachHang),
    CONSTRAINT FK_DonDatSan_NhanVien FOREIGN KEY (MaNhanVien_Tao) REFERENCES NhanVien(MaNhanVien),
    CONSTRAINT FK_DonDatSan_SanTheThao FOREIGN KEY (MaSan) REFERENCES SanTheThao(MaSan),
    CONSTRAINT FK_DonDatSan_KhuyenMai FOREIGN KEY (MaKhuyenMai) REFERENCES KhuyenMai(MaKhuyenMai),
    CONSTRAINT FK_DonDatSan_TheThanhVien FOREIGN KEY (MaThe) REFERENCES TheThanhVien(MaThe),
    CONSTRAINT CHK_DonDatSan_Gio CHECK (GioKetThuc > GioBatDau),
    CONSTRAINT CHK_DonDatSan_Tien CHECK (TongTienGoc >= 0 AND TienGiamGia >= 0 AND TongThanhToan >= 0),
    CONSTRAINT CHK_DonDatSan_TrangThai CHECK (TrangThaiDon IN (N'Chờ thanh toán', N'Chờ thanh toán tại quầy', N'Đã thanh toán', N'Đang sử dụng', N'Đã hoàn thành', N'Đã hủy'))
);

-- 18. Bảng HoaDon
CREATE TABLE HoaDon (
    MaHoaDon VARCHAR(20) NOT NULL,
    MaDatSan VARCHAR(20) NOT NULL,
    TongTien DECIMAL(18,2) NOT NULL,
    PhuongThucTT NVARCHAR(50) NOT NULL,
    MaGiaoDich VARCHAR(100) NULL,
    NgayThanhToan DATETIME NULL,
    TrangThaiTT NVARCHAR(50) NOT NULL CONSTRAINT DF_HoaDon_TrangThaiTT DEFAULT N'Chờ thanh toán',
    CONSTRAINT PK_HoaDon PRIMARY KEY (MaHoaDon),
    CONSTRAINT UQ_HoaDon_MaDatSan UNIQUE (MaDatSan),
    CONSTRAINT FK_HoaDon_DonDatSan FOREIGN KEY (MaDatSan) REFERENCES DonDatSan(MaDatSan),
    CONSTRAINT CHK_HoaDon_TongTien CHECK (TongTien >= 0),
    CONSTRAINT CHK_HoaDon_TrangThaiTT CHECK (TrangThaiTT IN (N'Chờ thanh toán', N'Đã thanh toán', N'Đã hoàn tiền'))
);

-- 19. Bảng DanhGia
CREATE TABLE DanhGia (
    MaDanhGia VARCHAR(20) NOT NULL,
    MaDatSan VARCHAR(20) NOT NULL,
    MaKhachHang VARCHAR(20) NOT NULL,
    MaSan VARCHAR(20) NOT NULL,
    SoSao INT NOT NULL,
    NoiDung NVARCHAR(255) NULL,
    HinhAnh VARCHAR(255) NULL,
    NgayDanhGia DATETIME NOT NULL CONSTRAINT DF_DanhGia_Ngay DEFAULT GETDATE(),
    PhanHoiChuSan NVARCHAR(255) NULL,
    NgayPhanHoi DATETIME NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_DanhGia_TrangThai DEFAULT N'Hiển thị',
    CONSTRAINT PK_DanhGia PRIMARY KEY (MaDanhGia),
    CONSTRAINT UQ_DanhGia_MaDatSan UNIQUE (MaDatSan),
    CONSTRAINT FK_DanhGia_DonDatSan FOREIGN KEY (MaDatSan) REFERENCES DonDatSan(MaDatSan),
    CONSTRAINT FK_DanhGia_KhachHang FOREIGN KEY (MaKhachHang) REFERENCES KhachHang(MaKhachHang),
    CONSTRAINT FK_DanhGia_SanTheThao FOREIGN KEY (MaSan) REFERENCES SanTheThao(MaSan),
    CONSTRAINT CHK_DanhGia_SoSao CHECK (SoSao BETWEEN 1 AND 5),
    CONSTRAINT CHK_DanhGia_TrangThai CHECK (TrangThai IN (N'Hiển thị', N'Đã ẩn'))
);

-- 20. Bảng BaiDangCongDong
CREATE TABLE BaiDangCongDong (
    MaBaiDang VARCHAR(20) NOT NULL,
    MaTaiKhoan_Dang VARCHAR(20) NOT NULL,
    MaDatSan VARCHAR(20) NULL,
    LoaiBaiDang NVARCHAR(50) NOT NULL CONSTRAINT DF_BaiDang_Loai DEFAULT N'Tìm đối giao lưu',
    TieuDe NVARCHAR(200) NOT NULL,
    MonTheThao NVARCHAR(50) NOT NULL,
    TrinhDoMongMuon NVARCHAR(100) NULL,
    SoLuongCanTuyen INT NOT NULL CONSTRAINT DF_BaiDang_SoLuong DEFAULT 2,
    MucChiaSeChiPhi NVARCHAR(100) NULL,
    NoiDung NVARCHAR(MAX) NULL,
    HinhAnh VARCHAR(255) NULL,
    NgayDang DATETIME NOT NULL CONSTRAINT DF_BaiDang_NgayDang DEFAULT GETDATE(),
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_BaiDang_TrangThai DEFAULT N'Đang tìm đối',
    CONSTRAINT PK_BaiDangCongDong PRIMARY KEY (MaBaiDang),
    CONSTRAINT FK_BaiDang_TaiKhoan FOREIGN KEY (MaTaiKhoan_Dang) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_BaiDang_DonDatSan FOREIGN KEY (MaDatSan) REFERENCES DonDatSan(MaDatSan),
    CONSTRAINT CHK_BaiDang_SoLuong CHECK (SoLuongCanTuyen > 0),
    CONSTRAINT CHK_BaiDang_TrangThai CHECK (TrangThai IN (N'Đang tìm đối', N'Đã đủ người', N'Đã hủy', N'Bị khóa'))
);

-- 21. Bảng YeuCauGhepTran
CREATE TABLE YeuCauGhepTran (
    MaYeuCau VARCHAR(20) NOT NULL,
    MaBaiDang VARCHAR(20) NOT NULL,
    MaKhachHang VARCHAR(20) NOT NULL,
    LoiNhan NVARCHAR(255) NULL,
    ThoiGianGui DATETIME NOT NULL CONSTRAINT DF_YeuCau_ThoiGian DEFAULT GETDATE(),
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_YeuCau_TrangThai DEFAULT N'Chờ duyệt',
    CONSTRAINT PK_YeuCauGhepTran PRIMARY KEY (MaYeuCau),
    CONSTRAINT FK_YeuCau_BaiDang FOREIGN KEY (MaBaiDang) REFERENCES BaiDangCongDong(MaBaiDang),
    CONSTRAINT FK_YeuCau_KhachHang FOREIGN KEY (MaKhachHang) REFERENCES KhachHang(MaKhachHang),
    CONSTRAINT CHK_YeuCau_TrangThai CHECK (TrangThai IN (N'Chờ duyệt', N'Đã chấp nhận', N'Từ chối', N'Đã hủy'))
);

-- 22. Bảng BaoCaoViPham
CREATE TABLE BaoCaoViPham (
    MaBaoCao VARCHAR(20) NOT NULL,
    MaBaiDang VARCHAR(20) NOT NULL,
    MaTaiKhoan_BaoCao VARCHAR(20) NOT NULL,
    MaAdmin_XuLy VARCHAR(20) NULL,
    LyDoViPham NVARCHAR(100) NOT NULL,
    MoTaChiTiet NVARCHAR(255) NULL,
    BangChungHinhAnh VARCHAR(255) NULL,
    HuongXuLy NVARCHAR(100) NULL,
    TrangThai NVARCHAR(50) NOT NULL CONSTRAINT DF_BaoCao_TrangThai DEFAULT N'Chờ xử lý',
    CONSTRAINT PK_BaoCaoViPham PRIMARY KEY (MaBaoCao),
    CONSTRAINT FK_BaoCao_BaiDang FOREIGN KEY (MaBaiDang) REFERENCES BaiDangCongDong(MaBaiDang),
    CONSTRAINT FK_BaoCao_TaiKhoanBaoCao FOREIGN KEY (MaTaiKhoan_BaoCao) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT FK_BaoCao_AdminXuLy FOREIGN KEY (MaAdmin_XuLy) REFERENCES TaiKhoan(MaTaiKhoan),
    CONSTRAINT CHK_BaoCao_TrangThai CHECK (TrangThai IN (N'Chờ xử lý', N'Đã xử lý', N'Bỏ qua'))
);
GO


-- =========================================================================================
-- PHẦN 2: NHẬP LIỆU ĐẦY ĐỦ CHO TOÀN BỘ 22 BẢNG (CHUẨN UNICODE)
-- =========================================================================================

-- 1. VaiTro (4 vai trò chuẩn hệ thống)
INSERT INTO VaiTro (MaVaiTro, TenVaiTro, MoTa) VALUES
('VT_ADMIN', N'Quản trị viên', N'Quản trị nền tảng SportSlot, duyệt cơ sở sân và kiểm duyệt nội dung'),
('VT_CHUSAN', N'Chủ sân', N'Chủ đầu tư quản lý cụm sân, cấu hình khung giờ giá, gói thẻ và khuyến mãi'),
('VT_NHANVIEN', N'Nhân viên', N'Nhân viên lễ tân điều phối lịch sân, check-in/out và hỗ trợ khách hàng'),
('VT_KHACHHANG', N'Khách hàng', N'Người chơi đặt sân trực tuyến, dùng thẻ thành viên và ghép trận cộng đồng');

-- 2. TaiKhoan (12 tài khoản)
INSERT INTO TaiKhoan (MaTaiKhoan, MaVaiTro, TenDangNhap, MatKhau, TrangThai, OTP, NgayThamGia) VALUES
('ADMIN-001', 'VT_ADMIN', 'admin@sportslot.vn', 'hash_admin_123', N'Đang mở', NULL, '2026-01-01 08:00:00'),
('OWN-101', 'VT_CHUSAN', 'chusan@sportslot.vn', 'hash_owner_123', N'Đang mở', NULL, '2026-01-15 09:00:00'),
('OWN-102', 'VT_CHUSAN', 'duongminhduc@clb.vn', 'hash_owner_456', N'Đang mở', NULL, '2026-02-10 10:00:00'),
('OWN-103', 'VT_CHUSAN', 'phamgia@danangsport.vn', 'hash_owner_789', N'Đang mở', NULL, '2026-02-20 11:00:00'),
('STF-8824', 'VT_NHANVIEN', 'nhanvien@sportslot.vn', 'hash_staff_123', N'Đang mở', NULL, '2026-03-01 08:00:00'),
('STF-8825', 'VT_NHANVIEN', 'ngoc.tran@sportslot.vn', 'hash_staff_456', N'Đang mở', NULL, '2026-03-05 08:00:00'),
('STF-8826', 'VT_NHANVIEN', 'hung.le@sportslot.vn', 'hash_staff_789', N'Đang mở', NULL, '2026-03-12 08:00:00'),
('USR-9001', 'VT_KHACHHANG', 'minhanh@example.com', 'hash_user_123', N'Đang mở', NULL, '2026-04-10 14:20:00'),
('USR-9002', 'VT_KHACHHANG', 'tranquocbao@email.com', 'hash_user_234', N'Đang mở', NULL, '2026-05-12 16:00:00'),
('USR-9003', 'VT_KHACHHANG', 'lethutrang@email.com', 'hash_user_345', N'Đang mở', NULL, '2026-06-01 18:30:00'),
('USR-9004', 'VT_KHACHHANG', 'hoangnam.dn@email.com', 'hash_user_567', N'Đang mở', NULL, '2026-07-15 09:15:00'),
('USR-4412', 'VT_KHACHHANG', 'ducminh.vu95@yahoo.com', 'hash_user_999', N'Đã khóa', NULL, '2026-08-05 11:00:00');

-- 3. ThongBao
INSERT INTO ThongBao (MaThongBao, MaTaiKhoan, TieuDe, NoiDung, ThoiGian, DaDoc) VALUES
('TB-001', 'USR-9001', N'Đặt sân thành công', N'Đơn SHB-20261025-089 tại Sân Bóng 7 - A1 đã được xác nhận.', '2026-10-25 18:15:00', 1),
('TB-002', 'USR-9002', N'Yêu cầu ghép trận được duyệt', N'Chủ kèo Minh Leo (#10) đã chấp nhận yêu cầu tham gia trận đấu của bạn.', '2026-10-24 20:00:00', 0),
('TB-003', 'OWN-103', N'Hồ sơ cơ sở sân mới đang chờ duyệt', N'Cơ sở CLB Pickleball Sông Hàn View đã gửi hồ sơ lên hệ thống Admin.', '2026-10-26 09:30:00', 0),
('TB-004', 'ADMIN-001', N'Báo cáo vi phạm cộng đồng mới', N'Có 1 báo cáo vi phạm cần kiểm duyệt tại bài đăng BD-104.', '2026-10-27 10:15:00', 0);

-- 4. TinNhan (Chat giữa Khách hàng, Nhân viên, Chủ sân, Admin)
INSERT INTO TinNhan (MaTinNhan, MaTaiKhoan_Gui, MaTaiKhoan_Nhan, NoiDung, TepDinhKem, ThoiGianGui, TrangThaiDoc) VALUES
('MSG-001', 'USR-9001', 'STF-8824', N'Chào bạn, tối nay sân A1 có hỗ trợ mượn bóng thi đấu không ạ?', NULL, '2026-10-25 16:00:00', 1),
('MSG-002', 'STF-8824', 'USR-9001', N'Dạ có anh Minh nhé, quầy lễ tân chuẩn bị sẵn bóng và áo bib miễn phí cho team mình ạ.', NULL, '2026-10-25 16:02:00', 1),
('MSG-003', 'USR-9002', 'USR-9001', N'Tối Chủ Nhật team mình còn slot đá cánh trái không ông ơi?', NULL, '2026-10-24 19:45:00', 1),
('MSG-004', 'OWN-103', 'ADMIN-001', N'Nhờ Admin kiểm tra giúp hồ sơ giấy phép kinh doanh của CLB Pickleball Sông Hàn View ạ.', 'gpkd_songhan.pdf', '2026-10-26 09:35:00', 0);

-- 5. KhachHang
INSERT INTO KhachHang (MaKhachHang, MaTaiKhoan, HoTen, BietDanh, SoDienThoai, Email, MonTheThaoYeuThich, TrinhDoKyThuat, DiemUyTin, AnhDaiDien) VALUES
('KH001', 'USR-9001', N'Nguyễn Văn Minh', N'Minh Leo (#10)', '0988123456', 'minhanh@example.com', N'Bóng đá sân 7, Cầu lông, Pickleball', N'Trung bình khá', 99.9, 'avatar_minh.jpg'),
('KH002', 'USR-9002', N'Trần Quốc Bảo', N'Bảo Smash', '0912345678', 'tranquocbao@email.com', N'Cầu lông, Pickleball', N'Khá giỏi', 95.0, 'avatar_bao.jpg'),
('KH003', 'USR-9003', N'Lê Thu Trang', N'Trang Badminton', '0977892301', 'lethutrang@email.com', N'Cầu lông, Tennis', N'Mới chơi', 98.5, 'avatar_trang.jpg'),
('KH004', 'USR-9004', N'Phạm Hoàng Nam', N'Nam Striker', '0905112233', 'hoangnam.dn@email.com', N'Bóng đá sân 5, Bóng đá sân 7', N'Bán chuyên', 97.0, 'avatar_nam.jpg'),
('KH005', 'USR-4412', N'Vũ Đức Minh', N'Minh Vũ', '0935999888', 'ducminh.vu95@yahoo.com', N'Bóng đá', N'Trung bình', 40.0, 'avatar_ducminh.jpg');

-- 6. ChuSan
INSERT INTO ChuSan (MaChuSan, MaTaiKhoan, HoTen, SoDienThoai, Email, TrangThai) VALUES
('CS001', 'OWN-101', N'Lê Hoàng Nam', '0909111222', 'chusan@sportslot.vn', N'Đang hoạt động'),
('CS002', 'OWN-102', N'Dương Minh Đức', '0909333444', 'duongminhduc@clb.vn', N'Đang hoạt động'),
('CS003', 'OWN-103', N'Phạm Gia Hưng', '0905666777', 'phamgia@danangsport.vn', N'Đang hoạt động');

-- 7. TinhThanh
INSERT INTO TinhThanh (MaTinhThanh, TenTinhThanh, LoaiDonVi) VALUES
('TT-HN', N'Thành phố Hà Nội', N'Thành phố trực thuộc TW'),
('TT-DN', N'Thành phố Đà Nẵng', N'Thành phố trực thuộc TW'),
('TT-HCM', N'Thành phố Hồ Chí Minh', N'Thành phố trực thuộc TW');

-- 8. PhuongXa
INSERT INTO PhuongXa (MaPhuongXa, MaTinhThanh, TenPhuongXa) VALUES
('PX-MYDINH1', 'TT-HN', N'Phường Mỹ Đình 1'),
('PX-DICHVONG', 'TT-HN', N'Phường Dịch Vọng'),
('PX-HOACUONG', 'TT-DN', N'Phường Hòa Cường Nam'),
('PX-HAICHAU', 'TT-DN', N'Phường Hải Châu'),
('PX-BENTHANH', 'TT-HCM', N'Phường Bến Thành');

-- 9. CoSoSan
INSERT INTO CoSoSan (MaCoSo, MaChuSan, MaAdmin_Duyet, MaPhuongXa, TenCoSo, DiaChiChiTiet, SoDienThoai, GiayPhepKinhDoanh, GioMoCua, GioDongCua, HinhAnh, TrangThaiDuyet, LyDoTuChoi) VALUES
('AS-MYDINH-01', 'CS001', 'ADMIN-001', 'PX-MYDINH1', N'Sân Vận Động & Bóng Đá Mini A-Sport', N'Đường Lê Đức Thọ', '0243888999', 'GPKD-0101234567.pdf', '05:00:00', '23:30:00', 'coso_asport.jpg', N'Đã duyệt', NULL),
('CLB-CAULONG-02', 'CS002', 'ADMIN-001', 'PX-DICHVONG', N'Tổ Hợp Cầu Lông & Pickleball Thăng Long', N'120 Nguyễn Phong Sắc', '0243777666', 'GPKD-0107654321.pdf', '05:30:00', '22:30:00', 'coso_thanglong.jpg', N'Đã duyệt', NULL),
('DN-SPORT-03', 'CS003', 'ADMIN-001', 'PX-HOACUONG', N'Khu Liên Hợp Thể Thao Tuyên Sơn Sport', N'Đường 2 Tháng 9', '0236355544', 'GPKD-0401122334.pdf', '05:00:00', '23:00:00', 'coso_tuyenson.jpg', N'Đã duyệt', NULL),
('DN-PICKLE-04', 'CS003', NULL, 'PX-HAICHAU', N'CLB Pickleball Sông Hàn View', N'Đường Bạch Đằng', '0236399911', 'GPKD-0409988776.pdf', '06:00:00', '22:00:00', 'coso_songhan.jpg', N'Chờ duyệt', NULL);

-- 10. NhanVien
INSERT INTO NhanVien (MaNhanVien, MaTaiKhoan, MaCoSo, HoTen, SoDienThoai, Email, CaTruc, PhanQuyen) VALUES
('NV001', 'STF-8824', 'AS-MYDINH-01', N'Trần Anh Tuấn', '0933112233', 'nhanvien@sportslot.vn', N'Ca sáng (06:00 - 14:00)', N'Lễ tân trưởng & Điều phối'),
('NV002', 'STF-8825', 'AS-MYDINH-01', N'Trần Bảo Ngọc', '0933445566', 'ngoc.tran@sportslot.vn', N'Ca tối (14:00 - 22:00)', N'Lễ tân thu ngân & Check-in'),
('NV003', 'STF-8826', 'DN-SPORT-03', N'Lê Văn Hùng', '0933778899', 'hung.le@sportslot.vn', N'Ca hành chính (07:00 - 19:00)', N'Điều phối sân & CSKH');

-- 11. LoaiSan
INSERT INTO LoaiSan (MaLoaiSan, TenLoai, MonTheThao, MoTa) VALUES
('LS_CL', N'Sân Cầu lông tiêu chuẩn thảm PVC', N'Cầu lông', N'Thảm thi đấu chống trượt dày 4.5mm, hệ thống đèn LED không chói'),
('LS_PB', N'Sân Pickleball tiêu chuẩn quốc tế', N'Pickleball', N'Sơn Acrylic 7 lớp đạt chuẩn thi đấu USAPA'),
('LS_BD5', N'Sân Bóng đá cỏ nhân tạo 5 người', N'Bóng đá', N'Cỏ nhân tạo sợi kim cương cao cấp, kích thước 20m x 40m'),
('LS_BD7', N'Sân Bóng đá cỏ nhân tạo 7 người', N'Bóng đá', N'Cỏ nhân tạo chuẩn FIFA Quality, kích thước 30m x 50m'),
('LS_TN', N'Sân Tennis mặt cứng tiêu chuẩn ITF', N'Tennis', N'Mặt sân cứng giảm chấn, có khán đài và mái che');

-- 12. SanTheThao
INSERT INTO SanTheThao (MaSan, MaCoSo, MaLoaiSan, TenSan, GiaThueThamKhao, MoTa, HinhAnh, TrangThai) VALUES
('CL-C1', 'AS-MYDINH-01', 'LS_CL', N'Sân Cầu Lông - C1', 120000.00, N'Sân cầu lông khu A gần quầy lễ tân', 'san_clc1.jpg', N'Trống'),
('CL-C2', 'CLB-CAULONG-02', 'LS_CL', N'Sân Cầu Lông VIP - C2', 140000.00, N'Sân cầu lông phòng lạnh tiêu chuẩn thi đấu', 'san_clc2.jpg', N'Trống'),
('PB-D1', 'AS-MYDINH-01', 'LS_PB', N'Sân Pickleball - D1', 150000.00, N'Sân Pickleball ngoài trời thoáng mát', 'san_pbd1.jpg', N'Trống'),
('PB-D2', 'DN-SPORT-03', 'LS_PB', N'Sân Pickleball Có Mái Che - D2', 160000.00, N'Sân Pickleball có mái che di động chống nắng mưa', 'san_pbd2.jpg', N'Trống'),
('SB5-B1', 'AS-MYDINH-01', 'LS_BD5', N'Sân Bóng 5 - B1', 250000.00, N'Sân bóng mini 5 người khu B', 'san_sb5b1.jpg', N'Trống'),
('SB7-A1', 'AS-MYDINH-01', 'LS_BD7', N'Sân Bóng 7 - A1', 350000.00, N'Sân trung tâm 7 người mặt cỏ mới thay', 'san_sb7a1.jpg', N'Đang sử dụng'),
('SB7-A2', 'AS-MYDINH-01', 'LS_BD7', N'Sân Bóng 7 - A2', 350000.00, N'Sân 7 người khu A có hệ thống phun sương', 'san_sb7a2.jpg', N'Trống'),
('SB7-A3', 'AS-MYDINH-01', 'LS_BD7', N'Sân Bóng 7 - A3', 350000.00, N'Đang bảo dưỡng hệ thống lưới chắn bóng', 'san_sb7a3.jpg', N'Bảo trì');

-- 13. BangGiaKhungGio
INSERT INTO BangGiaKhungGio (MaKhungGio, MaSan, GioBatDau, GioKetThuc, LoaiKhungGio, DonGia) VALUES
('KG-01', 'CL-C1', '05:00:00', '16:00:00', N'Ngày thường', 90000.00),
('KG-02', 'CL-C1', '17:00:00', '21:00:00', N'Giờ vàng', 120000.00),
('KG-03', 'PB-D1', '17:00:00', '22:00:00', N'Giờ vàng', 150000.00),
('KG-04', 'SB5-B1', '17:30:00', '20:30:00', N'Giờ vàng', 250000.00),
('KG-05', 'SB7-A1', '17:30:00', '20:30:00', N'Giờ vàng', 350000.00),
('KG-06', 'SB7-A2', '17:30:00', '20:30:00', N'Cuối tuần', 380000.00);

-- 14. GoiTheThanhVien
INSERT INTO GoiTheThanhVien (MaGoiThe, MaCoSo, TenGoi, HangThe, GiaGoi, ThoiHanNgay, PhanTramGiam, MoTaDacQuyen, TrangThai) VALUES
('VIP-GOLD', 'AS-MYDINH-01', N'Gói Hội Viên Vàng 30 Ngày', N'Gold', 1500000.00, 30, 15, N'Giảm 15% mọi khung giờ đặt sân, ưu tiên giữ lịch giờ vàng, miễn phí nước suối', N'Đang mở bán'),
('VIP-SILV', 'AS-MYDINH-01', N'Gói Hội Viên Bạc 30 Ngày', N'Silver', 800000.00, 30, 10, N'Giảm 10% giá thuê sân, miễn phí gửi xe máy', N'Đang mở bán'),
('VIP-DIAM', 'DN-SPORT-03', N'Gói Hội Viên Kim Cương Quý', N'Diamond', 3800000.00, 90, 20, N'Giảm 20% toàn bộ sân tại Tuyên Sơn Sport, tặng 2 giờ chơi miễn phí mỗi tháng', N'Đang mở bán');

-- 15. TheThanhVien
INSERT INTO TheThanhVien (MaThe, MaKhachHang, MaGoiThe, NgayKichHoat, NgayHetHan, DiemTichLuy, TrangThai) VALUES
('THE-001', 'KH001', 'VIP-GOLD', '2026-11-01', '2026-12-01', 250, N'Đang hoạt động'),
('THE-002', 'KH002', 'VIP-SILV', '2026-11-05', '2026-12-05', 140, N'Đang hoạt động'),
('THE-003', 'KH003', 'VIP-SILV', '2026-11-10', '2026-12-10', 85, N'Đang hoạt động'),
('THE-004', 'KH004', 'VIP-DIAM', '2026-10-01', '2026-12-30', 520, N'Đang hoạt động');

-- 16. KhuyenMai
INSERT INTO KhuyenMai (MaKhuyenMai, MaCoSo, MaTaiKhoan_Tao, MaCode, TenChuongTrinh, PhamViApDung, LoaiGiamGia, GiaTriGiam, GiamToiDa, DonToiThieu, NgayBatDau, NgayKetThuc, SoLuotToiDa, SoLuotDaDung, TrangThai) VALUES
('KM-001', 'AS-MYDINH-01', 'OWN-101', 'WELCOME50K', N'Ưu đãi bạn mới giảm ngay 50K', N'Theo cơ sở', N'Tiền mặt', 50000.00, 50000.00, 200000.00, '2026-10-01', '2026-12-31', 100, 2, N'Đang áp dụng'),
('KM-002', 'AS-MYDINH-01', 'OWN-101', 'WEEKEND10', N'Giảm 10% đặt sân cuối tuần', N'Theo cơ sở', N'Phần trăm', 10.00, 80000.00, 300000.00, '2026-10-01', '2026-12-31', 50, 1, N'Đang áp dụng'),
('KM-003', NULL, 'ADMIN-001', 'SPORTSLOT40', N'Trợ giá toàn hệ thống giảm 40K', N'Toàn hệ thống', N'Tiền mặt', 40000.00, 40000.00, 150000.00, '2026-10-15', '2026-12-31', 200, 15, N'Đang áp dụng'),
('KM-004', 'CLB-CAULONG-02', 'OWN-102', 'MORNING25K', N'Khung giờ sáng năng động giảm 25K', N'Theo cơ sở', N'Tiền mặt', 25000.00, 25000.00, 100000.00, '2026-10-01', '2026-12-31', 60, 0, N'Đang áp dụng');

-- 17. DonDatSan
INSERT INTO DonDatSan (MaDatSan, MaKhachHang, MaNhanVien_Tao, MaSan, MaKhuyenMai, MaThe, NgayDat, GioBatDau, GioKetThuc, ThoiGianHetHanGiuCho, MaQRCheckIn, GioCheckIn, GioCheckOut, TongTienGoc, TienGiamGia, TongThanhToan, GhiChu, TrangThaiDon, LyDoHuy) VALUES
('SHB-20261028-095', 'KH003', NULL, 'CL-C1', NULL, 'THE-003', '2026-10-28', '18:00:00', '20:00:00', '2026-10-28 17:45:00', 'QR-095-CLC1', NULL, NULL, 240000.00, 24000.00, 216000.00, N'Khách đặt online qua web', N'Đã thanh toán', NULL),
('SHB-20261025-089', 'KH001', 'NV001', 'SB7-A1', NULL, 'THE-001', '2026-10-25', '18:30:00', '20:00:00', '2026-10-25 18:15:00', 'QR-089-SB7A1', '2026-10-25 18:25:00', NULL, 525000.00, 78750.00, 446250.00, N'Đội bóng FC Sao Vàng', N'Đang sử dụng', NULL),
('SHB-20261025-090', 'KH002', 'NV002', 'SB7-A2', 'KM-002', 'THE-002', '2026-10-25', '18:30:00', '20:00:00', '2026-10-25 18:30:00', 'QR-090-SB7A2', NULL, NULL, 570000.00, 114000.00, 456000.00, N'Thanh toán tiền mặt tại quầy', N'Chờ thanh toán tại quầy', NULL),
('SHB-20261020-012', 'KH001', NULL, 'SB7-A1', 'KM-001', 'THE-001', '2026-10-20', '18:30:00', '20:00:00', '2026-10-20 18:15:00', 'QR-012-SB7A1', '2026-10-20 18:28:00', '2026-10-20 20:02:00', 525000.00, 128750.00, 396250.00, N'Giao lưu cuối tuần', N'Đã hoàn thành', NULL),
('SHB-20261022-045', 'KH004', NULL, 'PB-D1', NULL, NULL, '2026-10-22', '17:00:00', '19:00:00', '2026-10-22 16:45:00', 'QR-045-PBD1', '2026-10-22 16:55:00', '2026-10-22 19:00:00', 300000.00, 0.00, 300000.00, NULL, N'Đã hoàn thành', NULL),
('SHB-20261029-102', 'KH002', NULL, 'SB5-B1', NULL, NULL, '2026-10-29', '19:00:00', '20:30:00', '2026-10-29 18:45:00', 'QR-102-SB5B1', NULL, NULL, 375000.00, 0.00, 375000.00, NULL, N'Đã hủy', N'Trời mưa lớn, khách báo hủy trước 4 tiếng');

-- 18. HoaDon
INSERT INTO HoaDon (MaHoaDon, MaDatSan, TongTien, PhuongThucTT, MaGiaoDich, NgayThanhToan, TrangThaiTT) VALUES
('HD-095', 'SHB-20261028-095', 216000.00, N'Chuyển khoản VietQR', 'VQR-20261028-8821', '2026-10-28 17:50:00', N'Đã thanh toán'),
('HD-089', 'SHB-20261025-089', 446250.00, N'Ví điện tử MoMo', 'MOMO-20261025-9910', '2026-10-25 18:15:00', N'Đã thanh toán'),
('HD-090', 'SHB-20261025-090', 456000.00, N'Tiền mặt tại quầy', NULL, NULL, N'Chờ thanh toán'),
('HD-012', 'SHB-20261020-012', 396250.00, N'Chuyển khoản VietQR', 'VQR-20261020-1120', '2026-10-20 18:10:00', N'Đã thanh toán'),
('HD-045', 'SHB-20261022-045', 300000.00, N'Chuyển khoản VietQR', 'VQR-20261022-3345', '2026-10-22 16:40:00', N'Đã thanh toán'),
('HD-102', 'SHB-20261029-102', 375000.00, N'Ví điện tử VNPay', 'VNP-20261029-7741', '2026-10-29 14:00:00', N'Đã hoàn tiền');

-- 19. DanhGia
INSERT INTO DanhGia (MaDanhGia, MaDatSan, MaKhachHang, MaSan, SoSao, NoiDung, HinhAnh, NgayDanhGia, PhanHoiChuSan, NgayPhanHoi, TrangThai) VALUES
('DG-001', 'SHB-20261020-012', 'KH001', 'SB7-A1', 5, N'Mặt cỏ rất đẹp, đèn sáng, lễ tân hỗ trợ nhiệt tình!', 'review_a1.jpg', '2026-10-20 21:00:00', N'Cảm ơn bạn Minh đã ủng hộ sân A-Sport nhé!', '2026-10-20 21:30:00', N'Hiển thị'),
('DG-002', 'SHB-20261022-045', 'KH004', 'PB-D1', 5, N'Sân Pickleball mới tinh, độ nảy chuẩn, thoáng mát.', 'review_pbd1.jpg', '2026-10-22 20:30:00', N'Rất vui vì anh Nam hài lòng ạ!', '2026-10-22 21:00:00', N'Hiển thị'),
('DG-003', 'SHB-20261028-095', 'KH003', 'CL-C1', 4, N'Sân cầu lông thảm êm, nhưng giờ cao điểm bãi gửi xe hơi đông.', NULL, '2026-10-28 21:15:00', N'Cơ sở đã bố trí thêm nhân viên điều phối xe, cảm ơn góp ý của bạn Trang!', '2026-10-28 22:00:00', N'Hiển thị');

-- 20. BaiDangCongDong
INSERT INTO BaiDangCongDong (MaBaiDang, MaTaiKhoan_Dang, MaDatSan, LoaiBaiDang, TieuDe, MonTheThao, TrinhDoMongMuon, SoLuongCanTuyen, MucChiaSeChiPhi, NoiDung, HinhAnh, NgayDang, TrangThai) VALUES
('BD-101', 'USR-9001', 'SHB-20261025-089', N'Tìm đối giao lưu', N'Tìm kèo giao lưu bóng đá sân 7 tối Chủ Nhật', N'Bóng đá', N'Trung bình khá - Vui vẻ', 7, N'Chia đều 50/50 tiền sân + nước', N'Team mình đã đặt sẵn sân A1 lúc 18h30, cần tìm 1 đội giao lưu lịch sự, không va chạm.', 'post_bd101.jpg', '2026-10-23 10:00:00', N'Đang tìm đối'),
('BD-102', 'USR-9003', 'SHB-20261028-095', N'Tuyển thành viên lẻ', N'Tuyển 2 bạn giao lưu cầu lông đôi nam nữ sân C1', N'Cầu lông', N'Cơ bản - Trung bình', 2, N'Chia đầu người 55k/người', N'Nhóm thiếu 2 bạn đánh đôi 18h-20h tối thứ 4, có sẵn cầu Hải Yến.', NULL, '2026-10-26 09:00:00', N'Đã đủ người'),
('BD-103', 'USR-9002', NULL, N'Tuyển thành viên lẻ', N'Giao lưu Pickleball trình độ Newbie - Intermediate tối thứ 5', N'Pickleball', N'Mới chơi - Trung bình', 3, N'Chia đều tiền sân', N'Cần rủ thêm 3 bạn đánh Pickleball tại A-Sport khung 19h-21h.', 'post_bd103.jpg', '2026-10-27 14:00:00', N'Đang tìm đối'),
('BD-104', 'USR-9004', NULL, N'Tìm đối giao lưu', N'Thiếu 1 thủ môn và 1 hậu vệ đá sân 5 A-Sport', N'Bóng đá', N'Khá', 2, N'Miễn phí tiền sân cho thủ môn', N'Anh em nào rảnh 18h tối mai qua bắt gôn giúp team mình nhé.', NULL, '2026-10-27 15:30:00', N'Đang tìm đối');

-- 21. YeuCauGhepTran
INSERT INTO YeuCauGhepTran (MaYeuCau, MaBaiDang, MaKhachHang, LoiNhan, ThoiGianGui, TrangThai) VALUES
('YC-001', 'BD-101', 'KH004', N'Team FC Hải Châu xin nhận kèo giao lưu tối Chủ Nhật nhé!', '2026-10-23 14:20:00', N'Đã chấp nhận'),
('YC-002', 'BD-102', 'KH002', N'Mình đăng ký 1 slot đánh đôi nam nữ tối thứ 4 nha.', '2026-10-26 10:15:00', N'Đã chấp nhận'),
('YC-003', 'BD-103', 'KH001', N'Cho mình xin 1 chân giao lưu Pickleball với ạ.', '2026-10-27 16:00:00', N'Chờ duyệt');

-- 22. BaoCaoViPham
INSERT INTO BaoCaoViPham (MaBaoCao, MaBaiDang, MaTaiKhoan_BaoCao, MaAdmin_XuLy, LyDoViPham, MoTaChiTiet, BangChungHinhAnh, HuongXuLy, TrangThai) VALUES
('BC-001', 'BD-104', 'USR-9002', NULL, N'Đăng sai chuyên mục / Quảng cáo', N'Bài đăng kèm link nhóm cá cược ngoài nền tảng ở phần bình luận.', 'evidence_bc001.jpg', NULL, N'Chờ xử lý');
GO


-- =========================================================================================
-- PHẦN 3: HÀM (FUNCTION), THỦ TỤC (STORED PROCEDURE), TRIGGER & TRUY VẤN KIỂM THỬ
-- =========================================================================================

-- -----------------------------------------------------------------------------------------
-- MỤC 3.1: CÁC HÀM NGHIỆP VỤ (USER-DEFINED FUNCTIONS)
-- -----------------------------------------------------------------------------------------

-- HÀM 1: Tính tổng chi tiêu tích lũy của Khách hàng
CREATE FUNCTION fn_TinhTongChiTieuKhachHang (@MaKhachHang VARCHAR(20))
RETURNS DECIMAL(18,2)
AS
BEGIN
    DECLARE @TongChiTieu DECIMAL(18,2);
    SELECT @TongChiTieu = ISNULL(SUM(TongThanhToan), 0)
    FROM DonDatSan
    WHERE MaKhachHang = @MaKhachHang
      AND TrangThaiDon IN (N'Đã thanh toán', N'Đang sử dụng', N'Đã hoàn thành');
    RETURN @TongChiTieu;
END;
GO

-- HÀM 2: Lấy phần trăm giảm giá thẻ thành viên đang hoạt động của Khách hàng tại 1 cơ sở
CREATE FUNCTION fn_LayPhanTramGiamGiaVIP (@MaKhachHang VARCHAR(20), @MaCoSo VARCHAR(20))
RETURNS INT
AS
BEGIN
    DECLARE @PhanTram INT = 0;
    SELECT TOP 1 @PhanTram = gt.PhanTramGiam
    FROM TheThanhVien tv
    JOIN GoiTheThanhVien gt ON tv.MaGoiThe = gt.MaGoiThe
    WHERE tv.MaKhachHang = @MaKhachHang
      AND gt.MaCoSo = @MaCoSo
      AND tv.TrangThai = N'Đang hoạt động'
      AND CAST(GETDATE() AS DATE) BETWEEN tv.NgayKichHoat AND tv.NgayHetHan
    ORDER BY gt.PhanTramGiam DESC;

    RETURN ISNULL(@PhanTram, 0);
END;
GO

-- HÀM 3: Tìm danh sách các sân còn trống tại một cơ sở theo ngày và khung giờ
CREATE FUNCTION fn_TimSanTrongTheoKhungGio (
    @MaCoSo VARCHAR(20),
    @NgayCanTim DATE,
    @GioBatDau TIME,
    @GioKetThuc TIME
)
RETURNS TABLE
AS
RETURN
(
    SELECT 
        s.MaSan,
        s.TenSan,
        ls.TenLoai,
        ls.MonTheThao,
        s.GiaThueThamKhao,
        s.TrangThai AS TrangThaiHienTai
    FROM SanTheThao s
    JOIN LoaiSan ls ON s.MaLoaiSan = ls.MaLoaiSan
    WHERE s.MaCoSo = @MaCoSo
      AND s.TrangThai <> N'Bảo trì'
      AND NOT EXISTS (
          SELECT 1 
          FROM DonDatSan d
          WHERE d.MaSan = s.MaSan
            AND d.NgayDat = @NgayCanTim
            AND d.TrangThaiDon NOT IN (N'Đã hủy')
            AND (@GioBatDau < d.GioKetThuc AND @GioKetThuc > d.GioBatDau)
      )
);
GO


-- -----------------------------------------------------------------------------------------
-- MỤC 3.2: CÁC THỦ TỤC LƯU TRỮ (STORED PROCEDURES)
-- -----------------------------------------------------------------------------------------

-- THỦ TỤC 1: Xác thực Đăng nhập & Điều hướng phân quyền RBAC
CREATE PROCEDURE sp_DangNhapHeThong
    @TenDangNhap VARCHAR(50),
    @MatKhau VARCHAR(255)
AS
BEGIN
    SET NOCOUNT ON;
    IF NOT EXISTS (SELECT 1 FROM TaiKhoan WHERE TenDangNhap = @TenDangNhap AND MatKhau = @MatKhau)
    BEGIN
        SELECT N'Thất bại' AS KetQua, N'Sai tên đăng nhập hoặc mật khẩu!' AS ThongBao;
        RETURN;
    END

    SELECT 
        N'Thành công' AS KetQua,
        tk.MaTaiKhoan,
        tk.TenDangNhap,
        vt.MaVaiTro,
        vt.TenVaiTro,
        tk.TrangThai,
        CASE vt.MaVaiTro
            WHEN 'VT_KHACHHANG' THEN N'/customer'
            WHEN 'VT_NHANVIEN'  THEN N'/staff'
            WHEN 'VT_CHUSAN'    THEN N'/owner'
            WHEN 'VT_ADMIN'     THEN N'/admin'
        END AS RouteDieuHuong
    FROM TaiKhoan tk
    JOIN VaiTro vt ON tk.MaVaiTro = vt.MaVaiTro
    WHERE tk.TenDangNhap = @TenDangNhap AND tk.MatKhau = @MatKhau;
END;
GO

-- THỦ TỤC 2: Tạo đơn đặt sân mới tự động tính giá khung giờ, thẻ thành viên, khuyến mãi & sinh Hóa đơn
CREATE PROCEDURE sp_TaoDonDatSanMoi
    @MaDatSan VARCHAR(20),
    @MaKhachHang VARCHAR(20),
    @MaSan VARCHAR(20),
    @MaKhuyenMai VARCHAR(20) = NULL,
    @NgayDat DATE,
    @GioBatDau TIME,
    @GioKetThuc TIME,
    @PhuongThucTT NVARCHAR(50),
    @MaNhanVien_Tao VARCHAR(20) = NULL,
    @GhiChu NVARCHAR(255) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- 1. Kiểm tra trùng lịch
        IF EXISTS (
            SELECT 1 FROM DonDatSan
            WHERE MaSan = @MaSan AND NgayDat = @NgayDat AND TrangThaiDon <> N'Đã hủy'
              AND (@GioBatDau < GioKetThuc AND @GioKetThuc > GioBatDau)
        )
        BEGIN
            RAISERROR(N'Lỗi: Sân đã có người đặt trong khung giờ này!', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END

        -- 2. Lấy đơn giá theo BangGiaKhungGio (nếu có), ngược lại lấy GiaThueThamKhao
        DECLARE @GiaGio DECIMAL(18,2), @MaCoSo VARCHAR(20);
        SELECT @GiaGio = GiaThueThamKhao, @MaCoSo = MaCoSo FROM SanTheThao WHERE MaSan = @MaSan;

        SELECT TOP 1 @GiaGio = DonGia
        FROM BangGiaKhungGio
        WHERE MaSan = @MaSan AND @GioBatDau >= GioBatDau AND @GioKetThuc <= GioKetThuc;

        -- 3. Tính tiền gốc
        DECLARE @SoPhut INT = DATEDIFF(MINUTE, @GioBatDau, @GioKetThuc);
        DECLARE @TongTienGoc DECIMAL(18,2) = (@GiaGio * @SoPhut) / 60.0;

        -- 4. Áp dụng thẻ thành viên đang hoạt động (nếu có)
        DECLARE @MaThe VARCHAR(20) = NULL, @PhanTramVIP INT = 0;
        SELECT TOP 1 @MaThe = tv.MaThe, @PhanTramVIP = gt.PhanTramGiam
        FROM TheThanhVien tv
        JOIN GoiTheThanhVien gt ON tv.MaGoiThe = gt.MaGoiThe
        WHERE tv.MaKhachHang = @MaKhachHang AND gt.MaCoSo = @MaCoSo
          AND tv.TrangThai = N'Đang hoạt động'
          AND @NgayDat BETWEEN tv.NgayKichHoat AND tv.NgayHetHan
        ORDER BY gt.PhanTramGiam DESC;

        DECLARE @TienGiamVIP DECIMAL(18,2) = (@TongTienGoc * ISNULL(@PhanTramVIP, 0)) / 100.0;

        -- 5. Áp dụng Khuyến mãi (hỗ trợ cả Tiền mặt và Phần trăm)
        DECLARE @TienGiamKM DECIMAL(18,2) = 0;
        IF @MaKhuyenMai IS NOT NULL
        BEGIN
            DECLARE @LoaiGiam NVARCHAR(50), @GiaTriGiam DECIMAL(18,2), @GiamToiDa DECIMAL(18,2), @DonToiThieu DECIMAL(18,2);
            SELECT @LoaiGiam = LoaiGiamGia, @GiaTriGiam = GiaTriGiam, @GiamToiDa = GiamToiDa, @DonToiThieu = DonToiThieu
            FROM KhuyenMai
            WHERE MaKhuyenMai = @MaKhuyenMai
              AND TrangThai = N'Đang áp dụng'
              AND SoLuotDaDung < SoLuotToiDa
              AND @NgayDat BETWEEN NgayBatDau AND NgayKetThuc;

            IF @GiaTriGiam IS NOT NULL AND @TongTienGoc >= ISNULL(@DonToiThieu, 0)
            BEGIN
                IF @LoaiGiam = N'Tiền mặt'
                    SET @TienGiamKM = @GiaTriGiam;
                ELSE
                BEGIN
                    SET @TienGiamKM = (@TongTienGoc * @GiaTriGiam) / 100.0;
                    IF @GiamToiDa IS NOT NULL AND @TienGiamKM > @GiamToiDa
                        SET @TienGiamKM = @GiamToiDa;
                END
            END
        END

        DECLARE @TienGiamGia DECIMAL(18,2) = @TienGiamVIP + @TienGiamKM;
        DECLARE @TongThanhToan DECIMAL(18,2) = @TongTienGoc - @TienGiamGia;
        IF @TongThanhToan < 0 SET @TongThanhToan = 0;

        -- 6. Thêm DonDatSan
        INSERT INTO DonDatSan (
            MaDatSan, MaKhachHang, MaNhanVien_Tao, MaSan, MaKhuyenMai, MaThe,
            NgayDat, GioBatDau, GioKetThuc, ThoiGianHetHanGiuCho, MaQRCheckIn,
            TongTienGoc, TienGiamGia, TongThanhToan, GhiChu, TrangThaiDon
        )
        VALUES (
            @MaDatSan, @MaKhachHang, @MaNhanVien_Tao, @MaSan, @MaKhuyenMai, @MaThe,
            @NgayDat, @GioBatDau, @GioKetThuc, DATEADD(MINUTE, 15, GETDATE()), 'QR-' + @MaDatSan,
            @TongTienGoc, @TienGiamGia, @TongThanhToan, @GhiChu, N'Chờ thanh toán'
        );

        -- 7. Tự động tạo HoaDon tương ứng
        DECLARE @MaHoaDon VARCHAR(20) = 'HD-' + RIGHT(REPLACE(@MaDatSan, '-', ''), 10);
        INSERT INTO HoaDon (MaHoaDon, MaDatSan, TongTien, PhuongThucTT, TrangThaiTT)
        VALUES (@MaHoaDon, @MaDatSan, @TongThanhToan, @PhuongThucTT, N'Chờ thanh toán');

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
        DECLARE @ErrMsg NVARCHAR(4000) = ERROR_MESSAGE();
        RAISERROR(@ErrMsg, 16, 1);
    END CATCH
END;
GO

-- THỦ TỤC 3: Lễ tân Check-in / Check-out và đồng bộ trạng thái Sân + Hóa đơn
CREATE PROCEDURE sp_CapNhatTrangThaiCheckInOut
    @MaDatSan VARCHAR(20),
    @TrangThaiMoi NVARCHAR(50) -- N'Đang sử dụng' hoặc N'Đã hoàn thành'
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @MaSan VARCHAR(20);
    SELECT @MaSan = MaSan FROM DonDatSan WHERE MaDatSan = @MaDatSan;

    IF @TrangThaiMoi = N'Đang sử dụng'
    BEGIN
        UPDATE DonDatSan 
        SET TrangThaiDon = N'Đang sử dụng', GioCheckIn = GETDATE() 
        WHERE MaDatSan = @MaDatSan;

        UPDATE SanTheThao SET TrangThai = N'Đang sử dụng' WHERE MaSan = @MaSan;
    END
    ELSE IF @TrangThaiMoi = N'Đã hoàn thành'
    BEGIN
        UPDATE DonDatSan 
        SET TrangThaiDon = N'Đã hoàn thành', GioCheckOut = GETDATE() 
        WHERE MaDatSan = @MaDatSan;

        UPDATE SanTheThao SET TrangThai = N'Trống' WHERE MaSan = @MaSan;

        UPDATE HoaDon 
        SET TrangThaiTT = N'Đã thanh toán', NgayThanhToan = ISNULL(NgayThanhToan, GETDATE()) 
        WHERE MaDatSan = @MaDatSan;
    END
END;
GO

-- THỦ TỤC 4: Báo cáo doanh thu theo Cơ sở và từng Sân
CREATE PROCEDURE sp_BaoCaoDoanhThuCoSo
    @MaCoSo VARCHAR(20),
    @TuNgay DATE,
    @DenNgay DATE
AS
BEGIN
    SET NOCOUNT ON;
    SELECT 
        cs.MaCoSo,
        cs.TenCoSo,
        s.MaSan,
        s.TenSan,
        COUNT(d.MaDatSan) AS SoDonHoanThanh,
        ISNULL(SUM(d.TongThanhToan), 0) AS DoanhThuDatSan
    FROM CoSoSan cs
    JOIN SanTheThao s ON cs.MaCoSo = s.MaCoSo
    LEFT JOIN DonDatSan d ON s.MaSan = d.MaSan 
        AND d.NgayDat BETWEEN @TuNgay AND @DenNgay
        AND d.TrangThaiDon IN (N'Đã thanh toán', N'Đang sử dụng', N'Đã hoàn thành')
    WHERE cs.MaCoSo = @MaCoSo
    GROUP BY cs.MaCoSo, cs.TenCoSo, s.MaSan, s.TenSan;
END;
GO


-- -----------------------------------------------------------------------------------------
-- MỤC 3.3: CÁC TRIGGER TỰ ĐỘNG KIỂM SOÁT NGHIỆP VỤ
-- -----------------------------------------------------------------------------------------

-- TRIGGER 1: Ngăn đặt sân nếu sân đang ở trạng thái "Bảo trì"
CREATE TRIGGER trg_KiemTraSanBaoTriKhiDat
ON DonDatSan
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 
        FROM inserted i
        JOIN SanTheThao s ON i.MaSan = s.MaSan
        WHERE s.TrangThai = N'Bảo trì' AND i.TrangThaiDon <> N'Đã hủy'
    )
    BEGIN
        RAISERROR(N'Lỗi Trigger: Không thể đặt sân đang trong trạng thái Bảo trì!', 16, 1);
        ROLLBACK TRANSACTION;
        RETURN;
    END
END;
GO

-- TRIGGER 2: Tự động tăng/giảm số lượt đã dùng của Khuyến mãi khi đặt hoặc hủy đơn
CREATE TRIGGER trg_CapNhatSoLuotKhuyenMai
ON DonDatSan
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    -- Tăng SoLuotDaDung khi tạo đơn mới có áp mã khuyến mãi
    IF EXISTS (SELECT 1 FROM inserted WHERE MaKhuyenMai IS NOT NULL) AND NOT EXISTS (SELECT 1 FROM deleted)
    BEGIN
        UPDATE km
        SET km.SoLuotDaDung = km.SoLuotDaDung + 1
        FROM KhuyenMai km
        JOIN inserted i ON km.MaKhuyenMai = i.MaKhuyenMai
        WHERE i.MaKhuyenMai IS NOT NULL;
    END

    -- Hoàn lượt (giảm SoLuotDaDung) khi đơn chuyển sang 'Đã hủy'
    IF EXISTS (
        SELECT 1 FROM inserted i 
        JOIN deleted d ON i.MaDatSan = d.MaDatSan
        WHERE i.TrangThaiDon = N'Đã hủy' AND d.TrangThaiDon <> N'Đã hủy' AND i.MaKhuyenMai IS NOT NULL
    )
    BEGIN
        UPDATE km
        SET km.SoLuotDaDung = CASE WHEN km.SoLuotDaDung > 0 THEN km.SoLuotDaDung - 1 ELSE 0 END
        FROM KhuyenMai km
        JOIN inserted i ON km.MaKhuyenMai = i.MaKhuyenMai;
    END
END;
GO

-- TRIGGER 3: Tự động cộng điểm tích lũy Thẻ thành viên & gửi Thông báo khi Hóa đơn được thanh toán
CREATE TRIGGER trg_CongDiemTichLuyVaThongBao
ON HoaDon
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    IF EXISTS (
        SELECT 1 FROM inserted i
        LEFT JOIN deleted d ON i.MaHoaDon = d.MaHoaDon
        WHERE i.TrangThaiTT = N'Đã thanh toán' AND (d.TrangThaiTT IS NULL OR d.TrangThaiTT <> N'Đã thanh toán')
    )
    BEGIN
        -- Cộng điểm tích lũy vào TheThanhVien (10.000đ = 1 điểm)
        UPDATE tv
        SET tv.DiemTichLuy = tv.DiemTichLuy + CAST(FLOOR(i.TongTien / 10000) AS INT)
        FROM TheThanhVien tv
        JOIN DonDatSan dds ON tv.MaThe = dds.MaThe
        JOIN inserted i ON dds.MaDatSan = i.MaDatSan
        WHERE i.TrangThaiTT = N'Đã thanh toán';

        -- Tự động tạo thông báo xác nhận thanh toán cho Khách hàng
        INSERT INTO ThongBao (MaThongBao, MaTaiKhoan, TieuDe, NoiDung, ThoiGian, DaDoc)
        SELECT 
            'TB-' + LEFT(REPLACE(CONVERT(VARCHAR(36), NEWID()), '-', ''), 15),
            kh.MaTaiKhoan,
            N'Thanh toán hóa đơn thành công',
            N'Hóa đơn ' + i.MaHoaDon + N' cho đơn đặt sân ' + dds.MaDatSan + N' đã được thanh toán.',
            GETDATE(),
            0
        FROM inserted i
        JOIN DonDatSan dds ON i.MaDatSan = dds.MaDatSan
        JOIN KhachHang kh ON dds.MaKhachHang = kh.MaKhachHang
        WHERE i.TrangThaiTT = N'Đã thanh toán';
    END
END;
GO

-- TRIGGER 4: Tự động cập nhật trạng thái Bài đăng cộng đồng thành "Đã đủ người" khi duyệt đủ số lượng ghép trận
CREATE TRIGGER trg_TuDongDongBaiGhepTran
ON YeuCauGhepTran
AFTER INSERT, UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    UPDATE bd
    SET bd.TrangThai = N'Đã đủ người'
    FROM BaiDangCongDong bd
    WHERE bd.MaBaiDang IN (SELECT DISTINCT MaBaiDang FROM inserted WHERE TrangThai = N'Đã chấp nhận')
      AND bd.TrangThai = N'Đang tìm đối'
      AND (
          SELECT COUNT(*) 
          FROM YeuCauGhepTran yc 
          WHERE yc.MaBaiDang = bd.MaBaiDang AND yc.TrangThai = N'Đã chấp nhận'
      ) >= bd.SoLuongCanTuyen;
END;
GO


-- -----------------------------------------------------------------------------------------
-- MỤC 3.4: TRUY VẤN DỮ LIỆU & KIỂM THỬ HÀM, THỦ TỤC, TRIGGER
-- -----------------------------------------------------------------------------------------

-- [TRUY VẤN 1]: Danh sách sân thể thao kèm cơ sở, địa chỉ chuẩn hóa (Phường/Xã, Tỉnh/Thành), loại sân và trạng thái
SELECT 
    cs.TenCoSo,
    cs.DiaChiChiTiet,
    px.TenPhuongXa,
    tt.TenTinhThanh,
    s.MaSan,
    s.TenSan,
    ls.MonTheThao,
    s.GiaThueThamKhao,
    s.TrangThai
FROM SanTheThao s
JOIN CoSoSan cs ON s.MaCoSo = cs.MaCoSo
JOIN PhuongXa px ON cs.MaPhuongXa = px.MaPhuongXa
JOIN TinhThanh tt ON px.MaTinhThanh = tt.MaTinhThanh
JOIN LoaiSan ls ON s.MaLoaiSan = ls.MaLoaiSan;

-- [TRUY VẤN 2]: Lọc cơ sở sân theo Tỉnh / Thành phố (Kiểm thử chuẩn hóa địa chỉ)
SELECT 
    cs.MaCoSo,
    cs.TenCoSo,
    cs.DiaChiChiTiet + N', ' + px.TenPhuongXa + N', ' + tt.TenTinhThanh AS DiaChiDayDu,
    cs.TrangThaiDuyet
FROM CoSoSan cs
JOIN PhuongXa px ON cs.MaPhuongXa = px.MaPhuongXa
JOIN TinhThanh tt ON px.MaTinhThanh = tt.MaTinhThanh
WHERE tt.MaTinhThanh = 'TT-DN';

-- [TRUY VẤN 3]: Bảng xếp hạng Khách hàng kèm Tổng chi tiêu và mức giảm VIP (gọi Hàm 1 & Hàm 2)
SELECT 
    kh.MaKhachHang,
    kh.HoTen,
    kh.BietDanh,
    kh.DiemUyTin,
    dbo.fn_TinhTongChiTieuKhachHang(kh.MaKhachHang) AS TongChiTieuTichLuy,
    dbo.fn_LayPhanTramGiamGiaVIP(kh.MaKhachHang, 'AS-MYDINH-01') AS PhanTramGiamVIP_ASport
FROM KhachHang kh
ORDER BY TongChiTieuTichLuy DESC;

-- [TRUY VẤN 4]: Tìm sân trống tại cơ sở A-Sport ngày 2026-10-25 khung 18:30 - 20:00 (gọi Hàm 3)
SELECT * FROM dbo.fn_TimSanTrongTheoKhungGio('AS-MYDINH-01', '2026-10-25', '18:30:00', '20:00:00');

-- [KIỂM THỬ THỦ TỤC 1]: Đăng nhập tài khoản Admin
EXEC sp_DangNhapHeThong @TenDangNhap = 'admin@sportslot.vn', @MatKhau = 'hash_admin_123';

-- [KIỂM THỬ THỦ TỤC 2 & TRIGGER 2]: Đặt đơn mới áp dụng thẻ VIP + Khuyến mãi
EXEC sp_TaoDonDatSanMoi 
    @MaDatSan = 'SHB-20261120-888',
    @MaKhachHang = 'KH001',
    @MaSan = 'PB-D1',
    @MaKhuyenMai = 'KM-001',
    @NgayDat = '2026-11-25',
    @GioBatDau = '18:00:00',
    @GioKetThuc = '20:00:00',
    @PhuongThucTT = N'Chuyển khoản VietQR',
    @GhiChu = N'Đặt sân giao lưu Pickleball';

-- [KIỂM THỬ THỦ TỤC 3 & TRIGGER 3]: Check-out hoàn tất đơn -> Tự động thanh toán Hóa đơn, cộng điểm VIP và gửi Thông báo
EXEC sp_CapNhatTrangThaiCheckInOut @MaDatSan = 'SHB-20261120-888', @TrangThaiMoi = N'Đã hoàn thành';

SELECT * FROM DonDatSan WHERE MaDatSan = 'SHB-20261120-888';
SELECT * FROM HoaDon WHERE MaDatSan = 'SHB-20261120-888';
SELECT * FROM TheThanhVien WHERE MaKhachHang = 'KH001';
SELECT TOP 2 * FROM ThongBao ORDER BY ThoiGian DESC;
GO