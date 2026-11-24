# Nền tảng Quản lý và Đặt sân Cầu lông (SportSlot)

Dự án phần mềm hỗ trợ quản lý cơ sở vật chất sân bãi, theo dõi lịch đặt sân và kết nối cộng đồng thông qua tính năng tạo bảng tin ghép trận 1 vs 1.

## 🛠 Công nghệ sử dụng
* **Frontend:** HTML, CSS, Bootstrap, JavaScript.
* **Backend:** Java Spring Boot.
* **Cơ sở dữ liệu:** SQL Server.
* **Quy trình & Thiết kế:** Git, Trello, Figma.
* **Môi trường triển khai:** Localhost.

## 📁 Cấu trúc dự án
Dự án được tổ chức theo mô hình gộp (Monolith), Frontend được phục vụ trực tiếp thông qua thư mục tĩnh của Spring Boot.

```text
/
├── court-booking-backend/       # Chứa toàn bộ mã nguồn của hệ thống
│   ├── src/main/java/com/sportbooking/
│   │   ├── config/              # Các cấu hình hệ thống (CORS, bảo mật)
│   │   ├── controller/          # Các REST API đón luồng dữ liệu từ giao diện
│   │   ├── dto/                 # Data Transfer Object truyền tải dữ liệu
│   │   ├── model/               # Các Entity ánh xạ thành bảng trong SQL Server
│   │   ├── repository/          # Tương tác với cơ sở dữ liệu (Spring Data JPA)
│   │   └── service/             # Xử lý các logic nghiệp vụ
│   │
│   └── src/main/resources/
│       ├── static/              # Lưu trữ toàn bộ giao diện (index.html, css/, js/)
│       └── application.properties # File cấu hình kết nối database
└── README.md                    # Tài liệu mô tả dự án
```


## Quy trình xây dựng code cho một chức năng :
model(tạo cấu trúc dữ liệu) -> repository(Tạo công cụ tương tác với database) 
-> dto(tạo gói hàng vận chuyển -> service(xử lí não bộ/ Logic nghiệp vụ) 
-> controller(mở cửa cho fe gọi vào) -> fe (thực hiện hiển thị)

## lưu ý khi push code
* ** file application.properties là nơi lưu trữ cấu trúc kết nối đến sql server
* ** nếu muốn kết nối đến 1 databse khác như my sql -> sửa lại cấu trúc, thêm cấu hình vào pom.xml 
* ** khi push không được push file application.properties ( nếu có xây dựng gì khác ngoài kết nối csdl -> báo nhóm qua zalo)

## Cách làm việc với git
* ** Trước khi xây dựng 1 chức năng A, tạo 1 nhánh mới từ nhánh main, xây dựng và test thành công sẽ push code lên và tạo pull request( không được tự ý gộp code vào main)
* ** khi chỉnh sửa bất kì file nào có liên quan đến thành viên khác phải báo cho họ biết -> tránh xung đột code

## Khi viết code
* ** đặt tên bién, hàm rõ ràng, có comment mô tả biến đó 
* ** trước mỗi hàm phải viết javadoc

## Lưu ý
* ** thêm spring.jpa.hibernate.naming.physical-strategy=org.hibernate.boot.model.naming.PhysicalNamingStrategyStandardImpl
* vào trong file application.properties để đọc đúng tên table trong csdl





