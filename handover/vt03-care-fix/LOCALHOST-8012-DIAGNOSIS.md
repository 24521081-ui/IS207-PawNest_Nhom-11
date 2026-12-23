# VT03 — localhost:8012, kiểm tra ngày 23/12/2026

Trạng thái: đã xác định nguyên nhân tại SQL; chưa thay đổi code nghiệp vụ, cấu hình, API, schema hoặc dữ liệu. Chưa khôi phục được lịch thật do thiếu dữ liệu nguồn và thông tin môi trường đích.

## Phạm vi

Branch `fe/my-update`, HEAD `a9ca441`. Giữ nguyên các thay đổi có sẵn trong worktree. Theo reference phân công: Định FE chăm sóc; Minh BE booking/lưu trú; Lương dependency nhân viên/quyền. Checkout không có thư mục `BanGiao` chứa workbook để đối chiếu hàng Excel gốc.

## Bằng chứng hiện tại

- Tiến trình PHP PID 10352: `C:\xampp\php\php.exe -S localhost:8012 -t public`; listener IPv6 `::1:8012`. Asset `js/CareWorkspace.js` trả 200 và khớp dấu nhận diện source workspace.
- PDO từ cấu hình hiện tại: MySQL **8.4.13**, cổng **3307**, database **paw_nest**. Chi nhánh **CN01 / PawNest Thảo Điền** tồn tại.
- `paw_nest`: `Dat_Lich=0`, `CT_Dat_DV=0`, `PC_DV=0`, `Dich_Vu=0`. Không có dịch vụ hoặc phân công ngày **2026-12-23**.
- Thiếu `PC_Luu_Tru`, `Phan_Ca_Cham_Soc`, `Nhiem_Vu_Luu_Tru`. Không thể suy ra ca nhân viên từ dữ liệu trống.
- CLI gọi trực tiếp `danhSachVongDoiDichVu` với danh tính VT03 đọc từ DB, bộ lọc ngày 2026-12-23: `PDOException`, SQLSTATE **42S02**, MySQL **1146**, `Table 'paw_nest.pc_luu_tru' doesn't exist`, tại `app/Models/VongDoiDichVu.php:115`.
- Chuỗi FE: `CareWorkspace.js::load` → GET `api/dich-vu-dat-lich.php?action=danh-sach&page=1&page_size=100&ngay=dich-vu&tu_ngay=2026-12-23&den_ngay=2026-12-23` → controller đọc → Model. Scope VT03 và nguồn công việc đều truy vấn `PC_Luu_Tru`. Endpoint bắt `Throwable`, trả HTTP 500 với thông báo người dùng đã thấy.
- Playwright/Chrome chạy trực tiếp 8012: đăng nhập bằng tài khoản demo lịch sử trả **401**; sau đó URL lịch chuyển về đăng nhập. Không phát hiện JS exception trong lượt này; Console có 401 và `ERR_NETWORK_ACCESS_DENIED` từ tài nguyên ngoài. Đây không phải bằng chứng đã kiểm lịch trong phiên VT03 hợp lệ.
- DB hiện tại có `test.vt03@pawnest.local`; chưa có mật khẩu để kiểm API/Network của lịch trong phiên đăng nhập thật. Không thay mật khẩu, tạo session giả hoặc sửa tài khoản.
- PHP 8.2.12 cấu hình `error_log=C:\xampp\php\logs\php_error_log`; không đọc được file hiện hữu tại đường dẫn này trong lượt kiểm tra. PHP built-in server chạy từ terminal, không có file stderr 8012 được xác định. Các log trong `var/` thuộc cổng demo khác, không dùng làm bằng chứng lỗi hiện tại. Exception SQL nêu trên được tái hiện trực tiếp tại Model.

## Database khác, chỉ đối chiếu đọc

`pawnest_fullstack_demo_20261223_v2` có 8 dịch vụ ngày 23/12/2026, có `PC_Luu_Tru` và `Nhiem_Vu_Luu_Tru`, nhưng **không có `Phan_Ca_Cham_Soc`**. Các DB demo execution/final cũng có 8 dịch vụ nhưng thiếu bảng phân ca. Không coi dữ liệu demo này là môi trường chính thức khi chưa xác nhận.

## Báo cáo trước thay đổi Backend/schema

1. Cần xác nhận database đích và credential VT03 hiện hành. Đổi `Config/database.local.php` áp dụng chung cho các vai trò, nên chưa thực hiện để giữ VT02/VT04/VT05/VT06.
2. Nếu dùng `paw_nest`, cần bổ sung schema `PC_Luu_Tru` tương thích source, và dữ liệu nghiệp vụ thực tế. Chỉ tạo bảng không khôi phục được lịch vì toàn bộ booking/dịch vụ/phân công hiện trống. Không import seed hoặc copy DB tự động.
3. Lịch theo ca cần bảng phân ca và ca thực tế theo nhân viên/ngày/chi nhánh. Migration dự thảo hiện có: `database/migrations/20261223_Phan_Ca_Cham_Soc.sql` (chưa chạy). Không gán mặc định mọi người làm 08:00–20:00; đây là khung hoạt động, không phải ca cá nhân.
4. API hiện chưa cấp ca làm cho `CareWorkspace.js`. Để hiển thị theo ca cần thống nhất phần đọc ca theo ngày hoặc bootstrap tương đương, rồi render khung 08:00–20:00 từ giờ quy định và công việc/ca thật từ server. Chưa thêm endpoint/trường response.
5. Sau xác nhận, sửa trong phạm vi VT03 và kiểm lại trên đúng 8012: HTTP danh sách/chi tiết 200; không console exception; đối chiếu từng việc với DB và ca; ngày không có ca/lịch có trạng thái rỗng rõ ràng; giữ shell; kiểm hồi quy các vai trò liên quan.

Không commit/push. Chưa báo PASS cho UI lịch, schema hoặc hồi quy khi chưa thực hiện.
