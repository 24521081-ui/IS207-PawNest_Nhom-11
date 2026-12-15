<p align="center">
  <a href="https://www.uit.edu.vn/" title="Trường Đại học Công nghệ Thông tin">
    <img src="https://i.imgur.com/WmMnSRt.png" alt="Trường Đại học Công nghệ Thông tin | University of Information Technology">
  </a>
</p>

<!-- Title -->

<h1 align="center"><b>IS207 - PHÁT TRIỂN ỨNG DỤNG WEB</b></h1>

---

## BẢNG MỤC LỤC

* [Giới thiệu môn học](#gioithieumonhoc)
* [Giảng viên hướng dẫn](#giangvien)
* [Thành viên nhóm](#thanhvien)
* [Đồ án môn học](#doan)
* [Giới thiệu đề tài](#gioithieu)
* [Chạy PawNest trên máy local](#chay-local)
* [Phát triển theo nhóm](#phat-trien-nhom)

---

## GIỚI THIỆU MÔN HỌC

<a name="gioithieumonhoc"></a>

* **Tên môn học:** Phát triển ứng dụng Web
* **Mã môn học:** IS207
* **Lớp học:** IS207.R13
* **Năm học:** 2026-2027

---

## GIẢNG VIÊN HƯỚNG DẪN

<a name="giangvien"></a>

* **ThS. Mai Xuân Hùng**

---

## THÀNH VIÊN NHÓM

<a name="thanhvien"></a>

| STT |   MSSV   | Họ và Tên    | GitHub                        |
| --- | :------: | ------------ | ----------------------------- |
| 1   | 24521081 | Nguyễn Văn Minh | [GitHub](https://github.com/24521081-ui) |
| 2   | 24520304 | Đào Trọng Định  | [GitHub](https://github.com/) |
| 3   | 24521034 | Châu Gia Lương  | [GitHub](https://github.com/) |
| 4   | 24521093 | Nguyễn Thế Mỹ   |[GitHub](https://github.com/) |


---

## ĐỒ ÁN MÔN HỌC

<a name="doan"></a>

### Tên đề tài

**Hệ thống quản lý khách sạn và dịch vụ chăm sóc thú cưng**

### Tên dự án

**PawNest**

---

## GIỚI THIỆU ĐỀ TÀI

<a name="gioithieu"></a>

**PawNest** là một hệ thống Web được xây dựng nhằm hỗ trợ quản lý và cung cấp các dịch vụ dành cho thú cưng.

Dự án tập trung vào việc xây dựng một nền tảng giúp khách hàng có thể quản lý thông tin thú cưng, tìm kiếm và lựa chọn chi nhánh, đặt các dịch vụ chăm sóc và lưu trú, đồng thời hỗ trợ một số hoạt động liên quan đến sản phẩm dành cho thú cưng.

Bên cạnh phía khách hàng, hệ thống dự kiến có khu vực dành cho nhân viên và quản trị viên nhằm hỗ trợ quản lý các hoạt động của hệ thống.

> **Lưu ý:** Các chức năng và phạm vi cụ thể của dự án sẽ được nhóm tiếp tục phân tích, thiết kế và hoàn thiện trong quá trình thực hiện đồ án.

---

## TRẠNG THÁI DỰ ÁN

**Project Status:** 🚧 Đang phát triển

Đăng ký, đăng nhập, đăng xuất và phân quyền dùng MySQL và PHP Session. Các màn hình nghiệp vụ khác đang ở các mức giao diện mẫu hoặc sườn phát triển.

<a id="chay-local"></a>

## Chạy PawNest trên máy local

1. Dùng PHP 8.2 trở lên, bật `pdo_mysql`, `mbstring` và `session`. Kiểm tra bằng `php -v` và `php -m`. Frontend dùng HTML, CSS và JavaScript; trình duyệt cần hỗ trợ `fetch` và `structuredClone`.
2. Kết nối MySQL Community Server 8.4.11 tại `127.0.0.1:3306`. Với `paw_nest` đã import, kiểm tra bằng `SELECT Ma_VT, Ten_VT FROM paw_nest.Vai_Tro ORDER BY Ma_VT;`. Với máy mới, tạo schema trống tên `paw_nest`, rồi chạy lần lượt các file 01 đến 06 trong [bộ SQL](database/) bằng MySQL Workbench. File 01 tạo bảng và chèn sáu vai trò. File 00 xóa database, bỏ qua bước này.
3. Tại thư mục gốc, nếu chưa có cấu hình local, chạy lệnh PowerShell bên dưới. Mở bản sao và điền user, password MySQL của mình. Kết nối mặc định dùng `paw_nest` và UTF-8. Các biến môi trường `PAWNEST_DB_HOST`, `PAWNEST_DB_PORT`, `PAWNEST_DB_USER`, `PAWNEST_DB_PASSWORD` có thể ghi đè từng giá trị.

   ```powershell
   if (!(Test-Path Config/database.local.php)) {
       Copy-Item Config/database.example.php Config/database.local.php
   }
   ```

4. Chạy `php -S localhost:8000 -t public` từ gốc dự án, mở [PawNest local](http://localhost:8000). Các URL API cũ mà giao diện còn gọi có file chuyển tiếp trong `public/api`. Để tạo tài khoản thử với trường xác nhận bắt buộc, dùng request đăng ký trong tài liệu API xác thực bên dưới, sau đó đăng nhập từ trang web. Thư mục `session.save_path` trong PHP cần có quyền ghi.

Trên database thử mới tạo, nhóm có thể nạp [dữ liệu mẫu v3](database/08_Sample_Data_v3.sql) một lần. Hợp đồng tám action Auth và cách kiểm tra tài khoản bằng Workbench có trong [bàn giao xác thực](docs/API_Auth.md).

Quên mật khẩu dùng HMAC-SHA256 và PHPMailer qua SMTP STARTTLS. Chạy `composer install` rồi sao chép `Config/mail.example.php` thành `Config/mail.local.php` nếu chưa có. Điền thông tin SMTP, khóa HMAC và URL đặt lại trên máy mình. Git bỏ qua file local. Biến môi trường ghi đè theo từng khóa. [Hướng dẫn vận hành Auth](docs/Auth_Operations.md#cấu-hình-gmail-smtp-và-chạy-php).

Trên Windows có thể chạy `run.bat` tại gốc repository. Script dùng `C:\xampp\php\php.exe` nếu có, nếu không sẽ tìm `php.exe` trong PATH; MySQL vẫn phải được cài, chạy và cấu hình riêng theo bước 2–3. Script cấp thư mục session có quyền ghi trong `%TEMP%` và phục vụ `public` tại cổng 8000. Trên hệ điều hành khác dùng lệnh PHP ở bước 4.

Backend dùng 14 endpoint và 103 action tiếng Việt. Xem [hợp đồng API](docs/API.md) và [bảng chuyển đổi sau merge](docs/integration/luong-review/backend-vietnamese-naming-post-merge.md) để cập nhật Postman hoặc client cũ. Chạy local bằng `run.bat` hoặc `php -S localhost:8000 -t public`. Nhánh tích hợp có `composer.json` và `composer.lock`. Luồng gửi email nạp `vendor/autoload.php` khi cần. Xem [kiểm thử sau merge](docs/integration/backend-post-merge-review.md) và kết quả từng nhóm trước merge trong `docs/testing/`.

<a id="phat-trien-nhom"></a>

## Phát triển theo nhóm

| Thư mục | Trách nhiệm |
|---|---|
| Config, app/Core | Kết nối PDO, PHP Session, xác thực, kiểm tra quyền và CSRF |
| app/Models, app/Controllers | Truy vấn có tham số, transaction và xử lý nghiệp vụ |
| app/Views | View PHP, layout, component dùng chung và các màn hình theo phân hệ |
| public | Web root; index.php điều hướng trang, api/ nhận yêu cầu JSON |
| public/js, public/tainguyen | JavaScript theo màn hình, CSS và hình ảnh |
| database, docs | SQL, tài liệu tích hợp và các tài liệu tham chiếu giao diện |

- **Backend** đặt truy vấn trong Model, dùng `database()` và prepared statement. Endpoint kiểm tra method, session, CSRF và quyền trước khi thực hiện nghiệp vụ. Dùng transaction cho thao tác ghi nhiều bảng cùng phụ thuộc.
- **Frontend** giữ layout và module theo trang. Dùng `P.api` trong `Chung.js` cho API đã triển khai, giữ token trong bộ nhớ trang và lấy danh tính từ server. Xem [hợp đồng API](docs/API.md) và [phạm vi phân quyền](docs/PhanQuyen.md).
- **Git** nên dùng một nhánh cho mỗi đầu việc, commit theo thay đổi có thể kiểm thử và mở pull request để thành viên khác rà soát. Khi sửa hàm dùng chung hoặc hợp đồng API, báo trước cho người phụ trách phân hệ liên quan và cập nhật tài liệu trong cùng thay đổi.
- Trước khi gửi thay đổi, kiểm tra `git status --short` và `git diff --cached`. Chỉ chia sẻ cấu hình mẫu. Giữ cấu hình thật, mật khẩu, bản sao chứa thông tin kết nối và log trên máy cá nhân.

---

<p align="center">
  <i>IS207 - Phát triển ứng dụng Web</i>
</p>
