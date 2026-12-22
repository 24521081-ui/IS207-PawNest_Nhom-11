# VT05 Lịch hẹn V2.4 — Audit

22/12/2026. `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`. Task: giám sát chỉ đọc lịch chi nhánh, không thao tác lifecycle. Trước sửa: status-before.txt, hai bản `.before` của layout/ManagementPages và freeze-before.json. Worktree có nhiều thay đổi của các đợt trước, gồm VT05 Tổng quan/Nhân viên; giữ nguyên.

Đã đọc prompt V2.4, Frontend/Integration skills, team-ownership/handover, pending-decisions BE-TIMEZONE/BE-AUTH-SCOPE/BE-ROUTER, API index, Learn/checkpoint Nhân viên V2.2 và Tổng quan V1.4, Learn/report backend-connected VT02. Source audit đi từ router → layout/menu → JS → public/api → Services/Controllers/Models → SQL tables. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout, chưa đối chiếu được hàng chi tiết/deadline. Reference ownership: booking nhóm hàng 25–28/32–36/43–47/52–55 FE Định, BE Minh, Lương identity/scope; shared shell Mỹ + Định. Codex làm editor trong task người dùng giao, nhóm review chưa diễn ra.

| Requirement | Source / method / API | Database candidate và giới hạn | Classification / action |
|---|---|---|---|
| Route VT05 | public/index.php `branch-bookings`, requireRole + Ma_CN | Session branch, không nhận quyền từ client | REUSE, không sửa router/Auth |
| Navigation/title | ManagementPages.php chưa có bookings nên route cũ fallback dashboard | Menu không phải ACL | MISSING: thêm entry Lịch hẹn vào đúng registered route, sau Nhân viên; giữ thứ tự tương đối mọi entry cũ, không xóa menu |
| Header/sidebar | KhungVanHanh, MenuQuanTri, V1.4 styles | Shell checkout khác ảnh: account ở header, không có clock/bell VT05 như ảnh | REUSE shell; CONFLICT giữ design lock, không tự thiết kế lại |
| KPI total/completed | Không có booking stats API/model/service trong checkout | Dat_Lich.Trang_Thai, Ma_CN; cần mốc membership/cancel/mixed-service policy | PARTIAL source / BLOCKED live; summary supplied explicit, không dùng demo runtime |
| Pet visits | CT_Dat_DV.Ma_TC, CT_TC_Dat_Phong.Ma_TC qua room detail | Distinct booking/pet visit cần tránh join multiplication và mixed-service duplicate | PARTIAL / BLOCKED definition |
| Service classification | Grooming detail/room detail per Ma_DL | Presence/eligible-state của hai loại detail; rule mixed/cancel chưa duyệt | PARTIAL / BLOCKED; normalized service field chỉ presentation seam |
| Three state groups | Dat_Lich enum Chờ Duyệt/Đã Xác Nhận/Đang Thực Hiện/Hoàn Thành/Đã Hủy/Từ Chối | Chưa có approved mapping ba nhóm và cách xử lý hủy/từ chối | PARTIAL / BLOCKED; không tự map enum bằng FE |
| Intake/handover warning | Checkout public/api chỉ auth.php; không có read scoped warnings | CT_Dat_Phong có planned/actual arrival/departure; CT_Dat_DV chỉ planned start/end, PC_DV task actual khác intake/handover | BLOCKED; không đặt grace time, không dùng task completion thay bàn giao |
| Actual timestamps | CT_Dat_Phong.Nhan_Phong_Thuc_Te/Tra_Phong_Thuc_Te | Booking nhiều thú/phòng và Kết hợp cần per-event policy | PARTIAL; giữ unknown nếu chưa có source |
| List/customer/pets | Legacy Management/AdminConsole + StaffDemo/storage | Khach_Hang + Thu_Cung + Dat_Lich candidate; chưa scoped API | CONFLICT legacy; bypass trên riêng branch-bookings, không đọc business storage |
| Drawer/contact | Shared be-panel/be-section/dl từ Nhân viên | Full customer phone cần backend ACL; Ma_NV_Duyet không tự là người phụ trách | REUSE presentation / BLOCKED live contact scope |
| Period/multi-day stays | Today/yesterday/week/previousWeek/date presentation selection | Membership: intake day, event day hay overlapping stay chưa được duyệt; BE-TIMEZONE pending | BLOCKED live semantics, UI đổi cùng snapshot/key |
| Pagination | Không có list contract trong checkout | Không có server cursor/total/limit/filter semantics | MISSING; complete row sets chỉ harness, không fetch-all production |
| Detail/error/stale update | BranchBookings.mount/update/query | Presentation revision token khác HTTP contract | IMPLEMENTED seam; simulated checks không chứng nhận API race/ACL |

Backend ở `BE/minhforFE@5874f005` và runtime TEMP của các đợt trước là môi trường khác. Không kéo source backend, seed hay coi endpoint VT02 là quyền read VT05. Checkout hiện chỉ có Auth API, TongQuanChiNhanh/KyBaoCaoChiNhanh không cung cấp scoped booking list/stats/detail đáp ứng màn này.

## Contract tối thiểu đề xuất — PROPOSED, chưa triển khai HTTP

Ưu tiên mở rộng read path backend hiện hữu sau khi owner Minh/Lương xác minh quyền VT05. Không đặt URL mới trong frontend. Cần:

- Global input: period enum hoặc ngày hợp lệ; server nhận timezone/cutoff và suy branch từ session, không tin branch_id. Khoảng `[from,to)` và rule membership được xác nhận.
- Summary cùng snapshot: total, pet visit count, completed/eligible, distinct bookings cần xử lý; service totals và ba status buckets. Search/local filters không đổi overview counts.
- List: server pagination, search/code/customer/pet/phone, service/status/warning/sort, stable ID tie-break, total/filtered count, snapshot/query identity. Trả priority và warnings đã kiểm chứng, không dựa clock client.
- Detail: scoped ID, actual/planned timestamps nullable, pet/service mapping, customer phone và contact quyền hợp lệ; per-booking details error tách list error.
- Error/auth: phân biệt expired/forbidden/not found/error; không leak SQL/PII; validate inputs, prepared statements, bounded date ranges, tránh N+1 và join nhân bản.
- API phải được kiểm wrong-role/cross-branch/IDOR/nhân viên thay nhánh; cancellation/mixed service/extended stay, warning overlap/dedup và denominator thống nhất trước live integration. Đánh giá compatibility cho VT02/03/04/06; không sửa shared lifecycle contract để phục vụ UI.

Không tạo endpoint, query DB, thay schema/routine/seed hoặc mutation trong task này.
