# VT04 Biến động kho V1.5 — IMPLEMENTED_NOT_VERIFIED

21/12/2026. Branch `fe/my`, baseline HEAD `acc3085`. Worktree có nhiều thay đổi trước task; giữ nguyên. Không commit/push/merge/chuyển branch. Editor trong task: Codex cho layout hook và module mới; chưa có xác nhận editor cả nhóm.

Theo team-ownership: FE Mỹ, BE kho Minh, SKU/Auth Lương. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout; chưa xác minh hàng/deadline cụ thể, định tuyến nhóm kho 37–42,48,50–51. Không suy phân công từ tên VT04.

## Mapping audit trước triển khai

| Requirement | Source / function | Database source | Audit | Action |
|---|---|---|---|---|
| Route VT04 | public/index.php warehouse-movements | Auth session | REUSE | Giữ route và guard |
| Shell/menu | KhungVanHanh.php / MenuKho.php | Profile session | REUSE | Hook view, giữ header/sidebar |
| Ledger | LichSuBienDong.php chỉ comment | Bien_Dong_TK | MISSING | Movements.php, WarehouseMovements.js/css |
| Search/filter/sort/pages | WarehouseInventory.js patterns | Chưa có read API | PARTIAL | UI độc lập, không truy vấn tưởng tượng |
| Snapshot | Bien_Dong_TK lưu delta | Không có before/after | BLOCKED | Hiển thị Chưa có dữ liệu, không tái dựng |
| Giữ/nhả | sp_bien_dong_ton, sp đặt/hủy đơn | ORDER_HOLD/ORDER_RELEASE | PARTIAL | Mapping trung tính, không sửa lifecycle |
| Nguồn chứng từ | Ma_Chung_Tu_Tham_Chieu | Chưa có lookup ACL | BLOCKED | Mã chỉ đọc |
| SKU context | Inventory detail history | Chưa có server scope | PARTIAL | Link route sku, mặc định 30 ngày, xóa context |

## Phạm vi triển khai

Thêm Movements.php, WarehouseMovements.js, WarehouseMovements.css. Sửa nhỏ KhungVanHanh.php để dùng shell hiện hữu, tắt StaffDemo/AdminConsole cho route này. WarehouseInventory.js chuyển link lịch sử sang route cùng SKU. Không sửa layout/form bốn màn cũ. Các điều khiển lọc/sort đổi state nhưng không gọi endpoint khi chưa có contract. Không có dữ liệu runtime hardcode/storage. Không có test injection trong runtime. Data boundary đang null; cần adapter được duyệt trước khi render dữ liệu thật.

ENUM hiện hành: RECEIPT, ORDER_HOLD, ORDER_RELEASE, ORDER_OUT, POS_OUT, GROOMING_OUT, RETURN_IN, AUDIT, WASTE. Không thêm lưu trú vì không có loại riêng. ENUM không chứng minh mọi lifecycle đã được kiểm thử. Ma_BD_TK BIGINT dùng BigInt để so thứ tự khi trùng thời gian trong presentation. Đơn vị từ nguồn, không tự đổi ml/chai. Before/after độc lập, thiếu không thay bằng 0 hoặc tồn hiện tại. Không hiển thị actor.

## Backend / pending decisions

Chỉ public/api/auth.php có trong checkout. Chưa có Controller/Service/Model ledger để tái sử dụng. Cần Minh/Lương cung cấp read contract: kho theo session branch, validate search/date/operation/page/size, Vietnamese folding Đ/đ, sort timestamp + Ma_BD_TK, server paging/count, half-open ngày theo timezone đã thống nhất, lazy detail, ACL SKU/chứng từ, snapshot đáng tin cậy và đơn vị tiêu hao. PHP/MySQL timezone runtime chưa được xác minh. Không hardcode 15 phút, không tạo job hết hạn. Không dùng API từ bản demo/branch khác làm bằng chứng checkout này.

## Test / evidence

PHP lint layout + view PASS. Node syntax ledger + inventory PASS. git diff --check layout PASS. Browser script check.cjs kiểm route, trạng thái disconnected, bốn viewport, dropdown exclusive/Escape, custom date lỗi, search clear và sort ARIA; kết quả cuối xem browser-results.json nếu được tạo. Lần chạy đầu HTTP 500 do session path XAMPP không có quyền. Đã thử lại với session directory riêng, không sửa Auth/config. Không đánh dấu 120 case PASS từ smoke test. Toàn bộ live API/branch ACL/snapshot/source navigation/data consistency BLOCKED; các ca browser chưa chạy thành công NOT_RUN.

## Freeze và hồi quy

Không sửa database/schema/trigger/procedure/function/event/migration/seed và không ghi nghiệp vụ. `git diff --numstat -- database` trống. Không API contract diff. Năm trang: bốn trang cũ giữ nguyên UI; chỉ link history inventory được chuyển route. Route mới đã triển khai UI, backend BLOCKED. Hồi quy runtime các role khác và zoom 125/150 chưa chạy: NOT_RUN. Chưa đủ điều kiện READY_FOR_VISUAL_REVIEW hoặc COMPLETED.

## Kết quả browser cuối

Chrome headless + PHP 8.2.12, 127.0.0.1:8076, PAWNEST_ENV=development và session.save_path tuyệt đối trong thư mục test riêng: smoke PASS (browser-results.json), ảnh default-1366/1440/1920/1280.png và date-validation.png. Đã sửa scope search và tái dùng WarehouseOverview.css sau kiểm ảnh, rồi chạy lại smoke PASS. Các lỗi HTTP 500 ban đầu do cấu hình session/preview test đã được khắc phục ở runtime test, không thay Auth/config. Trạng thái: UI triển khai, smoke đã kiểm tra; dữ liệu/panel/live integration vẫn BLOCKED. 120 case: 60 BLOCKED (BUS/SEC), 60 NOT_RUN riêng lẻ (UI/REG); smoke không được tính thay từng case. 32 Learn ở docs/integration/vt04-movements-learn.md.
