# VT06 Nhân sự V1.3 Glacier Motion — audit trước triển khai

22/12/2026, fe/my @ acc30858afeb4c64d0457dd70137ee43ee288e88. Worktree có nhiều local work VT02–VT06; baseline status/index/layout/menu và hash database được lưu trước thay đổi. Không chuyển branch/commit/push/merge.

Đã đọc đặc tả đính kèm, hai ảnh tham chiếu, ba skill PawNest, ownership/feature-map/handover, pending decisions, schema/Auth/router/layout, VT05 employees audit/Learn và Tổng quan VT06. Theo ownership: hàng 4–12 FE Định/BE Lương (nội bộ); 56–61 dashboard tổng Định, báo cáo Minh và Lương cấp nguồn. Reviewer shared UI Mỹ + Định; quyền/dữ liệu Lương + Minh. Workbook BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx vắng: chưa đối chiếu trực tiếp deadline/ô Excel. Editor task Codex: route mới VT06, nhánh điều kiện layout, menu link và module Nhân sự; không thay phần VT05.

Minh chốt trong phiên: KPI đếm Nhan_Vien.Trang_Thai = Đang Làm Việc, Tai_Khoan.Ma_VT VT02–VT05, đã gán chi nhánh; KHÔNG loại tài khoản Khóa. Danh sách xem cả hai trạng thái nhân viên; VT06 được xem email/điện thoại đầy đủ. Phê duyệt này chỉ scope read Nhân sự V1.3, không mở quyền ghi hay thay Auth. Danh sách VT02–VT05 bao gồm nhân viên chưa gán nhánh, hiển thị rõ chưa phân chi nhánh; KPI nhánh loại họ. Không tính VT06 thành nhân sự nhánh. Số chi nhánh từ danh mục thật, không suy từ số nhân viên.

| Yêu cầu | Source / công thức | Phân loại / xử lý |
|---|---|---|
| Guard/server ACL | requireRole(['VT06']), requireDataScope; route allowlist | REUSE; API mới guard độc lập, không preview bypass API |
| Shell/font/icon | KhungVanHanh, MenuTongQuanHeThong, ExecutiveDashboard.css, ReceptionShell, Inter local | REUSE; điều kiện mount riêng Nhân sự; Tổng quan giữ render/JS |
| Route Nhân sự | menu hiện disabled, chưa có system-employees | MISSING → route mới riêng VT06 |
| Directory | Nhan_Vien.Ma_NV PK, Ma_TK UNIQUE, Ma_CN nullable; Tai_Khoan.Ho_Ten/Email/SDT/Ma_VT | PARTIAL schema → read-only prepared SQL; không dùng mock legacy |
| Status | Nhan_Vien: Đang Làm Việc/Nghỉ Việc; Tai_Khoan: Hoạt Động/Khóa | REUSE enum nhân viên nguyên nghĩa; không trạng thái ca/tài khoản |
| Count/filter scope | chốt Minh trong phiên nêu trên | CONFIRMED scope; SQL không lọc account state |
| KPI/columns/donut/signature | cùng snapshot nhóm theo Ma_CN, Ma_VT; count distinct Ma_NV | MISSING → aggregate server; branch/role totals cùng nguồn |
| Manager branch | nhân viên active role VT05 cùng branch | PARTIAL → hiển thị tất cả quản lý khớp, không tự chọn một người |
| Quản lý trực tiếp | schema không có FK quản lý trực tiếp | BLOCKED nguồn; không suy từ người quản lý nhánh |
| Chuyển nhánh/đa role | Nhan_Vien 1 Ma_CN, Tai_Khoan 1 Ma_VT; không có history ledger | source snapshot hiện tại đủ; không tạo lịch sử/chỉ số tăng trưởng |
| API hiện hữu | public/api chỉ auth.php trước task | MISSING → read-only nhan-su.php theo envelope Auth, server paging/search/detail |
| UI cũ nhân viên VT05 | BranchEmployees + StaffDemo legacy | REUSE ý tưởng initials/contact/focus; không copy màn lịch ca/analytics, không sửa module VT05 |
| Chart/glass/motion | VT06 Executive SVG + body tooltip CSS | PARTIAL → dùng lại vật liệu kính/shell, renderer mới cho coordinated workforce motion |

Mỗi query chỉ select trường cần; không lương, CCCD, địa chỉ, ngày sinh, note, account ID/hash/token trong dữ liệu Nhân sự. Truy vấn tổng hợp số lần cố định, không N+1; multi-query read model dùng repeatable-read consistent read-only snapshot. Directory server-side AND filters, search Unicode không phân biệt dấu/hoa thường, page 6/7. Chi tiết chỉ truy vấn khi cần, cache theo employee ID trong phiên trang; hover không gọi API.

Không thay schema/seed/routine/trigger/migration, không ghi dữ liệu DB. Kết nối/live schema/ACL dữ liệu thật cần kiểm riêng; source và fixture không thay chứng nhận đó.
