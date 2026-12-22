# VT06 Executive V2.4 — checkpoint 22/12/2026

- Branch/HEAD: fe/my @ acc30858afeb4c64d0457dd70137ee43ee288e88, không đổi Git history.
- Đã dựng: riêng Tổng quan VT06, bốn tab, KPI strip, tám SVG chart, control 120×36 đồng nhất, tooltip kính, sort/page/panel/focus, filter giữ tab, CSV module bị khóa runtime khi thiếu nguồn.
- REUSE: shell/header/auth/session/icon/Inter/ReceptionShell; Model read-only directory Chi_Nhanh.
- Chưa tích hợp thống kê thật; không fake mock/zero trong production. Runtime preview trống có trạng thái rõ. Fixture chỉ kiểm UI trong handover.
- Test: 37 PHP assertions, 37 Chromium browser groups; xem REPORT/browser-results/calendar-results. Lint file task PASS. Smoke preview VT02–VT05 PASS trong phạm vi mount.
- BLOCKED: approved recognition/cost/refund/voucher/counting/first transaction/timezone; analytics aggregate nguồn chung snapshot; DB thực/ACL session/đối soát/export production.
- NOT_TESTED: directory DB live, Firefox/Safari/fallback backdrop, performance/query scale, reconciliation dữ liệu thật, complete regression nghiệp vụ.
- File chung đã sửa: KhungVanHanh.php theo điều kiện VT06. Baseline cũ được lưu trước task, diff task ở layout-task.diff. Không sửa các shared menu/CSS/JS role khác.
- Reviewer: Định + Mỹ UI/shared layout; Minh + Lương data/policy/auth. Không tự chuyển CONFIRMED cho policy pending, không tự sửa schema/routine/seed/migration.
- Tiếp tục: chốt mapping trong AUDIT.md, cung cấp read model server được duyệt, kiểm live session/branch/ACL/data reconciliation; sau đó mới cho export production và nghiệm thu VERIFIED theo ca có bằng chứng.
