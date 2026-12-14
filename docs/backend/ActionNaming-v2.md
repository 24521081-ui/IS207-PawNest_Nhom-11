# Chuẩn hóa action API — Contract 2.0

Ngày 14/12/2026. Branch trước sửa: `main`; HEAD: `7b16000ce0ca58a6cb795c91fee60ad162cab72d`. Worktree đã có sửa/xóa/untracked trước task, gồm reference Skill, nhật ký và public/js/DieuChuyenKho.js bị xóa; giữ các thay đổi đó. Không commit/push/merge.

**Breaking Change** được người dùng yêu cầu trong task: 7 endpoint, 49 operation, 31 GET, 18 POST và 19 tên action. Không alias; tên cũ trả 404 theo allowlist hiện hành. Contract tên action IMPLEMENTED; tích hợp consumer NOT_CONNECTED, review nhóm PENDING. Nghiệp vụ, SQL, role/scope, CSRF/session/cookie, payload, JSON và HTTP status giữ nguyên. Không đổi tên hàm.

## Mapping chuẩn

| Action cũ | Action mới |
|---|---|
| list | danh-sach |
| detail | chi-tiet |
| active-list | danh-sach-hoat-dong |
| public-list | danh-sach-cong-khai |
| public-detail | chi-tiet-cong-khai |
| my-branch | chi-nhanh-cua-toi |
| create | them |
| update | cap-nhat |
| update-status | cap-nhat-trang-thai |
| check-deactivate | kiem-tra-ngung-hoat-dong |
| by-sku | theo-sku |
| availability | kha-dung |
| check-quantity | kiem-tra-so-luong |
| batch | nhieu-sku |
| available-branches | chi-nhanh-cung-cap |
| branch-list | theo-chi-nhanh |
| service-branches | chi-nhanh-theo-dich-vu |
| update-branch-service | cap-nhat-dich-vu-chi-nhanh |
| summary | tong-hop |

## Dependency và bàn giao

Đã rà API, Controllers, Models/Core, Views, public/js, routes, config, test, docs, Learn và .agents/skills bằng danh sách file và tìm tham chiếu endpoint/action; không có tests/ trong workspace. Các thư mục test và file untracked được kiểm cùng source tracked. Excel gốc không có trong workspace; phân công theo team-ownership, hàng 13–20: Minh BE; Mỹ public catalog/tồn; Định quản trị; Lương Auth/SKU/dependency.

Chuỗi hiện có: HTTP client → API PHP → bootstrap CSRF → action/method → guard/CSRF/JSON khi POST → Controller (quyền/phạm vi/validation) → Model → PDO/DB. View → JavaScript → P.api chưa nối bảy endpoint: **NOT_CONNECTED**, không tự triển khai kết nối. Đã rà ChiNhanh.js, SanPham.js, Kho.js, DichVu.js, LuuTru.js, DatLich.js, DatHang.js, GioHang.js, Chung.js nếu tồn tại và toàn bộ JS/View; không có caller cần đổi. Chung.js giữ nguyên. Không đánh dấu Network/UI/E2E PASSED.

Phần phụ thuộc action đã đổi: role VT05/VT06 khi sửa F12; POST cấu hình dịch vụ F18; match role và giới hạn VT03/VT05/VT06 trong F19; nhánh public trả trước admin guard; xác định create/them trả 201; chọn xử lý body, trạng thái và quantity/batch. So ngược mapping ở 13 file production API/Controller khôi phục đúng nội dung trước sửa (chuẩn hóa newline), xác nhận không đổi SQL/nhánh nghiệp vụ ngoài chuỗi action.

## File sửa và nguồn kiểm tra

- `Learn/F19.md`
- `docs/backend/F19_Handover_Dinh.md`
- `Learn/F18.md`
- `docs/backend/F17_Handover_My.md`
- `Learn/F17.md`
- `docs/backend/F17_F19_Shared_Contract_Luong.md`
- `Learn/F16.md`
- `docs/backend/F17_F19_Backend.md`
- `Learn/F14.md`
- `docs/backend/F16_F18.md`
- `docs/backend/F14.md`
- `Learn/F12-Quản lý chi nhánh.md`
- `docs/backend/F12.01.01.md`
- `app/Controllers/TonKhoController.php`
- `app/Controllers/PhongController.php`
- `app/Controllers/LoaiPhongController.php`
- `app/Controllers/DichVuController.php`
- `app/Controllers/DanhMucDichVuController.php`
- `app/Controllers/BangGiaLuuTruController.php`
- `test/F17_F19_cases.php`
- `test/F16_F18_cases.php`
- `test/F14_cases.php`
- `test/F12_cases.php`
- `test/F12_01_01.php`
- `public/api/bang-gia-luu-tru.php`
- `public/api/ton-kho.php`
- `public/api/phong.php`
- `public/api/loai-phong.php`
- `public/api/dich-vu.php`
- `public/api/danh-muc-dich-vu.php`
- `public/api/chi-nhanh.php`
- `docs/API.md`: đăng ký contract mới, giữ nguyên contract Auth.
- `test/ActionNaming.php`: test 147 ca từ chối ở API thật qua PHP process, kiểm status và envelope; không truy vấn nghiệp vụ.
- `docs/backend/ActionNaming-skill-proposal.md`: đề xuất PROPOSED, không sửa Skill chính thức.
- Báo cáo mới trong `docs/testing/ActionNaming-*`; các JSON kết quả lịch sử giữ nguyên.

Các tài liệu contract/Learn hiện hành được cập nhật tên và thêm ghi chú version 2.0. Learn F12 hiện là `Learn/F12-Quản lý chi nhánh.md`, giữ tên đã có. Không dùng báo cáo cũ để gán PASSED cho version mới. [Đề xuất Shared Skill](ActionNaming-skill-proposal.md) chờ nhóm review; task không tự gửi Slack/email hoặc sửa Skill chính thức.

## Ma trận operation

BE=IMPLEMENTED (đổi tên); FE=NOT_CONNECTED. Test method/legacy/unknown là 3 ca riêng cho từng operation; hồi quy nghiệp vụ theo suite nêu ở kết quả bên dưới.

| Feature | API Endpoint | Action cũ | Action mới | Method | BE | FE | Docs | Test |
|---|---|---|---|---|---|---|---|---|
| F17 | public/api/bang-gia-luu-tru.php | public-list | danh-sach-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/bang-gia-luu-tru.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/bang-gia-luu-tru.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/bang-gia-luu-tru.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/bang-gia-luu-tru.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/bang-gia-luu-tru.php | update-status | cap-nhat-trang-thai | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F14 | public/api/ton-kho.php | by-sku | theo-sku | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F14 | public/api/ton-kho.php | availability | kha-dung | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F14 | public/api/ton-kho.php | check-quantity | kiem-tra-so-luong | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F14 | public/api/ton-kho.php | batch | nhieu-sku | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | summary | tong-hop | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/phong.php | update-status | cap-nhat-trang-thai | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F17 | public/api/loai-phong.php | public-list | danh-sach-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F17 | public/api/loai-phong.php | public-detail | chi-tiet-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F17 | public/api/loai-phong.php | available-branches | chi-nhanh-cung-cap | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/loai-phong.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/loai-phong.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/loai-phong.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F19 | public/api/loai-phong.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F16 | public/api/dich-vu.php | public-list | danh-sach-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F16 | public/api/dich-vu.php | public-detail | chi-tiet-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F16 | public/api/dich-vu.php | available-branches | chi-nhanh-cung-cap | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | update-status | cap-nhat-trang-thai | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | branch-list | theo-chi-nhanh | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | service-branches | chi-nhanh-theo-dich-vu | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/dich-vu.php | update-branch-service | cap-nhat-dich-vu-chi-nhanh | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F16 | public/api/danh-muc-dich-vu.php | public-list | danh-sach-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/danh-muc-dich-vu.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/danh-muc-dich-vu.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/danh-muc-dich-vu.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/danh-muc-dich-vu.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F18 | public/api/danh-muc-dich-vu.php | update-status | cap-nhat-trang-thai | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | list | danh-sach | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | active-list | danh-sach-hoat-dong | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | detail | chi-tiet | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | public-detail | chi-tiet-cong-khai | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | my-branch | chi-nhanh-cua-toi | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | create | them | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | update | cap-nhat | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | check-deactivate | kiem-tra-ngung-hoat-dong | GET | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |
| F12 | public/api/chi-nhanh.php | update-status | cap-nhat-trang-thai | POST | IMPLEMENTED | NOT_CONNECTED | IMPLEMENTED | PASSED: 404/405/unknown; xem suite |

## Tham chiếu cũ còn lại

Tên tiếng Anh chỉ giữ trong mapping/changelog này, bộ test từ chối legacy, báo cáo lịch sử và tài liệu của API ngoài phạm vi. API Auth (me/register/login/logout/forgot-password/reset-password) thuộc Lương giữ nguyên. Quy tắc Shared Skill cũ là nguồn nhóm đang review, không đổi âm thầm. Không có alias.

## Kiểm thử và giới hạn

Môi trường chạy: PHP 8.2.12, MySQL 8.4 local; hai bản sao source trước/sau, fixture MySQL riêng từng suite, không ghi dữ liệu nghiệp vụ live. Suite F12 có preflight SELECT trên DB local và so hash trước/sau; bản sao cấu hình local chỉ dùng cho preflight và đã xóa sau chạy, không đưa vào báo cáo. Session/DB fixture của suite đều được dọn và process đã dừng.

| Suite | Trước: PASSED | Sau: PASSED | NOT_TESTED mỗi lần |
|---|---:|---:|---:|
| F12 | 138 | 138 | 1 |
| F14 | 50 | 50 | 5 |
| F16_F18 | 124 | 124 | 13 |
| F17_F19 | 134 | 134 | 4 |

Tổng 446 PASSED trước và 446 PASSED sau; không FAILED/BLOCKED ở lần chạy tuần tự hoàn tất. 23 mục NOT_TESTED về consumer/UI/booking và cạnh tranh xuyên module vẫn giữ nguyên. Bài test mới `test/ActionNaming.php`: **147 PASSED** (49 action cũ → 404, 49 sai method → 405, 49 action không tồn tại → 404), kiểm envelope success/message/data/csrf_token và lỗi data=null. Không lưu giá trị token.

Đã lint 25 file PHP ở API/Controller/test: PASSED. Không sửa JS; không có Node trên PATH/vị trí thông thường nên JS syntax runtime NOT_TESTED, UI/Network NOT_TESTED. Tìm lại action cũ trong production bảy API và Controller: không còn; tìm URL action cũ trong source/test/contract/Learn: không còn caller hoạt động (mapping test legacy được giữ để từ chối). Các hàm kỹ thuật Auth/P.api giữ nguyên.

Lần thử ban đầu chạy suite song song cùng một bản sao làm ca PROTECTED-FILES thấy báo cáo F14 thay đổi; F12 cũng thiếu cấu hình local trong bản sao. Đây là lỗi bố trí môi trường test; đã chạy lại **tuần tự** với cấu hình preflight phù hợp, kết quả bảng trên thay thế lần thử ban đầu. Không sửa assertion để né lỗi.

Bằng chứng mới:
- [before F12](../testing/ActionNaming-before-F12-results.json)
- [before F14](../testing/ActionNaming-before-F14-results.json)
- [before F16_F18](../testing/ActionNaming-before-F16_F18-results.json)
- [before F17_F19](../testing/ActionNaming-before-F17_F19-results.json)
- [after F12](../testing/ActionNaming-after-F12-results.json)
- [after F14](../testing/ActionNaming-after-F14-results.json)
- [after F16_F18](../testing/ActionNaming-after-F16_F18-results.json)
- [after F17_F19](../testing/ActionNaming-after-F17_F19-results.json)
- [147 ca contract](../testing/ActionNaming-contract-results.json).

Chạy lại 147 ca: `C:\xampp\php\php.exe test/ActionNaming.php`. Suite đầy đủ nhận đường dẫn mysqld, F12 thêm đối số F12. Cần chạy trên **bản sao root** với docs/testing riêng, vì runner gốc ghi tên report cũ; không chạy song song các suite cùng report root. Chỉ cấu hình preflight F12 có SELECT tới local DB; ghi nghiệp vụ luôn vào MySQL tạm do runner khởi tạo.

## Diff và nghiệm thu

`git diff --stat` ở worktree hiện có: 25 file tracked, 72 insertions, 656 deletions; phần lớn là thay đổi có trước task (Skill move, nhật ký và JS bị xóa). Riêng tracked của task là `docs/API.md` +2/-0. Các file feature và Learn vốn untracked nên Git stat không thể hiện diff nội dung của lượt này.

Đối chiếu snapshot trước task cho 31 file đã có: +718/-679 dòng; đây là thống kê riêng lượt refactor, gồm đổi action và chú thích version. Thêm API registry +2/-0; các file báo cáo/test/proposal mới được liệt kê ở trên.

| File từ snapshot | Dòng thêm | Dòng bỏ |
|---|---:|---:|
| Learn/F19.md | 46 | 43 |
| docs/backend/F19_Handover_Dinh.md | 14 | 11 |
| Learn/F18.md | 39 | 36 |
| docs/backend/F17_Handover_My.md | 14 | 11 |
| Learn/F17.md | 17 | 14 |
| docs/backend/F17_F19_Shared_Contract_Luong.md | 9 | 6 |
| Learn/F16.md | 21 | 18 |
| docs/backend/F17_F19_Backend.md | 30 | 27 |
| Learn/F14.md | 28 | 25 |
| docs/backend/F16_F18.md | 51 | 48 |
| docs/backend/F14.md | 23 | 20 |
| Learn/F12-Quản lý chi nhánh.md | 33 | 30 |
| docs/backend/F12.01.01.md | 77 | 74 |
| app/Controllers/TonKhoController.php | 5 | 5 |
| app/Controllers/PhongController.php | 8 | 8 |
| app/Controllers/LoaiPhongController.php | 7 | 7 |
| app/Controllers/DichVuController.php | 11 | 11 |
| app/Controllers/DanhMucDichVuController.php | 6 | 6 |
| app/Controllers/BangGiaLuuTruController.php | 8 | 8 |
| test/F17_F19_cases.php | 71 | 71 |
| test/F16_F18_cases.php | 81 | 81 |
| test/F14_cases.php | 37 | 37 |
| test/F12_cases.php | 53 | 53 |
| test/F12_01_01.php | 3 | 3 |
| public/api/bang-gia-luu-tru.php | 2 | 2 |
| public/api/ton-kho.php | 2 | 2 |
| public/api/phong.php | 3 | 3 |
| public/api/loai-phong.php | 2 | 2 |
| public/api/dich-vu.php | 3 | 3 |
| public/api/danh-muc-dich-vu.php | 2 | 2 |
| public/api/chi-nhanh.php | 12 | 12 |

Không đổi database/, Model, Core/Auth, AuthController, auth.php, FE/CSS/View hoặc Skill chính thức. Chưa commit, push hoặc merge; giữ main/HEAD nêu đầu file để Minh review diff.

## Phối hợp còn lại

- Mỹ/Định: nhận contract action mới khi nối UI; không coi mock hiện tại đã tích hợp. Bảng operation ghi NOT_CONNECTED.
- Lương: Auth giữ nguyên; consumer PHP không đổi chữ ký. Booking/đơn tương lai cần dùng contract hiện hành và khóa theo hợp đồng sẵn có.
- Minh và nhóm: review [đề xuất Shared Skill](ActionNaming-skill-proposal.md), xác nhận thông báo thay đổi API cho các consumer bên ngoài workspace nếu có; chưa có bằng chứng các consumer đó tồn tại.
- Excel gốc không có để xác minh editor trực tiếp. Không sửa file FE đang làm; không gửi thông điệp ra ngoài thay mặt nhóm.
