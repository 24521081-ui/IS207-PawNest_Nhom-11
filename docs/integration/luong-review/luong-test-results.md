# Kết quả kiểm thử phía Lương · 11/12/2026

## Môi trường và lệnh

- Checkout `luong`, HEAD `344b13f` cùng working tree cục bộ. Dùng PHP CLI 8.2.12, MySQL Community 8.4.11 và Python requests cho HTTP. PHP dùng PDO MySQL, session và mbstring. `database()` kết nối read-only tới `paw_nest` ở cổng 3306, utf8mb4, session timezone SYSTEM. Đã kiểm metadata Tai_Khoan có 0 cột của reset kiểu cũ.
- Thử ghi chỉ trên **một MySQL tạm độc lập** với datadir tạm và port loopback riêng. Chạy mysqld với `--no-defaults --initialize-insecure --datadir=<thu-muc-tam>`, sau đó start loopback port riêng. Tạo schema thử và nạp năm CREATE TABLE của Tai_Khoan, Vai_Tro, Khach_Hang, Nhan_Vien, Chi_Nhanh cùng seed role từ `database/01_Tables.sql`. Những gì cần ghi dùng fixture riêng. Kết thúc dừng PHP/MySQL/SMTP test và dọn thư mục tạm. DB 3306 chỉ nhận truy vấn đọc.
- Dùng hai PHP worker chính và một worker với khóa sai để kiểm 503, chạy `php -d session.save_path=<session-tam> -d SMTP=127.0.0.1 -d smtp_port=<relay-tam> -S 127.0.0.1:<port-worker> -t public`. Relay SMTP giả lập Python chỉ nghe loopback. Cấu hình DB, khóa ký, URL, quota path và email thử được truyền qua environment test. Không ghi các giá trị nhạy cảm trong báo cáo. Script test tạm không đóng gói.
- Chạy `php -l` trên 116 file PHP trong app, Config, public, routes, bỏ cấu hình local. Kiểm chuỗi require bằng đường dẫn thực, chạy Reflection sau require Controller để in signature. So bảng route bằng parser đọc file, kiểm view/module tồn tại. So SQL bằng SHA-256 với bảng checksum Minh và ZIP baseline. Chạy `git diff --check`.

Các bước chạy lại dùng mô hình trên. Trong client HTTP, mở cookie jar, gọi GET me để lấy CSRF khách, gửi POST JSON cùng header, rồi kiểm status, envelope và row DB thử. Sau login sử dụng CSRF mới. Khi thử reset, lấy token từ thư loopback trong bộ nhớ. Để kiểm hash-bound stamp, mở hai cookie jar trước reset và gọi me lại từ cả hai sau khi đổi mật khẩu. Scope được thử bằng PHP CLI nạp Auth thật, session riêng và fixture DB thử, kết hợp route HTML bảo vệ.

## Ca đã chạy

| ID | Thao tác và kỳ vọng | Kết quả | Trạng thái |
|---|---|---|---|
| QA-01 | Lint, require chain, Reflection, 33 route, view/JS paths | 116 file parse tốt. Chain hợp lệ. Signature khớp tài liệu. Hai bảng 33 route bằng nhau. | TESTED |
| QA-02 | PDO metadata/live và checksum DDL | Kết nối read-only qua PDO thành công. 10/10 SHA-256 SQL trùng báo cáo Minh và ZIP trước. DB live không có cột reset cũ. | TESTED |
| QA-03 | GET me khách, HTML tài khoản khách, action lạ, sai method | 401 JSON có CSRF, HTML 302 tới login, 404 và 405. | TESTED |
| QA-04 | Register hợp lệ, thiếu/sai confirm, trùng Email và SDT | Hợp lệ 201 VT01 và đúng một hồ sơ liên kết. Thiếu/sai confirm 400 trước tạo tài khoản. Hai ca trùng đều 409. | TESTED |
| QA-05 | Login email legacy, login SĐT, sai mật khẩu và email vắng mặt | Hai ca đúng 200; sai mật khẩu và email lạ cùng message/401. Cookie đổi lúc login; me giữ hồ sơ đúng. | TESTED |
| QA-06 | Tài khoản khóa; role/chủ/chi nhánh | Login tài khoản khóa 403. VT01 đúng chủ qua, khác chủ 403. VT02–VT05 đúng chi nhánh qua, sai/thiếu 403. VT06 qua bước scope. Role sai và staff mở trang khách trả 403. | TESTED |
| QA-07 | CSRF thiếu/sai, reset confirm sai | POST quên/reset thiếu/sai header 403. Confirm reset sai 400. | TESTED |
| QA-08 | Forgot hợp lệ, email vắng mặt, khóa, gửi lặp, key lỗi | Cùng 200 khi đủ cấu hình; relay giả lập nhận đúng một thư khi đủ điều kiện. Quota áp dụng giữa worker/cookie, X-Forwarded-For tự gửi không tạo lượt. Key sai trả 503. | TESTED |
| QA-09 | Token dạng sai, sửa payload/chữ ký, hết hạn đã ký, sai mục đích đã ký, đổi email, khóa sau cấp | Các ca trả 400. Token trong thư có đúng claim, đúng chữ ký và hạn 900 giây. Trạng thái tài khoản khóa được giữ. | TESTED |
| QA-10 | Hai PHP worker reset cùng token, thử lại và dùng token khác ràng với hash cũ | Một 200, một 400. Hai lần dùng sau đều 400. Không thấy token trong JSON, log PHP thử và file quota. | TESTED |
| QA-11 | Phiên cũ, đăng nhập lại và logout | Hai phiên đăng nhập trước reset nhận me 401, mật khẩu cũ 401, mới 200. Logout 200 rồi me 401. | TESTED |

## Phạm vi còn thiếu

- **BLOCKED** Đăng ký qua form hiện thiếu confirm. Trình duyệt và SMTP thật chưa thử. Landing reset, URL HTTPS, quota ngoài web root, khóa ổn định và relay cần được cấp trên môi trường đích.
- **PARTIAL** Guard chi nhánh và sở hữu đã thử ở helper. Chưa có endpoint kho/đặt lịch/tài chính để thử scope end-to-end. Cửa hàng còn màn demo. Chưa xác minh cách deploy hai bản trên nhiều máy, cookie HTTPS và session timeout cấu hình đích.
- **PROPOSED** PHP Service liên phân hệ. Các procedure tài chính, kho, POS và rollback/side effects mới đối chiếu bằng source SQL. Chưa chạy kiểm thử nghiệp vụ toàn bộ database hoặc import schema đang dùng.
- Chưa xác minh checkout và config thật trên máy Minh. Test của Minh trong báo cáo là bằng chứng lịch sử riêng. Chưa chạy browser/Node syntax ở lượt review này.

[Phản hồi kỹ thuật](luong-backend-review.md) · [Hợp đồng xác thực](luong-auth-contract.md).
