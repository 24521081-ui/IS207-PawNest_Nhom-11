# Kiểm tra giao diện Preview cổng 8015 — 22/12/2026

- Source: `fe/my-update`, HEAD `fe84c106c9ae1678fe8ab45437340f6ca27082cc`; working tree sạch trước khi sửa. Không thao tác commit/push/merge.
- Phạm vi: khung hiển thị VT03 và smoke Preview VT03/VT04. Theo bảng ownership: FE layout nội bộ/chăm sóc Định, kho Mỹ; handover hiện tại giao FE VT02–VT06 cho Mỹ. Editor trong task này: Codex theo yêu cầu sửa UI của người dùng. Backend phụ thuộc Minh (chăm sóc/kho), Lương (Auth); không chỉnh các phần đó.
- Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong clone. Đối chiếu bảng ownership hàng 4–12, 25–28, 32–55 và handover hiện hành; không cập nhật tiến độ Excel.

## Nguyên nhân và thay đổi

1. `KhungVanHanh.php` chuyển mọi route VT03 sang `KhungChamSoc.php`. Layout này dùng `.care-app/.care-sidebar/...`, nhưng `ReintegrationCareWorkspace.css` chỉ chứa style `.staff-body/.care-detail/...` của khung cũ; không có style bố cục hoặc giới hạn SVG cho layout mới. File CSS trả **200 text/css**, nhưng không khớp DOM. `public/js/ReintegrationCareWorkspace.js` được layout tham chiếu lại không tồn tại trong Git/source.
2. Bỏ nhánh chuyển sang layout chưa đủ assets, dùng lại toàn bộ khung VT03 đã có phía dưới cùng CSS/JS phù hợp. Không viết CSS mới hoặc thiết kế lại; không sửa `public/index.php`, route, Backend, Database, API, Auth.
3. Ban đầu có hai PHP server `-t public`: PID 10580 (`localhost`/IPv6) và 34428 (`127.0.0.1`/IPv4). Preview tại `localhost` trả 302 về đăng nhập; IPv4 mở được Preview. Không suy ra cwd cũ từ đối số tương đối. Đã dừng đúng hai tiến trình và chạy lại với document root tuyệt đối `C:/Users/anhhi/Documents/GitHub/PawNest-Clean/public`, working directory là repository này.
4. Cả hai server dùng `PAWNEST_ENV=development` để bật Preview local theo guard hiện hữu, session directory riêng tại `%TEMP%/PawNest-Clean-8015-sessions`. Không thay logic Auth. PID sau khởi động: 19876 (localhost), 12164 (127.0.0.1).
5. Không tìm thấy cấu hình `BASE_URL/base_url` trong PHP/JS ở `public`, `Config`, `app`. Các URL CSS/JS/ảnh là tương đối với `public/index.php`; URL font tương đối với stylesheet trong `tainguyen/`. Không cần thêm prefix `/public` hoặc sửa URL.

## Kết quả kiểm thử

PASSED: Chrome headless, 20 lượt tải (5 route × 2 host × 1440/390 px):

- `admin-preview&role=VT03`, `care-assignments&previewRole=VT03`, `care-stays&previewRole=VT03`.
- `admin-preview&role=VT04`, `warehouse-inventory&previewRole=VT04`.
- Tất cả document trả 200; các request tài nguyên quan sát được không có HTTP >=400 hoặc request failed; không lỗi JavaScript/Console; không tràn ngang document.
- CSS có CSSOM rules, font và ảnh tải thành công. SVG đầu trang VT03 rộng 15/18 px, VT04 18/22 px. Đã xem ảnh desktop và mobile của hai vai trò.
- `php -l app/Views/layouts/KhungVanHanh.php` và `git diff --check` đạt.
- Bằng chứng local (ignored): `test/ui-8015/results.json`, ảnh PNG cùng thư mục, script `test/ui-8015-check.cjs`, log `test/8015-*-stderr.log`. File `before.json` của lần chạy thử script được tạo sau sửa layout, không dùng làm bằng chứng trước sửa.

Giới hạn: kiểm tra hiển thị Preview; không đăng nhập thật, không ghi giao dịch/DB, không nghiệm thu API hoặc dữ liệu nghiệp vụ. Các thông báo chưa kết nối nguồn dữ liệu được giữ nguyên.

## Link test

- VT03: <http://localhost:8015/index.php?trang=admin-preview&role=VT03>
- VT04: <http://localhost:8015/index.php?trang=admin-preview&role=VT04>

Có thể thay `localhost` bằng `127.0.0.1`. Nếu tab cũ đang giữ cache, tải lại bằng Ctrl+F5. Preview yêu cầu chưa có phiên đăng nhập thật theo guard hiện có.
