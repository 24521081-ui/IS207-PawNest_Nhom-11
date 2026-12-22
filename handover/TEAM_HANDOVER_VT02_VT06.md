# Bàn giao VT02–VT06 — 22/12/2026

Branch giao nhận: `fe/my`, remote `https://github.com/24521081-ui/IS207-PawNest_Nhom-11.git`. Nền trước publish: `acc30858afeb4c64d0457dd70137ee43ee288e88`, trùng origin/fe/my tại thời điểm fetch. Commit đợt này: `Complete frontend integration for VT02-VT06 and team handover`.

## Phạm vi và nơi tiếp tục

Toàn bộ source hiện có ở app/Views, public/js, public/tainguyen, component/menu/layout và public/index.php được giữ nguyên khi đóng gói. Các Controller/Model/Service và public/api/nhan-su.php đã triển khai trước đó cũng được bàn giao vì layout VT06 phụ thuộc chúng; không sửa Backend hoặc database trong đợt publish.

| Role | Source chính | Tài liệu/bằng chứng tiếp tục |
|---|---|---|
| VT02 | Views VanHanh/LichDat, PhanCong, PhongLuuTru, ThanhToan; Reception*.js/css; LeTan/PhongLeTan/ThuNgan; MenuVanHanh và KhungVanHanh | vt02-calendar, vt02-assignment, vt02-rooms, payment-v1.4, backend-connected |
| VT03 | Views VanHanh/ChamSoc, care routes, AdminConsole.js, ChamSoc.css, StaffOpsTheme.css, shell/table dùng chung | MERGE_REPORT.md, auth-current/RESET-FIVE.md, shell-integration |
| VT04 | Views VanHanh/Kho; Warehouse*.js/css; MenuKho và workspace | vt04-overview, vt04-inventory, vt04-receipts, vt04-stocktake, vt04-movements |
| VT05 | Views chi nhánh; Branch*.js/css; ManagementPages và menu quản trị | Các thư mục vt05-*, checkpoint/AUDIT/REPORT tương ứng |
| VT06 | TongQuanHeThong, NhanSuHeThong; Executive*/Workforce*; menu hệ thống; projection PHP và API nhân sự | vt06-executive, vt06-workforce, vt06-goods; docs/integration/vt06-* |

Đọc thêm docs/frontend và docs/integration; các Skill và reference cũng được commit cùng source. Phân công theo team-ownership: Định lễ tân/chăm sóc và dashboard tổng, Mỹ kho/POS/dashboard chi nhánh, hai FE review phần dùng chung; Minh dịch vụ/kho/tài chính/báo cáo, Lương Auth/identity/đơn. Workbook BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx không có trong checkout; không xác nhận deadline hoặc trạng thái Excel. Editor đợt đóng gói: Codex theo yêu cầu trực tiếp của người dùng; không phát triển thêm UI/BE/DB.

## Hai nguồn Frontend cần phân biệt

Source ở gốc là công việc fe/my được tiếp tục trực tiếp. Một số màn còn phụ thuộc API ở nhánh Backend khác; ReceptionLive chỉ bật khi endpoint lifecycle thực sự có. Preview/fixture và kết quả lịch sử không chứng nhận live production; đọc blocker của từng báo cáo.

`fullstack-demo/runtime/` vốn bị ignore và chứa một nền demo riêng `origin/merge/test@1f00e3e`. Để không bỏ sót giao diện đã triển khai trong đó, toàn bộ Views, JS, CSS, component, assets/font, routes và index đã được sao chép nguyên byte sang [frontend-snapshot](fullstack-demo/frontend-snapshot/README.md), kèm [manifest SHA-256](fullstack-demo/frontend-snapshot/MANIFEST.json). Không chép đè source gốc. Khi tiếp tục demo, dùng đúng nền Backend được tài liệu chỉ ra rồi đối chiếu manifest; thư viện, cấu hình DB và credential phải cấp riêng. Snapshot không chứa Backend/API/Core/SQL hoặc session.

## Bảo mật và file giữ tại máy

Mật khẩu mẫu đã được thay bằng nhãn REDACTED trong các tài liệu bàn giao; bản tài liệu gốc được sao lưu ngoài repository trước khi chỉnh. Script có mật khẩu hardcode, trang demo công khai mật khẩu và công cụ maintenance DB không được stage. Danh sách chính xác ở [PUBLISH_EXCLUSIONS.md](PUBLISH_EXCLUSIONS.md). Các file đó vẫn ở máy, không bị xóa.

Config/database.local.php, .env, log, session, archive, vendor và runtime riêng tiếp tục bị ignore. Không force-add các thư mục này. Không chạy seed/reset/migration hoặc ghi DB để đóng gói. Các báo cáo có câu “không commit/push” mô tả phạm vi đợt lịch sử; yêu cầu publish hiện tại cho phép bàn giao source và tài liệu đã kiểm tra.

## Kiểm tra của đợt publish

Kết quả cú pháp, quét credential và bảo toàn source được ghi tại [PUBLISH_VALIDATION.json](PUBLISH_VALIDATION.json). Không chạy lại E2E ghi dữ liệu hoặc xác nhận các kết quả nghiệp vụ lịch sử. Commit/push chỉ lên origin/fe/my; không merge main, không force push. Sau push so sánh HEAD, remote-tracking ref và SHA từ GitHub; kiểm đầy đủ manifest/file đã stage và danh sách còn local.

`git diff --check` trên 24 file sửa ban đầu đạt. Kiểm tra toàn bộ staged báo whitespace có sẵn trong 10 file mới (dòng trống EOF hoặc trailing whitespace, bao gồm bản sao và giấy phép font); giữ nguyên source theo phạm vi publish. Snapshot dùng .gitattributes tắt chuyển đổi EOL để giữ đúng byte và hash manifest khi clone.
