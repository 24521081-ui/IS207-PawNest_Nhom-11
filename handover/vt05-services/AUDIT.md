# VT05 Dịch vụ V1.2 — audit trước triển khai

2026-12-22 · Branch `fe/my`, HEAD `acc3085`. Workspace có nhiều thay đổi trước task, gồm VT05 rooms vừa triển khai. Không switch branch/commit/push/merge. Codex là editor của task được yêu cầu, chỉ bổ sung màn và dispatch hẹp trong layout; Minh/Định review, Mỹ review design, Lương review Auth khi tích hợp.

Đã đọc Skill FE/Integration/BE, owner/handover/pending decisions và Learn VT05 overview/bookings/rooms. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có: không xác minh được hàng chi tiết/deadline. Reference team-ownership dẫn hàng 13–20 (Mỹ catalog, Định quản trị; Minh grooming/phòng), 25–28/32–36/43–47/52–55 (Định FE booking, Minh BE), 56–61 (Mỹ dashboard chi nhánh, hai FE báo cáo), Lương Auth.

| Thành phần | Source thực tế | Phân loại | Phương án / dependency |
|---|---|---|---|
| Layout VT05 | KhungVanHanh.php, ManagementPages.php, MenuQuanTri.php, BranchOverview/Employees.css, ReceptionShell.js | REUSE | Giữ route branch-dashboard&view=services, menu/thứ tự/active; dispatch riêng khi managementPage=services |
| Danh mục Grooming | Dich_Vu, Danh_Muc_Dich_Vu | PARTIAL | Mã/tên/giá/thời lượng/trạng thái có trong schema, chưa có read endpoint |
| Danh mục lưu trú | Loai_Phong, Bang_Gia_Luu_Tru, Phong | PARTIAL | Cần Minh chọn grain loại phòng hay gói; không tạo danh mục mới |
| Dịch vụ tại chi nhánh | Dich_Vu_Chi_Nhanh(Ma_CN,Ma_DV,Dang_Mo) | PARTIAL | Quan hệ branch có sẵn cho Grooming, chưa có query/Auth scope kiểm thử |
| Trạng thái cung cấp | Dich_Vu.Trang_Thai, Danh_Muc_Dich_Vu.Trang_Thai, Dich_Vu_Chi_Nhanh.Dang_Mo; Bang_Gia_Luu_Tru.Dang_Hoat_Dong | PARTIAL | Cần map đầy đủ trạng thái global/branch; không suy số phòng thành active dịch vụ lưu trú |
| Giá | Dich_Vu.Gia_DV; Bang_Gia_Luu_Tru(Ten_Goi,So_Gio,Don_Gia) | PARTIAL | Panel hỗ trợ nhiều dòng giá có label/đơn vị nguồn; không quy gói thành giá ngày; không dùng Don_Gia_Khi_Dat làm giá hiện tại |
| Lượt Grooming | CT_Dat_DV(Ma_CT_DV,Ma_DL,Ma_TC,Ma_DV,Trang_Thai); PC_DV.Ma_CT_DV UNIQUE + Ket_Thuc_Thuc_Te | PARTIAL | Grain ứng viên: Ma_CT_DV hoàn thành, không count Ma_DL; cần xác nhận recognition clock và trường hợp thiếu PC_DV |
| Lượt lưu trú | CT_Dat_Phong + CT_TC_Dat_Phong; actual checkout | CONFLICT | Đơn vị pet-stay/room-stay/package chưa chốt; không đếm ngày/PC/diary thành lượt |
| Thống kê theo kỳ | KyBaoCaoChiNhanh.php | PARTIAL | Có today/last7/month/previousMonth; last7 không phải tuần lịch. Timezone/cutoff PENDING; không sửa helper/chính sách chung |
| Biến động hai kỳ | KyBaoCaoChiNhanh::growth | REUSE | Cùng công thức trong FE trên aggregate được cấp; previous=0/null → em dash; không bịa kỳ so sánh |
| Cơ cấu/tổng hai nhóm | Không có contract chung được xác nhận | CONFLICT | Chỉ vẽ khi nguồn chỉ rõ commonUnit và mọi metric cùng đơn vị; nếu không, giữ tổng — và tách số liệu nhóm có đơn vị |
| Detail panel | BranchBookings.js, BranchEmployees.css | REUSE | Cùng panel phải/header/scroll/focus; bảng giá và hai cột đứng theo thiết kế |
| API + VT05 ACL | public/api/auth.php; Core/Auth.php; router role VT05 | MISSING | Không có service read/usage endpoint; cần server-derived branch và kiểm ID; client guard không thay ACL |
| Màn dịch vụ cũ | Management.js + StaffDemo | CONFLICT | Demo có nút Thêm dịch vụ bị chặn do thiếu API; không phải quyền server. Route mới chỉ đọc, không xóa/sửa Auth hay quyền backend |

Acceptance UI: 3 cụm tổng quan, 2 tab, data bars scale theo toàn nhóm, sort header, search/filter phối hợp, panel toggle/switch/Escape, màu computed dương/âm/0, hai cột cùng thang 0, responsive 1366×768 và 1440×900. Live acceptance (catalog/usage/period/ACL) BLOCKED đến khi có endpoint và quyết định Minh. Không query/write/seed DB, không tạo endpoint/contract tưởng tượng. Fixture chỉ dùng test, runtime không fallback.
