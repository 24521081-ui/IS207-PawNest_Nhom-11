# VT05 Thông tin chi nhánh V1.3 — audit trước triển khai

2026-12-22 · fe/my@acc3085, worktree dirty được giữ nguyên. Skill FE/Integration/BE, ownership/handover, Learn overview/rooms/goods/reports đã đối chiếu. Theo reference phân công, Định FE quản trị, Mỹ review shared shell; Minh chi nhánh/phòng/kho, Lương Auth/nhân viên. Excel BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx absent, không xác minh trực tiếp dòng/deadline. Codex editor phần task được giao và shared dispatch/menu/route cần thiết.

| Thành phần | Source thực tế | Phân loại | Phương án |
|---|---|---|---|
| Shell/sidebar | KhungVanHanh, ManagementPages, MenuQuanTri | REUSE/CONFLICT | Dùng shell hiện có. Theo prompt này menu VT05 đúng tám mục, giữ route cũ/guard dù bỏ khỏi menu; VT06 nguyên trạng |
| Route branch-profile | public/index.php: hồ sơ cá nhân | CONFLICT | Không repurpose. Thêm branch-info role VT05 vào whitelist giống các page nội bộ |
| Tên/mã/trạng thái/địa chỉ/phone/email | Chi_Nhanh(Ma_CN,Ten_CN,Trang_Thai,Dia_Chi,Phuong_Xa,Tinh_Thanh,SDT,Email) | PARTIAL | Nguồn schema có, HTTP read API absent. Không lấy branchNames map demo làm identity |
| Ngày bắt đầu hoạt động | Chi_Nhanh.Ngay_Tao không phải opening date | MISSING | Không tự map ngày tạo/ngày cập nhật; hiển thị thiếu |
| Giờ/ngày hoạt động | Không thấy schedule trong Chi_Nhanh | MISSING | UI nhóm lịch nếu nguồn cấp; không thêm cột hoặc giả 08–20; khác care/stay availability |
| Quản lý chi nhánh | Nhan_Vien.Ma_CN + account role; không assignment quản lý duy nhất | PARTIAL | Nhận danh sách manager assignment nguồn xác minh, không mặc định user. Nhiều người → ambiguity, không tự chọn |
| Avatar/contact | Existing initials be-avatar, Tai_Khoan profile contacts | REUSE/PARTIAL | Chỉ ảnh nguồn hợp lệ hoặc initials, full phone/email + Clipboard |
| Phòng | Phong(Ma_CN,Ma_Loai_Phong), Loai_Phong | PARTIAL | Complete grouped physical rooms projection + total reconcile, không occupied/care/gallery |
| Grooming positions | Dich_Vu/branch-open không phải physical positions | MISSING | Không suy từ nhân viên, slot capacity hoặc bookings; — vị trí; area/status chỉ nguồn thật |
| Kho | Kho.Ma_CN NOT NULL UNIQUE | PARTIAL | Count branch warehouses actual, không kho tổng. UI list nếu nguồn sau hỗ trợ; không đổi UNIQUE schema |
| Warehouse staff | Nhan_Vien.Ma_CN không phải Ma_Kho assignment | MISSING/PARTIAL | Staff list chỉ từ nguồn đã chọn hợp lệ, branch validation; không tự gán staff cho kho/SKU |
| Hoạt động cung cấp | Dich_Vu_Chi_Nhanh chỉ một phần Grooming; boarding/retail config chưa đủ | PARTIAL | Render source hoạt động riêng; không mặc định đủ3 hoặc suy no transactions=closed |
| API/ACL | public/api/auth.php only; Auth allows branch scope | MISSING | Không tạo endpoint giả/new query; live read/ID tampering BLOCKED |
| Panel | BranchEmployees detail primitives + goods contact style pattern | REUSE | 365px, read-only, Escape/close/focus; rooms grouped table, warehouse info/contact only |

Planned files: public/index.php route line; ManagementPages VT05 navigation; KhungVanHanh dispatch; new ThongTinChiNhanh.php / BranchInfo.js/.css, handover + Learn. Không Auth/DB/backend thay đổi. Complete frontend presentation độc lập với mock test tách handover; runtime missing/unknown, không demo fallback.
