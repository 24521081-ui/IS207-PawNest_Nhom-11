# VT06 Nhân sự V1.3 FINAL — Glacier Motion

22/12/2026. Branch `fe/my`, HEAD trước/sau `acc30858afeb4c64d0457dd70137ee43ee288e88`. Trạng thái **UI_IMPLEMENTED**; read API + consumer **IMPLEMENTED_NOT_VERIFIED** với MySQL thật. Không đánh dấu toàn bộ VERIFIED. Không đổi branch, commit, push hay merge.

Route: `index.php?trang=system-employees`. Preview local: http://127.0.0.1:60946/index.php?trang=system-employees&previewRole=VT06 . Sidebar Tổng quan có liên kết Nhân sự. Preview runtime hiển thị thiếu nguồn, không giả 60 nhân viên; fixture chỉ trong handover qua Playwright interception và không được public app import.

## Phạm vi chốt và nguồn thật

Minh đã xác nhận trong phiên: KPI tính nhân viên Đang Làm Việc, role VT02–VT05, có chi nhánh; vẫn tính khi tài khoản Khóa. Danh sách cả hai trạng thái nhân viên; VT06 được xem email/điện thoại đầy đủ. Danh sách gồm nhân viên chưa gán nhánh với nhãn rõ ràng, không đưa họ vào KPI nhánh. Không sửa Auth hoặc cấp thêm quyền ghi. [Audit trước triển khai](AUDIT.md), [read contract](../../docs/integration/vt06-workforce-api.md).

| Dữ liệu | Nguồn / công thức |
|---|---|
| Tổng nhân viên | COUNT DISTINCT Nhan_Vien.Ma_NV theo active + assigned branch + role VT02–05 |
| Quản lý / lễ tân / chăm sóc / kho | cùng snapshot, group Tai_Khoan.Ma_VT; không lọc Tai_Khoan.Trang_Thai |
| Chi nhánh | danh mục Chi_Nhanh thực, gồm nhánh 0 nhân viên |
| Phân bổ / bảng / signature | counts group Ma_CN + Ma_VT; tổng nhánh = tổng bốn role; tỷ trọng segment = count / tổng nhánh |
| Donut | role count / tổng active assigned; zero không chia, không fake segment |
| Danh sách | Nhan_Vien JOIN Tai_Khoan + Vai_Tro, LEFT JOIN Chi_Nhanh; cả hai employment enums, server AND filters và paging |
| Nhân viên/status/contact | Ma_NV, Ho_Ten, Nhan_Vien.Trang_Thai, Tai_Khoan.SDT/Email; contact chỉ ở profile API |
| Quản lý nhánh | tất cả active VT05 cùng nhánh, cùng snapshot overview |
| Quản lý trực tiếp | không có quan hệ xác thực trong schema; **không suy diễn, không hiển thị** |

Overview dùng ba SELECT cố định trong read-only repeatable-read snapshot; directory count/page trong snapshot riêng, profile một prepared SELECT. Không N+1; không tải toàn bộ lịch sử hay danh sách PII về browser để tính KPI. Không query lương, CCCD, hash, ngày sinh, địa chỉ hoặc note.

## Thay đổi

| File | Mục đích |
|---|---|
| public/index.php | thêm duy nhất allowlist route system-employees cho VT06 |
| app/Views/layouts/KhungVanHanh.php | mount điều kiện riêng Nhân sự, reuse executive shell; không nạp legacy demo |
| app/Views/Components/MenuTongQuanHeThong.php | bật link Nhân sự, active đúng giữa hai trang |
| app/Views/VanHanh/NhanSuHeThong.php | hai tab, KPI, hai charts, hai tables, filters và shared detail panel |
| app/Models/NhanSuHeThong.php | read-only prepared queries, scope/minimal fields, snapshot và paging |
| app/Services/NhanSuHeThongProjection.php | role palette và aggregate cùng scope; branch/role/system totals |
| app/Controllers/NhanSuHeThongController.php | authorization, validation, dispatch projection, bootstrap preview |
| public/api/nhan-su.php | GET-only authenticated envelope, no-store, lỗi không lộ chi tiết |
| public/js/WorkforceCharts.js | bars, donut, count/morph animation, signature/identity/status helpers |
| public/js/WorkforceDashboard.js | central state, coordinated focus/role, FLIP sort, filters/page, glass, panel/contact cache, P.api epoch |
| public/tainguyen/WorkforceDashboard.css | Glacier palette, control36, thin dividers, glass .25/7/.83/18, motion, responsive |
| docs/integration/vt06-workforce-{api,learn}.md | contract implementation, Learn/phạm vi chứng minh |
| handover/vt06-workforce/* | baseline/diff, audit, fixture/test/results/ảnh/checkpoint |

Tái dùng `requireRole`, `database()`/PDO, auth envelope/P.api, h/url/icon, executive shell/sidebar/header/clock/notification, Inter local, ReceptionShell và exec glass/panel base CSS. Không cài dependency hoặc sửa module nhân viên VT05. Renderer Workforce mới giữ selection/hover khác nhau, bars cột dọc + donut đúng đặc tả. Dropdown166×36 đồng nhất theo loại để đủ tên Quản lý chi nhánh; input search170×36.

Worktree đã dirty trước task: `status-before.txt`, `existing-diff.txt`, `layout-before.txt`, `index-before.txt`, `menu-before.txt`. Diff riêng task nằm ở `layout-task.diff`, `index-task.diff`, `menu-task.diff`; không quy toàn bộ git diff về đợt này. `status-after.txt` ghi trạng thái cuối, không stage.

## Kiểm thử

- **46 assertions PHP PASS**: [server-results.json](server-results.json), [server-test.php](server-test.php). Pure filters/guard/projection + PDO trace double kiểm query/bind/snapshot commit/rollback, no contacts trong directory, không lọc account Khóa, same-scope totals, employee404. Không tạo DB/schema. Double không execute MySQL hoặc chứng minh kế hoạch query/collation/ACL live.
- **40 nhóm Chromium browser PASS**: [browser-results.json](browser-results.json), [browser-test.cjs](browser-test.cjs). 2 tabs/no export/no legacy, runtime thiếu nguồn, anonymous login/401 API, fixture totals60, role/donut/signature không đổi KPI/bảng, rapid changes, linked hover/focus, glass-follow-pointer/viewport bounds, panel toggle/Escape/focus restore, branch→list resetfilters, không dấu/search toàn danh sách, server paging AND filters, stale response, fullcontact wrap/cache, exact employment status, reduced-motion, keyboard, zero/query-error/retry, 12 branch local scroll/paging. Không lỗi console/resource/JavaScript cuối đợt.
- **Viewport PASS**: overview 1280×720, 1366×768, 1440×900, 1920×1080 không root vertical/horizontal scroll với fixture tham chiếu; 390×844 và 768×1024 không root horizontal overflow. Mobile cuộn dọc, table/large branch chart có scroll riêng; directory 6/7 dòng server page theo chiều cao. Font nội dung giữ 11–12px; compact mode tối ưu spacing và plot, không cắt bảng.
- **Regression smoke PASS** trong cùng browser run: VT02/03/04/VT05 branch-employees, VT06 Tổng quan/Chi nhánh HTTP200, không mount Workforce ngoài route. Chạy lại bộ Tổng quan VT06 sẵn có **37 nhóm PASS**, lưu kết quả regression riêng. Không thay chứng nhận lifecycle E2E hoặc live ACL bằng smoke preview.
- PHP lint file mới/chung liên quan, node --check hai JS, git diff --check cho file tracked bị ảnh hưởng. Không thay database/Config/Auth: hash source database trước/sau trong freeze-verification.json.
- **Live MySQL BLOCKED**: [live-results.json](live-results.json), [live-probe.php](live-probe.php) thử đường đọc thật trả PDOException. Không giả thành dataset rỗng, không sửa config/import/seed/start/reset DB để vượt lỗi. Chưa chạy logged-in session/role API/IDOR trên DB thật, reconciliation rows/active vs left/account locked, collation Đ/đ, query plan/production performance. Những phần đó **NOT_VERIFIED**.

## Ảnh

| Bằng chứng | Ảnh |
|---|---|
| Runtime Tổng quan thiếu nguồn | [runtime-overview.png](runtime-overview.png) |
| Runtime Danh sách thiếu nguồn | [runtime-directory.png](runtime-directory.png) |
| Fixture Tổng quan | [fixture-overview.png](fixture-overview.png) |
| Fixture Danh sách | [fixture-directory.png](fixture-directory.png) |
| Glass Focus + linked table | [glass-focus.png](glass-focus.png) |
| Panel chi nhánh | [branch-panel.png](branch-panel.png) |
| Panel hồ sơ / phone/email wrap | [employee-panel.png](employee-panel.png) |
| 1280 / 1366 / 1440 / 1920 | [1280](overview-1280.png), [1366](overview-1366.png), [1440](overview-1440.png), [1920](overview-1920.png) |
| Mobile / tablet | [390](overview-390.png), [768](overview-768.png) |

Ảnh fixture có chú thích thử nghiệm ở footer; không phải kết quả nhân sự thật. Tooltip computed style white alpha .25, blur7, opacity nội dung1; panel white .83/blur18. Browser đã kiểm di chuyển và flip, fallback CSS có sẵn nhưng chưa thử browser không hỗ trợ backdrop-filter. Không tuyên bố khúc xạ quang học thực, không có video/performance profile hoặc Safari/Firefox test.

## Còn chờ

1. Môi trường MySQL đọc được để chạy overview/directory/detail dưới session VT06 và ca deny VT01–05/IDOR/unknown branch/invalid inputs thực; xác minh schema hiện tại khớp source.
2. Đối chiếu với dữ liệu active/left/locked/unassigned/VT06 thật, Unicode search Đ/đ và snapshot consistency. Directory count lớn hơn KPI là hợp lệ khi chứa inactive/unassigned theo contract.
3. Minh/Lương review read API, Mỹ/Định review shared shell/visual theo hai ảnh. Không cần đổi database để triển khai những phần đã chốt.
4. Quản lý trực tiếp/lịch sử nhân sự chưa có nguồn xác thực, không bổ sung nghiệp vụ hoặc schema để lấp trống.

[Learn](../../docs/integration/vt06-workforce-learn.md) và [checkpoint](VT06_NhanSu_V1.3_Checkpoint.md) đã cập nhật. Không tự commit/push/merge.
