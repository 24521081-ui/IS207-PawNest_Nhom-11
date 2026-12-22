# VT05 Nhân viên V2.2 — Source audit

Audit 21–22/12/2026. Checkout `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`. Trạng thái trước sửa: `status-before.txt`; diff layout có sẵn: `layout-before.diff`. Không quy toàn bộ dirty worktree thành thay đổi đợt này.

Đã đối chiếu yêu cầu đính kèm, AGENTS, Frontend/Integration skills, frontend conventions, team-ownership, feature-map, handover, pending-decisions, Learn/checkpoint VT05 V1.4 và source route/layout/JS/API/schema. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout: không thể xác minh hàng chính xác, deadline hay trạng thái Excel. Mapping reference: nhóm nội bộ hàng 4–12 FE Định/BE Lương; báo cáo hàng 56–61 FE Mỹ/Định, BE Minh, Lương cấp nguồn. Consumer shell Mỹ + Định; scope/ACL Minh + Lương. Codex làm editor phần bổ sung layout riêng route trong task được giao; các shared file khác giữ nguyên, review nhóm chưa diễn ra.

| Requirement → source | Method / API / model | Database / event / timestamp / count / scope | Classification → action |
|---|---|---|---|
| Route → public/index.php branch-employees | requireRole VT05, Ma_CN required; unchanged | Auth session branch; không tin branch từ client | REUSE guard; live wrong-role/IDOR chưa chạy |
| Shell → KhungVanHanh, MenuQuanTri, ManagementPages | PHP shared components | V1.4 shell của checkout khác ảnh tham chiếu | REUSE layout; CONFLICT menu/header với ảnh, giữ design lock, không invent route |
| Directory → Management.js employees | StaffDemo/browser storage, không phải read API | Nhan_Vien + Tai_Khoan + Chi_Nhanh là candidate | CONFLICT legacy → bypass chỉ branch-employees |
| List/detail/contact → NhanVien.php, BranchEmployees.js | mount presentation, không HTTP/API mới; chỉ public/api/auth.php có thật | Nhan_Vien.Ho_Ten/SDT, Tai_Khoan.Email/Ma_VT, Ma_CN, Ngay_Vao_Lam/Trang_Thai; cần policy join/fallback | PARTIAL schema / BLOCKED integration; không đọc PII vào client |
| Status → renderer status | Đang Làm Việc → Hoạt động; Nghỉ Việc → Ngừng hoạt động | Trạng thái hồ sơ, không phải hiện diện | REUSE enum; UI tested with fixture |
| Capabilities | Không có model/endpoint | Chưa thấy bảng năng lực chuyên môn riêng | MISSING → thiếu dữ liệu, không suy từ role |
| Weekly shift/rest/coverage → BranchEmployees.js | shiftFor, renderSchedule; không API | Không thấy nguồn ca/ngày nghỉ; PC_DV là task | MISSING → BLOCKED; unknown khác Nghỉ; đếm distinct employee/date nếu dữ liệu đủ |
| Care completed / actual worker | Không có employee analytics API/model | PC_DV.Ma_NV_Thuc_Hien + Hoàn Thành + Ket_Thuc_Thuc_Te, distinct Ma_PC_DV, join branch cần ACL | PARTIAL candidate; chưa xác minh reassignment audit, không tính live |
| Pet visits | Chưa có grouping contract | Booking/pet/service identities không phải cùng đơn vị | BLOCKED định nghĩa distinct visit, tránh join nhân bản |
| Boarding tasks | Nhat_Ky_Luu_Tru không phải planned task ledger | Ma_NV/Thoi_Diem là người ghi nhật ký, không đủ deadline/completion | PARTIAL source / BLOCKED count và attribution |
| Cleaning tasks | Không thấy nguồn task vệ sinh phòng độc lập | Nhat_Ky.Loai_Hoat_Dong Vệ Sinh không tự là task vệ sinh phòng hoàn tất | MISSING → BLOCKED |
| On-time / late / overdue | Không có validated deadline/snapshot contract | Completed-late cần deadline + actual completion; overdue là unfinished past deadline tại cutoff | BLOCKED; không dùng Ngay_Cap_Nhat, không đoán denominator |
| Reception appointments/intake/handover/invoices | Không có endpoint actor-event cho màn này | Không coi creator/current login/last updater là actual actor | BLOCKED per-event attribution, distinct event ID, event time và branch |
| Warehouse receipts/counts | Không có API trong checkout | Phieu_NH/Phieu_Kiem_Ke.Ma_NV_Lap khác Ma_NV_Duyet; created/approved dates khác nhau | PARTIAL source / BLOCKED live reporting |
| Document approved/rejected | Source enums Nháp/Đã Duyệt/Đã Hủy | Đã Hủy không tương đương Từ chối | CONFLICT rejected metric → — |
| Material loss | Không có scoped read endpoint | Bien_Dong_TK.WASTE, Ma_NV_Ghi_Nhan/Thoi_Diem_Phat_Sinh/reference; người ghi không phải người gây ra | PARTIAL candidate; count event identity vs line items cần duyệt, không count mọi tiêu hao |
| Grooming revenue | Reuse boundary VT05 V1.4 audit | Chưa có approved net service revenue, refund/cost/recognition contract | BLOCKED; không tự tính doanh thu khác dashboard; không có doanh thu cá nhân |
| Heatmap | Presentation input only | Cần event actual worker + timestamp + interval, dedup ID, scoped branch + role | BLOCKED aggregation/serving hours; không hardcode 08–19 live |
| Period/timezone/growth | Existing month/previousMonth labels reused | BE-TIMEZONE pending; chưa có approved server cutoff/timezone | BLOCKED live; demo dates chỉ harness; previous zero/unknown không tự growth |

Không có query DB hay endpoint giả. Presentation model không phải API DTO đã duyệt. Cần server read contract validate role/status/search/period/pagination, scope contact và lịch sử chuyển nhánh, prepared statements, bounded ranges và dedup. Khi có async adapter phải thêm abort/sequence check và kiểm response cũ; hiện không phát request nhân viên nên chưa có ca race live để chứng nhận.
