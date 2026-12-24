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
2. Dùng MySQL 8.4. Cấu hình kết nối theo bước 3 rồi [cài PA3-B và dữ liệu S2](database/README.txt) trên schema mới. Chọn cùng schema bằng biến môi trường `PAWNEST_DB_NAME` trước khi chạy ứng dụng.
3. Tại thư mục gốc, nếu chưa có cấu hình local, chạy lệnh PowerShell bên dưới. Mở bản sao và điền user, password MySQL của mình. Kết nối mặc định dùng `paw_nest` và UTF-8. Các biến môi trường `PAWNEST_DB_HOST`, `PAWNEST_DB_PORT`, `PAWNEST_DB_USER`, `PAWNEST_DB_PASSWORD` có thể ghi đè từng giá trị.

   ```powershell
   if (!(Test-Path Config/database.local.php)) {
       Copy-Item Config/database.example.php Config/database.local.php
   }
   ```

4. Kiểm [runtime theo tính năng](#yêu-cầu-runtime-theo-tính-năng), chạy `php -S localhost:8000 -t public` từ gốc dự án, mở [PawNest local](http://localhost:8000). Dùng endpoint tiếng Việt trong [API](docs/API.md). Để tạo tài khoản thử với trường xác nhận bắt buộc, dùng request đăng ký trong tài liệu API xác thực bên dưới, sau đó đăng nhập từ trang web. Thư mục `session.save_path` trong PHP cần có quyền ghi.

Để chạy trên máy đã chuẩn bị S2, mở PowerShell tại gốc repo và chạy `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\chay-demo-fullstack.ps1 -Database pn_s2 -Port 8015`. Truy cập [đăng nhập demo](http://localhost:8015/index.php?trang=dang-nhap). Tên mặc định `paw_nest` trên máy Minh vẫn là schema cũ 54 bảng. Khi dùng bước 4 hoặc `run.bat`, đặt `$env:PAWNEST_DB_NAME = 'pn_s2'` trước khi khởi chạy. Xem [chuẩn bị CN02](database/README.txt), [kịch bản từng chi nhánh](database/FINAL_SAMPLE_DATA_OVERVIEW.md) và [báo cáo kiểm thử](database/FINAL_IMPLEMENTATION_REPORT.md).

[Tài khoản demo S2](database/DEMO_ACCOUNTS.md) chỉ dùng trong môi trường đồ án. Hợp đồng tám action Auth và cách kiểm tra tài khoản bằng Workbench có trong [bàn giao xác thực](docs/API_Auth.md).

Quên mật khẩu dùng HMAC-SHA256 và PHPMailer qua SMTP STARTTLS. Chạy `composer install` rồi sao chép `Config/mail.example.php` thành `Config/mail.local.php` nếu chưa có. Điền thông tin SMTP, khóa HMAC và URL đặt lại trên máy mình. Git bỏ qua file local. Biến môi trường ghi đè theo từng khóa. [Hướng dẫn vận hành Auth](docs/Auth_Operations.md#cấu-hình-gmail-smtp-và-chạy-php).

Trên Windows có thể chạy `run.bat` tại gốc repository. Script dùng `C:\xampp\php\php.exe` nếu có, nếu không sẽ tìm `php.exe` trong PATH; MySQL vẫn phải được cài, chạy và cấu hình riêng theo bước 2–3. Script cấp thư mục session có quyền ghi trong `%TEMP%` và phục vụ `public` tại cổng 8000. Trên hệ điều hành khác dùng lệnh PHP ở bước 4.

Backend hiện có **20 entry PHP** trong `public/api/` (13 Lương, 7 Minh), gồm `kho.php`, `thanh-toan.php` và `bao-cao.php`. Số 14 endpoint/103 action là mốc refactor lịch sử. [Kiểm kê entry](docs/integration/luong-review/luong-final-fix.md#kiểm-kê-entry-api) · [Hợp đồng API](docs/API.md) · [Đối chiếu tên sau merge](docs/integration/luong-review/backend-vietnamese-naming-post-merge.md). Kho dùng `phan_he` cùng action, không đếm mỗi phân hệ thành endpoint mới. POS hỗ trợ tiền mặt và QR demo; giảm thủ công tiếp tục PENDING. Hợp đồng nhận trả và hoàn demo theo API hiện hành.

### Yêu cầu runtime theo tính năng

| Phạm vi | Điều kiện |
|---|---|
| Cơ bản | PHP `^8.2` (8.x), MySQL 8.4 với schema và routine PA3-B; PDO/pdo_mysql, session, mbstring; document root `public/`. |
| Composer/vendor | Composer 2, `composer install` theo lockfile, `composer check-platform-reqs`. Root yêu cầu openssl; lockfile còn yêu cầu iconv, ctype, filter, hash, json. PHPMailer và BaconQrCode đã khóa; không chạy update khi cài máy mới. |
| Upload | fileinfo, GD hỗ trợ JPEG/PNG/WebP; `file_uploads=On`, `upload_max_filesize>=5M`, `post_max_size` lớn hơn upload tối đa để đủ multipart, ví dụ `6M`/`8M`. Thiếu module trả 503 ở upload, không chặn toàn bộ Auth. |
| Geoapify | Cần cURL, chứng chỉ CA hợp lệ và biến môi trường `PAWNEST_GEOAPIFY_API_KEY` trong tiến trình PHP để định vị giao hàng. Khởi động lại tiến trình sau khi đặt biến. Không cần khóa để quản lý địa chỉ hoặc nhận tại cửa hàng. |
| Thanh toán demo | QR demo dùng BaconQrCode. Cấu hình DB thử biệt lập và danh sách khách demo theo [API](docs/API.md). Kênh payOS đã ngừng gọi mạng. |
| SMTP/reset | PHPMailer, openssl/CA cho STARTTLS, relay và khóa HMAC local; session/quota ngoài public có quyền ghi. |

Composer platform không kiểm GD/fileinfo tùy tính năng, giới hạn HTTP hay quyền thư mục. [Script kiểm môi trường](scripts/kiem-tra-moi-truong.php) chỉ đọc extension/quyền đường dẫn, không đọc credential hoặc kết nối DB:

```powershell
php -v
php --ini
php -m
composer install
composer check-platform-reqs
php scripts/kiem-tra-moi-truong.php
php -d extension=gd -d upload_max_filesize=6M -d post_max_size=8M scripts/kiem-tra-moi-truong.php --upload --geoapify --demo --mail
```

Chỉ dùng `-d extension=gd` nếu GD chưa được nạp và máy có module đó. Khi triển khai, bật module bằng php.ini của đúng SAPI. Linux dùng cùng lệnh kiểm, ví dụ `php -d upload_max_filesize=6M -d post_max_size=8M scripts/kiem-tra-moi-truong.php --upload`; cài/bật module của đúng bản PHP trước. Runtime Windows đã thử; Linux **NOT TESTED**.

Tạo thư mục ngoài `public/`, chỉ tài khoản chạy PHP được ghi: ảnh `PAWNEST_UPLOAD_DIR` (mặc định `var/anh`), session `session.save_path`, quota `PAWNEST_RESET_RATE_DIR` (mặc định thư mục tạm riêng của app). Đặt biến quota/reset nếu muốn script kiểm đúng đường tùy biến. Kiểm dung lượng trống/quota và quyền của tài khoản web server; script chỉ đọc quyền CLI, không chứng nhận quyền Apache/FPM hoặc dung lượng cho mọi lần tải. Giới hạn body proxy/Apache/FPM cũng phải đủ multipart. Dùng root `public`, không phục vụ Config/vendor/var.

Chỉ sao chép `Config/{database,mail}.example.php` sang tên `.local.php` tương ứng nếu chưa có. Kiểm tra bằng `git check-ignore Config/database.local.php Config/mail.local.php Config/payos.local.php` và `git ls-files 'Config/*local*'` (kết quả lệnh sau phải rỗng). Không in nội dung local hoặc biến bí mật. Lệnh kiểm tra môi trường chỉ kiểm tra cURL và sự hiện diện của khóa Geoapify khi dùng `--geoapify`. Lệnh không gọi nhà cung cấp, gửi mail, giao dịch tiền thật hoặc mở webhook công khai.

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
