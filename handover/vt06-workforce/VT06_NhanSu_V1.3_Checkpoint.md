# VT06 Nhân sự V1.3 — checkpoint

Ngày 22/12/2026, branch fe/my, HEAD acc30858afeb4c64d0457dd70137ee43ee288e88. Không đổi Git history hay database. [Báo cáo](REPORT.md), [audit](AUDIT.md), [API](../../docs/integration/vt06-workforce-api.md), [Learn](../../docs/integration/vt06-workforce-learn.md).

- Design baseline: hai ảnh + đặc tả Glacier Motion V1.3 của Minh.
- Scope CONFIRMED trong phiên: KPI active assigned VT02–05, tính account Khóa; directory cả hai employment status, contact đầy đủ cho VT06; không quyền ghi.
- UI_IMPLEMENTED: hai tab, global KPI, bars/donut, coordinated focus/role/signature, count/bar/morph/tab/FLIP/panel motions, glass body overlay, branch→list, accent search AND filters, paged server list, profile fullcontact/cache, keyboard/reduced motion, responsive.
- Read integration IMPLEMENTED_NOT_VERIFIED: nhan-su.php + Controller/Model/Projection + P.api. Snapshot aggregate/paged SQL đã có, chưa kiểm MySQL do PDOException; preview không có fixture.
- Validation PASSED phạm vi test: 46 PHP assertions (trace double), 40 Chromium groups (UI fixture + runtime auth denial/smoke), 37 groups Tổng quan VT06 regression; lint và database source hashes.
- BLOCKED live environment: authenticated real-session ACL/PII/unknown IDs/branch, SQL execution/collation/count reconciliation, realdata/performance. Không đánh dấu VERIFIED toàn bộ.
- Không có FK quản lý trực tiếp/lịch sử chuyển nhánh; không suy từ manager branch, không thêm schema/status/role/ca/hiệu suất/xuất báo cáo.
- Shared files editor Codex theo task: public/index.php, KhungVanHanh.php, MenuTongQuanHeThong.php. Baseline và task diff tách riêng; cần nhóm review, không tác động implementation VT05.
- Tiếp tục: mở môi trường DB đọc được, chạy session thật/negative ACL, đối soát active/left/locked/unassigned và Unicode search, review hợp đồng/ảnh; sau đó mới nghiệm thu live.
