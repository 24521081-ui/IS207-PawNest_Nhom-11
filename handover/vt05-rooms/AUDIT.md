# VT05 Phòng lưu trú V1.9 — source audit

2026-12-22 · `fe/my@acc3085`. Workspace already dirty; preserve all earlier edits. Codex edits the room-specific files and narrow layout dispatch under this implementation request; Minh/Định review, Mỹ reviews shared design, Lương reviews future Auth integration. Excel workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` absent: exact row/deadline unverified. Ownership reference: room/catalog rows 13–20; booking/stay rows 25–28,32–36,43–47,52–55. No Git branch/commit/push/merge authorized.

| Component | Actual source | Classification / reuse | Required addition / dependency |
|---|---|---|---|
| VT05 layout | KhungVanHanh.php, ManagementPages.php, BranchOverview.css, ReceptionShell.js | REUSE | Narrow branch-rooms dispatch; keep route/menu/header |
| VT02 gallery | PhongLuuTru.php, PhongLeTan.js/.css | REUSE | Derive isolated VT05 renderer and scoped styles; preserve VT02 |
| Room card | PhongLeTan.js groups() | PARTIAL | Three lines, pet names/context, V1.9 colors, no status dot |
| Detail panel | PhongLeTan.js panel/mainDetails/subview | REUSE | Same panel/back/Escape/history/diary identity; VT05 read only |
| Room types | Loai_Phong + Phong.Ma_Loai_Phong | PARTIAL | No actual read endpoint; no image column in Loai_Phong |
| Physical status | Phong.Trang_Thai | PARTIAL | Sẵn Sàng / Đang Vệ Sinh / Bảo Trì / Ngừng Hoạt Động; occupied is CT_Dat_Phong, not a Phong enum |
| Stay/next booking | CT_Dat_Phong, CT_TC_Dat_Phong, Dat_Lich | PARTIAL | Confirm complete branch query/actual active stay and next candidate before live integration |
| Care diary | Nhat_Ky_Luu_Tru | PARTIAL | Match Ma_CT_DP AND Ma_TC; actual event/staff/content available in schema, planned task/completion not established |
| History | Completed CT_Dat_Phong, linked pets | PARTIAL | Read endpoint absent; do not infer from current state |
| API/ACL | public/api/auth.php; Core/Auth.php; index route role VT05 | MISSING | No room API/Controller/Model in this checkout; server branch/ID ACL not testable for room data |
| Previous VT05 rooms | Management.js demo CRUD + StaffDemo | CONFLICT | Stop loading this route's demo/mutation renderer; do not widen VT02 permissions |

Database SQL and existing Auth remain unchanged. Runtime stays unconnected with em-dash KPIs; no fixture fallback. Test snapshots are presentation inputs, not an approved API contract or evidence of server authorization. Existing docs referring to BE/minhforFE or merge/test describe other environments, not this checkout.

Proposed mapping for future reviewed adapter: unique complete Phong list → total; verified active CT_Dat_Phong → occupied; positively verified ready and no active stay → ready; cleaning/maintenance/inactive → unavailable. Unknown state makes affected KPI unknown, never zero. `unavailable` is a display aggregate, not a DB state. Cleaning timestamps/maintenance reason require actual sources. No “Sắp trả phòng” filter until a business threshold is approved. Approved colors retained; contrast review must report any shortfall rather than silently adjust HEX.
