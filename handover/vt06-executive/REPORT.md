# VT06 Executive Dashboard V2.4 — bàn giao

Ngày 22/12/2026. `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`. Trạng thái **UI_IMPLEMENTED**, **READY_FOR_INTEGRATION** cho presentation; **BLOCKED** cho analytics thật. Không đánh dấu toàn bộ dashboard VERIFIED.

Màn chạy tại `index.php?trang=system-dashboard`; preview local hiện tại: http://127.0.0.1:60946/index.php?trang=system-dashboard&previewRole=VT06 . Preview dùng cơ chế development/loopback sẵn có, không chứa giao dịch mẫu. `system-reports` chuyển về Tổng quan, không còn workspace báo cáo riêng. Không triển khai nội dung các menu VT06 khác. Nhân sự bị vô hiệu hóa vì checkout chưa có route tương ứng.

## File của đợt này

| File | Mục đích |
|---|---|
| app/Views/layouts/KhungVanHanh.php | mount riêng VT06, dùng header/shell sẵn có; tránh Management/StaffDemo/AdminConsole; redirect báo cáo cũ; logout API hiện hành |
| app/Controllers/TongQuanHeThongController.php | guard VT06 bổ sung, validate enum/branch, directory status, projection thiếu dữ liệu trung thực |
| app/Models/TongQuanHeThong.php | prepared SELECT read-only danh mục chi nhánh, không hardcode tên |
| app/Services/KyBaoCaoHeThong.php | sáu kỳ, đối chiếu clamp ngày và độ chi tiết, caller timezone explicit |
| app/Views/VanHanh/TongQuanHeThong.php | bốn tab, KPI, hai chart, bảng, panel, controls, JSON escaped |
| app/Views/Components/MenuTongQuanHeThong.php | sidebar trắng, nhóm menu yêu cầu, tài khoản phía dưới |
| public/tainguyen/ExecutiveDashboard.css | palette khóa, Inter local, control thống nhất 120×36 (tăng đồng loạt từ tham chiếu 112 để vừa nội dung), tooltip kính, responsive |
| public/js/ExecutiveCharts.js | tám loại SVG, legend, âm/zero/null, marker kỳ trước, revenue-path hover fill, intensity theo số liệu |
| public/js/ExecutiveDashboard.js | private presentation state, tab/filter/mode, sort/page, server totals, panel, tooltip viewport, CSV |
| handover/vt06-executive/* | audit/baseline/tests/fixture/bằng chứng/checkpoint |
| docs/integration/vt06-executive-learn.md | Learn và giới hạn nghiệm thu |

Tái dùng route/requireRole/session, h/url/icon/paw, layout/header, ReceptionShell và Inter local. CSS chỉ theo executive-page hoặc exec-*; không sửa CSS/JS role khác. Chung.js vẫn cung cấp P.api/session helpers và các tiện ích của shell; analytics không dùng state/storage demo của Chung. Renderer SVG mới vì chart cũ không có đủ tổ hợp đã khóa và cần tách tooltip kính. Không thêm package/framework/CDN.

## Bằng chứng đã chạy

- PHP 8.2.12: 37 assertions calendar/controller; [kết quả](calendar-results.json), [test](calendar-test.php). Sáu kỳ, cuối tháng, leap day, quý qua năm, invalid period/array/unknown branch, role VT01–VT05 bị từ chối, preview không query/mock. Đây không phải kiểm thử ACL qua DB/session thật.
- Chromium dùng Chrome cài trên máy: 37 nhóm kiểm tra; [kết quả](browser-results.json), [test](browser-test.cjs). Không có lỗi JS/resource trong các lượt này.
- Runtime: bốn tab, metric —, không nạp StaffDemo/Management/AdminConsole; export disabled, input HTTP sai 400, anonymous redirect login, báo cáo cũ redirect. Runtime không có chart data thật.
- Fixture tách riêng bằng Playwright response interception: tám renderer, mọi dropdown, legend không tắt hết, tooltip di chuyển/viewport/focus/Escape, kính 0.28 + blur 8 + opacity chữ 1, fill theo đường; sort, page, panel toggle/Escape, branch isolate giữ tab/kỳ; server unique customer total khác tổng nhánh; null/zero/âm/đpt; CSV UTF-8 BOM đủ trang, phạm vi/đơn vị/tổng. [CSV fixture](fixture-export.csv) chỉ là bằng chứng thử nghiệm, không phải báo cáo kinh doanh.
- Runtime và fixture không scroll ngang trang ở 390px; desktop 1280×720, 1366×768, 1440×900, 1920×1080 không scroll dọc/horizontal ở ca đã chạy. Mobile cuộn dọc, bảng có vùng cuộn ngang riêng. Khi desktop thấp, plot thu gọn; chart header không cắt nội dung. Tên/danh mục dài và số chi nhánh production lớn cần thử lại với nguồn thật.
- Smoke preview VT02/03/04/05 trả HTTP 200, không mount VT06 hay script Executive. Không chứng nhận regression toàn bộ lifecycle hoặc live role ACL.
- PHP/JS lint và diff whitespace kiểm tra riêng file của task. Không sửa database; HEAD giữ nguyên; không commit/push/merge.

## Ảnh

Ảnh dữ liệu thật hiện chưa có vì analytics BLOCKED. Ảnh runtime thể hiện chính xác trạng thái chưa kết nối:

| Tab | Runtime thiếu nguồn | Fixture UI riêng |
|---|---|---|
| Tổng hợp | [runtime](runtime-summary.png) | [fixture](fixture-summary.png) |
| Dịch vụ & lưu trú | [runtime](runtime-services.png) | [fixture](fixture-services.png) |
| Hàng hóa | [runtime](runtime-goods.png) | [fixture](fixture-goods.png) |
| Khách hàng | [runtime](runtime-customers.png) | [fixture](fixture-customers.png) |

[Kính trên line chart](glass-over-line.png), [1280×720](fixture-customers-1280.png), [1366×768](fixture-customers-1366.png), [1440×900](fixture-customers-1440.png), [1920×1080](fixture-customers-1920.png), [mobile](fixture-customers-390.png). Ảnh kính xác nhận CSS mô phỏng; chưa đo performance profile hoặc test đa trình duyệt/backdrop fallback. Không có video đính kèm.

## Tích hợp / việc còn chờ

Xem [audit mapping từng KPI/chart](AUDIT.md). Chỉ bổ sung đường đọc danh mục chi nhánh vào server HTML sau guard; chưa kiểm tra truy vấn đó trên DB sống. Analytics/CSV production cố ý chưa bật vì không có nguồn đối soát. Không request endpoint không tồn tại; filter làm request HTML mới nên response cũ không ghi đè state bằng fetch. Thống kê được chuẩn bị server khi có read model đã duyệt; client không tải lịch sử giao dịch để tính KPI.

Projection hiện tại là giao diện nội bộ View/JS, chưa phải HTTP contract được Minh/Lương duyệt. Cần bổ sung server aggregate, metric availability/completeness, totals/unique, previous-history validity, authorized branch validation/ACL và export scope theo nguồn được chốt. Browser fixture không chứng minh reconciliation, dữ liệu tài chính hoặc quyền production. Export runtime luôn disabled khi thiếu nguồn hoặc preview.

Thiết kế tham chiếu có một số yêu cầu cần dữ liệu thật để nghiệm thu cuối: giờ hoạt động heatmap, tên/số lượng loại phòng, các danh mục thật, số lượng chi nhánh lớn, tốc độ query, lịch sử thiếu một phần, reconciliation toàn bộ metric. Bộ helper đang dùng giờ Việt Nam cho hiển thị lịch và clock, không coi đây là phê duyệt policy BE-TIMEZONE. Không có workbook và demo visual gốc để so trực tiếp.
