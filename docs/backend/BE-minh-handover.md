# Bàn giao BE/minh trước tích hợp Backend

Ngày 14/12/2026. Phạm vi: chuẩn bị commit/push riêng BE/minh, không merge BE/merge, không push BE/luong hoặc main. Nền `7b16000ce0ca58a6cb795c91fee60ad162cab72d`; origin/BE/minh và origin/BE/merge ở cùng nền khi fetch. BE/luong đã ở `56240498b58ee23a2eaa9002855a4395321fc55c`.

## Nội dung giao

F12 quản lý chi nhánh/kho; F14 đọc tồn SKU theo chi nhánh; F16/F18 danh mục/quản trị grooming; F17/F19 danh mục/quản trị loại phòng, phòng và gói giá. 49 operation dùng 19 action tiếng Việt, 31 GET và 18 POST. [Contract 2.0 và mapping](ActionNaming-v2.md); action cũ trả 404, không alias. Auth nền giữ nguyên sáu operation riêng.

Runtime không require Learn, test, báo cáo kiểm thử hoặc Composer/vendor. Không có composer.json/composer.lock trong nhánh local/nền này; chúng được thêm trên BE/luong, cần giữ khi tích hợp và chạy composer install theo lock sau đó. Không chép file từ nhánh đó vào BE/minh.

SQL, Config/database.php, Config/database.example.php, Core/Auth, AuthController, TaiKhoan, routes/web.php, public/index.php và asset nền đã tracked trong commit nền nên vẫn có khi pull; chúng không cần được thêm lại. Không import hoặc sửa DB trong lượt push.

## File thuộc commit

53 file dự kiến: 50 thêm, 3 sửa, 0 xóa. Ba file sửa: .gitignore, README.md, docs/API.md. 21 PHP mới (7 Controller, 7 Model, 7 API), run.bat, 10 tài liệu Backend và 18 báo cáo/bằng chứng kiểm thử được thêm. Danh sách:

- `.gitignore`
- `README.md`
- `docs/API.md`
- `run.bat`
- `app/Controllers/BangGiaLuuTruController.php`
- `app/Controllers/ChiNhanhController.php`
- `app/Controllers/DanhMucDichVuController.php`
- `app/Controllers/DichVuController.php`
- `app/Controllers/LoaiPhongController.php`
- `app/Controllers/PhongController.php`
- `app/Controllers/TonKhoController.php`
- `app/Models/BangGiaLuuTru.php`
- `app/Models/ChiNhanh.php`
- `app/Models/DanhMucDichVu.php`
- `app/Models/DichVu.php`
- `app/Models/LoaiPhong.php`
- `app/Models/Phong.php`
- `app/Models/TonKho.php`
- `public/api/bang-gia-luu-tru.php`
- `public/api/chi-nhanh.php`
- `public/api/danh-muc-dich-vu.php`
- `public/api/dich-vu.php`
- `public/api/loai-phong.php`
- `public/api/phong.php`
- `public/api/ton-kho.php`
- `docs/backend/ActionNaming-skill-proposal.md`
- `docs/backend/ActionNaming-v2.md`
- `docs/backend/F12.01.01.md`
- `docs/backend/F14.md`
- `docs/backend/F16_F18.md`
- `docs/backend/F17_F19_Backend.md`
- `docs/backend/F17_F19_Shared_Contract_Luong.md`
- `docs/backend/F17_Handover_My.md`
- `docs/backend/F19_Handover_Dinh.md`
- `docs/testing/ActionNaming-after-F12-results.json`
- `docs/testing/ActionNaming-after-F14-results.json`
- `docs/testing/ActionNaming-after-F16_F18-results.json`
- `docs/testing/ActionNaming-after-F17_F19-results.json`
- `docs/testing/ActionNaming-before-F12-results.json`
- `docs/testing/ActionNaming-before-F14-results.json`
- `docs/testing/ActionNaming-before-F16_F18-results.json`
- `docs/testing/ActionNaming-before-F17_F19-results.json`
- `docs/testing/ActionNaming-contract-results.json`
- `docs/testing/F12-results.json`
- `docs/testing/F12.01.01-results.json`
- `docs/testing/F12.01.02-results.json`
- `docs/testing/F14-results.json`
- `docs/testing/F14.md`
- `docs/testing/F16_F18-results.json`
- `docs/testing/F16_F18.md`
- `docs/testing/F17_F19-results.json`
- `docs/testing/F17_F19_TestReport.md`
- `docs/backend/BE-minh-handover.md`

Bằng chứng docs/testing được giữ vì contract dẫn tới chúng, không phải dependency runtime. Báo cáo trước đây có đường dẫn test và Learn cục bộ; không có nghĩa các thư mục đó được đưa vào commit. [Đề xuất Skill](ActionNaming-skill-proposal.md) là tài liệu nhóm PROPOSED, không phải thay đổi Skill chính thức.

## File giữ trên máy, không commit

- Learn/ và test/: tài liệu học và script thủ công; không được runtime/run.bat nạp; thêm ignore, không xóa file.
- Config/database.local.php, .env và bí mật: chỉ dùng trên máy; đã ignore. Config/database.example.php không có credential thật và đã tracked.
- docs/NhatKyThucHien-Minh.md: nhật ký cục bộ không cần để chạy/tích hợp.
- Các reference .agents đã di chuyển: thay đổi tổ chức Skill riêng, không đưa một phần move/delete vào commit Backend này. Bản tracked nền vẫn được giữ trên remote.
- public/js/DieuChuyenKho.js: local đã xóa một stub chỉ có comment, không có import/runtime sử dụng; không stage việc xóa FE trong lượt này. BE/luong cũng đã xóa file đó. Giữ trạng thái local để người phụ trách xử lý sau.
- vendor/node_modules/cache/log/IDE/backup: không đưa vào commit. Không có composer.json/lock local để stage, không tự tạo thay thế.

## Chạy trên máy khác

README hướng dẫn PHP >=8.2 với pdo_mysql, mbstring, session; MySQL 8.4; sao chép Config/database.example.php thành database.local.php và tự điền credential. SQL 01–06 dùng trên schema trống; 00 là script phá hủy, không chạy trên DB nhóm đang dùng; dữ liệu mẫu 08 dành cho DB thử, xem database/README.txt.

run.bat Windows dùng C:\xampp\php\php.exe nếu có, sau đó fallback php.exe trong PATH; session trong %TEMP%, webroot public và cổng 8000. Không phụ thuộc Learn/test/Composer. Cần MySQL đã chạy, cấu hình local và cổng 8000 trống. Trên hệ điều hành khác dùng php -S localhost:8000 -t public với session.save_path có quyền ghi. Không khởi chạy lại server/DB hoặc mở browser trong lượt chuẩn bị push.

## Kiểm tra

- PHP 8.2.12: 137 file PHP thuộc app/public/Config/routes, bỏ cấu hình local có secret, lint PASSED.
- require_once tất cả Controller: PASSED, không mở kết nối/ghi DB; pdo_mysql/mbstring/session có sẵn.
- 27 source/SQL hash trong bằng chứng ActionNaming-after vẫn khớp; 446 PASSED sau refactor và 147 PASSED kiểm contract là bằng chứng đã chạy trước lượt push, không giả là chạy lại trong lượt này.
- FE/Network/booking xuyên module vẫn NOT_CONNECTED/NOT_TESTED theo từng contract; chưa nghiệm thu code tích hợp với BE/luong.
- Trước commit kiểm staged content, file cấu hình/bí mật và diff whitespace. Không tạo test script trong bản push để làm dependency mới.
- Không có thay đổi schema hoặc logic nghiệp vụ trong lượt bàn giao. Việc cấu hình SMTP/reset trên máy khác vẫn theo docs/API_Auth.md.

## Đối chiếu BE/luong và BE/merge

Chỉ đọc remote bằng git fetch/show/diff; không áp code từ các nhánh khác.

| File/nhóm | Hiện trạng remote và việc cần review |
|---|---|
| docs/API.md | Cả hai nhánh cùng cập nhật registry; cần giữ đầy đủ endpoint hai bên, có nguy cơ conflict nội dung |
| README.md | BE/luong đổi thông tin Auth/alias; BE/minh bổ sung chạy local, bản giao; có thể phải ghép nội dung |
| app/Models/TaiKhoan.php | BE/luong thay credential stamp nội bộ và thêm hàm; wrapper accountById(id, stamp, lock=false) vẫn có. Minh không sửa file này; sau merge kiểm lại role/scope/session với stamp mới |
| app/Controllers/AuthController.php, public/api/auth.php | BE/luong chuyển thành wrapper sang XacThucController/xac-thuc.php. Minh giữ nền; giữ triển khai Lương khi tích hợp và kiểm consumer |
| public/index.php, routes/bi-danh-api.php | Lương thêm alias route; Minh không sửa index/routes. Kiểm trực tiếp bảy endpoint tiếng Việt dưới public/api trên cấu hình server chung |
| Config và app/Core/Auth.php | Không có diff giữa nền Minh và BE/luong ở thời điểm khảo sát. Không có conflict nội dung hiện thấy, vẫn cần cấu hình riêng mỗi máy |
| database/ | Không có diff hai nhánh so với nền; giữ bộ SQL hiện hành, không import phá hủy khi merge |
| composer.json/lock, Services/GuiMailDatLaiMatKhau.php | Chỉ Lương thêm PHPMailer và PHP ^8.2; Minh không tạo file trùng. Sau merge cài dependency theo lock, không commit vendor |
| Controller/Model/API của Minh | 21 file mới không trùng đường dẫn file Lương thêm; chưa thấy conflict add/add. Kiểm lại dependency Auth/SKU và nghiệp vụ sau merge |
| public/js/DieuChuyenKho.js | Remote Lương đã xóa stub; Minh không stage local deletion trong lượt này |
| BE/merge | Ở nền 7b16000 khi fetch, chưa có code mới của hai bên; không tác động ref/nhánh này |

Không dùng việc chưa trùng đường dẫn để kết luận đã INTEGRATION_TESTED. Các helper khóa F12/F18/F19 chỉ bảo vệ bên gọi tuân thủ hợp đồng; booking/đơn và các consumer Lương cần kiểm thử riêng sau merge.

## API cho Sheet Integration

URL tương đối khi webroot=public. Cột action là query parameter action; POST giữ body theo contract. 49 operation Minh + 6 Auth nền = 55 operation hiện có trên nhánh này; không gán API mới của Lương thành đã có trên BE/minh.

| Feature | Endpoint | Method | Action |
|---|---|---|---|
| Auth nền | /api/auth.php | GET | me |
| Auth nền | /api/auth.php | POST | forgot-password |
| Auth nền | /api/auth.php | POST | login |
| Auth nền | /api/auth.php | POST | logout |
| Auth nền | /api/auth.php | POST | register |
| Auth nền | /api/auth.php | POST | reset-password |
| F19 | /api/bang-gia-luu-tru.php | GET | chi-tiet |
| F19 | /api/bang-gia-luu-tru.php | GET | danh-sach |
| F17 | /api/bang-gia-luu-tru.php | GET | danh-sach-cong-khai |
| F19 | /api/bang-gia-luu-tru.php | POST | cap-nhat |
| F19 | /api/bang-gia-luu-tru.php | POST | cap-nhat-trang-thai |
| F19 | /api/bang-gia-luu-tru.php | POST | them |
| F12 | /api/chi-nhanh.php | GET | chi-nhanh-cua-toi |
| F12 | /api/chi-nhanh.php | GET | chi-tiet |
| F12 | /api/chi-nhanh.php | GET | chi-tiet-cong-khai |
| F12 | /api/chi-nhanh.php | GET | danh-sach |
| F12 | /api/chi-nhanh.php | GET | danh-sach-hoat-dong |
| F12 | /api/chi-nhanh.php | GET | kiem-tra-ngung-hoat-dong |
| F12 | /api/chi-nhanh.php | POST | cap-nhat |
| F12 | /api/chi-nhanh.php | POST | cap-nhat-trang-thai |
| F12 | /api/chi-nhanh.php | POST | them |
| F18 | /api/danh-muc-dich-vu.php | GET | chi-tiet |
| F18 | /api/danh-muc-dich-vu.php | GET | danh-sach |
| F16 | /api/danh-muc-dich-vu.php | GET | danh-sach-cong-khai |
| F18 | /api/danh-muc-dich-vu.php | POST | cap-nhat |
| F18 | /api/danh-muc-dich-vu.php | POST | cap-nhat-trang-thai |
| F18 | /api/danh-muc-dich-vu.php | POST | them |
| F16 | /api/dich-vu.php | GET | chi-nhanh-cung-cap |
| F18 | /api/dich-vu.php | GET | chi-nhanh-theo-dich-vu |
| F18 | /api/dich-vu.php | GET | chi-tiet |
| F16 | /api/dich-vu.php | GET | chi-tiet-cong-khai |
| F18 | /api/dich-vu.php | GET | danh-sach |
| F16 | /api/dich-vu.php | GET | danh-sach-cong-khai |
| F18 | /api/dich-vu.php | GET | theo-chi-nhanh |
| F18 | /api/dich-vu.php | POST | cap-nhat |
| F18 | /api/dich-vu.php | POST | cap-nhat-dich-vu-chi-nhanh |
| F18 | /api/dich-vu.php | POST | cap-nhat-trang-thai |
| F18 | /api/dich-vu.php | POST | them |
| F17 | /api/loai-phong.php | GET | chi-nhanh-cung-cap |
| F19 | /api/loai-phong.php | GET | chi-tiet |
| F17 | /api/loai-phong.php | GET | chi-tiet-cong-khai |
| F19 | /api/loai-phong.php | GET | danh-sach |
| F17 | /api/loai-phong.php | GET | danh-sach-cong-khai |
| F19 | /api/loai-phong.php | POST | cap-nhat |
| F19 | /api/loai-phong.php | POST | them |
| F19 | /api/phong.php | GET | chi-tiet |
| F19 | /api/phong.php | GET | danh-sach |
| F19 | /api/phong.php | GET | tong-hop |
| F19 | /api/phong.php | POST | cap-nhat |
| F19 | /api/phong.php | POST | cap-nhat-trang-thai |
| F19 | /api/phong.php | POST | them |
| F14 | /api/ton-kho.php | GET | kha-dung |
| F14 | /api/ton-kho.php | GET | kiem-tra-so-luong |
| F14 | /api/ton-kho.php | GET | nhieu-sku |
| F14 | /api/ton-kho.php | GET | theo-sku |

Minh kiểm commit trên BE/minh và tạo PR về BE/merge sau; tài liệu này không tự tạo hoặc merge PR.
