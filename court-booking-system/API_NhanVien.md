# API nghiệp vụ Nhân viên (lễ tân)

Mã nguồn: `controller/StaffControllers`, `service/StaffServices`, `repository/StaffRepositories`, `dto/StaffDTOs`.

## Cách gọi

- Mọi đường dẫn bắt đầu bằng `/api/staff/{maTaiKhoan}`. `{maTaiKhoan}` là mã tài khoản đăng nhập của nhân viên (ví dụ `STF-8824`), giống giá trị `MaTaiKhoan` mà `sp_DangNhapHeThong` trả về.
- Nhân viên chỉ xem và thao tác được trên sân và đơn của **cơ sở mình làm việc**. Sân hoặc đơn của cơ sở khác trả về 404.
- Tài khoản nhân viên không ở trạng thái `Đang mở` trả về 403.
- Định dạng: ngày `yyyy-MM-dd`, giờ `HH:mm`, tiền là số (VNĐ).

## Danh sách API

| Phương thức | Đường dẫn | Việc làm |
|---|---|---|
| GET | `/profile` | Hồ sơ nhân viên và cơ sở làm việc |
| GET | `/notifications` | Thông báo, mới nhất trước |
| PUT | `/notifications/{maThongBao}/read` | Đánh dấu một thông báo đã đọc |
| PUT | `/notifications/read-all` | Đánh dấu tất cả đã đọc |
| GET | `/courts` | Sân của cơ sở và bảng giá khung giờ |
| GET | `/courts/available?ngay=&gioBatDau=&gioKetThuc=` | Sân còn trống trong khung giờ |
| PUT | `/courts/{maSan}/status` | Chuyển sân sang `Bảo trì` hoặc mở lại `Trống` |
| GET | `/bookings?ngay=` | Lịch đặt sân trong ngày (mặc định hôm nay) |
| GET | `/bookings/search?tuKhoa=` | Tra cứu theo mã đơn, mã QR, SĐT, tên khách (tối đa 20 đơn) |
| GET | `/bookings/{maDatSan}` | Chi tiết đơn |
| POST | `/bookings/quote` | Báo giá, không lưu gì |
| POST | `/bookings` | Tạo đơn tại quầy (201) |
| PUT | `/bookings/{maDatSan}/check-in` | Nhận sân |
| PUT | `/bookings/{maDatSan}/payment` | Thu tiền |
| PUT | `/bookings/{maDatSan}/check-out` | Trả sân |
| PUT | `/bookings/{maDatSan}/cancel` | Hủy đơn |
| GET | `/summary?ngay=` | Thống kê nhanh trong ngày |

## Dữ liệu gửi lên

Tạo đơn (`POST /bookings`) và báo giá (`POST /bookings/quote`):

```json
{
  "maSan": "SB7-A2",
  "ngayDat": "2026-12-13",
  "gioBatDau": "18:30",
  "gioKetThuc": "20:00",
  "soDienThoaiKhach": "0912345678",
  "maKhuyenMai": "WEEKEND10",
  "thanhToanNgay": false,
  "phuongThucTT": "Tiền mặt tại quầy",
  "maGiaoDich": null,
  "ghiChu": "Khách quen"
}
```

- `soDienThoaiKhach` bắt buộc khi tạo đơn, không bắt buộc khi báo giá.
- `maKhuyenMai`, `thanhToanNgay`, `phuongThucTT`, `maGiaoDich`, `ghiChu` không bắt buộc.

Thu tiền (`/payment`), hoặc thu kèm khi check-in / check-out:

```json
{ "phuongThucTT": "Chuyển khoản VietQR", "maGiaoDich": "VQR-20261213-0001" }
```

Hủy đơn: `{ "lyDo": "Khách báo bận" }`. Đổi trạng thái sân: `{ "trangThai": "Bảo trì" }`.

## Khi có lỗi

Mọi lỗi trả về cùng một dạng; frontend hiển thị trường `thongBao`:

```json
{ "trangThai": 409, "loi": "Conflict", "thongBao": "Sân Bóng 7 - A2 đã có đơn SHB-20261213-001 từ 18:30 đến 20:00", "thoiGian": "..." }
```

400: dữ liệu sai. 403: tài khoản bị khóa. 404: không tìm thấy (hoặc thuộc cơ sở khác). 409: vi phạm quy tắc nghiệp vụ.

## Quy tắc nghiệp vụ

**Tạo đơn tại quầy**
- Khách phải có tài khoản: tìm theo SĐT (chấp nhận `0912 345 678`, `+84912345678`).
- Chỉ đặt trong giờ mở cửa của cơ sở, chưa qua giờ, sân không `Bảo trì`, không trùng đơn chưa hủy.
- Hai nhân viên đặt cùng một sân cùng lúc thì một người phải chờ người kia, nên không bị trùng lịch.
- Mã đơn tự sinh dạng `SHB-yyyyMMdd-NNN` theo ngày chơi; mã hóa đơn `HD-yyyyMMdd-NNN`; mã QR `QR-<mã đơn>`.
- `thanhToanNgay = true` thì đơn `Đã thanh toán`, ngược lại đơn `Chờ thanh toán tại quầy`.

**Cách tính tiền** (bám theo `sp_TaoDonDatSanMoi`)
- Mỗi phút tính theo khung giá chứa nó: `Ngày thường` áp dụng thứ 2 đến thứ 6, `Cuối tuần` áp dụng thứ 7 và Chủ Nhật, `Giờ vàng` áp dụng mọi ngày. Khi các khung chồng nhau, ưu tiên `Cuối tuần`, rồi `Giờ vàng`, rồi `Ngày thường`. Phút không thuộc khung nào tính theo `GiaThueThamKhao`.
- `Ngày lễ` chưa áp dụng vì hệ thống chưa có lịch ngày lễ.
- Thẻ thành viên còn hiệu lực tại cơ sở được tự áp dụng (lấy thẻ giảm nhiều nhất).
- Mã khuyến mãi được kiểm tra trạng thái, số lượt, thời hạn, cơ sở áp dụng và giá trị đơn tối thiểu. Mã không dùng được thì báo lỗi rõ lý do.
- Tổng giảm không vượt quá tiền gốc.

**Nhận sân / trả sân / hủy**
- Nhận sân: chỉ đúng ngày đặt, từ 30 phút trước giờ bắt đầu đến trước giờ kết thúc. Sân không được `Bảo trì` và không còn khách của đơn trước chưa trả sân. Khi nhận sân, sân chuyển sang `Đang sử dụng`.
- Trả sân: đơn phải `Đang sử dụng` và đã thu đủ tiền; nếu chưa thì gửi kèm `phuongThucTT` để thu luôn. Khi trả sân, sân trở về `Trống`.
- Hủy: chỉ đơn chưa nhận sân, bắt buộc có lý do. Đơn đã thanh toán thì hóa đơn chuyển sang `Đã hoàn tiền`.
- Chuyển sân sang `Bảo trì`: không được khi sân đang có khách hoặc còn đơn chờ trong hôm nay. Lý do: trigger `trg_KiemTraSanBaoTriKhiDat` chặn mọi thao tác trên đơn của sân đang bảo trì.

## Phụ thuộc vào cơ sở dữ liệu

- Số lượt đã dùng của khuyến mãi do trigger `trg_CapNhatSoLuotKhuyenMai` tự cộng/trừ. Điểm tích lũy thẻ và thông báo cho khách khi thanh toán do trigger `trg_CongDiemTichLuyVaThongBao` thực hiện. CSDL cần được tạo từ `database/SportHubDB_Pro.sql` để có các trigger này.
- Cần có dòng `spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl` trong `application.properties` (xem README).

## Chưa làm (CSDL chưa có bảng tương ứng)

Giao diện nhân viên có những phần sau nhưng CSDL hiện chưa có bảng để lưu, nên backend chưa làm:
- Sự cố sân.
- Khóa hoặc giữ tạm từng khung giờ.
- Ca làm việc theo tuần và bàn giao ca.
- Nhật ký thu tiền nhiều lần (đặt cọc). Hiện mỗi đơn chỉ có 1 hóa đơn, thu một lần.

Chat hỗ trợ khách dùng chung bảng `TinNhan` với chức năng chat của nhóm, nên cần thống nhất với người làm chat trước khi làm phía nhân viên.
