# Bàn giao snapshot VT02–VT06 — 22/12/2026

- Nhánh đích: `fe/my-pushlai`; nền: `191f124db9c3118491955fc1b81ba4ca3cc1875b`.
- Phạm vi: toàn bộ source đang có trong worktree, gồm Backend/API/SQL nền, layout vận hành, Components/Reintegration*, Views/Refined, JS/CSS Reintegration và font kèm giấy phép. Không chỉnh sửa thêm giao diện hoặc Backend trong đợt đóng gói này.
- Giữ nguyên các nhánh `fe/my`, `fe/my-reintegration`, `main`; chỉ commit/push nhánh mới, không force push.
- Người nhận: Mỹ/Định review FE và Header/Sidebar; Lương review Auth/nhân sự; Minh review schema/kho/dịch vụ/báo cáo. Tham chiếu team-ownership: hàng 4–12, 25–28, 32–55, 56–61, 62–73. Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout, chưa xác minh trực tiếp deadline/tiến độ trên Excel.

## Tiến độ và vấn đề còn tồn tại

| Phần | Hiện trạng / phần cần tiếp tục |
|---|---|
| Header | Giữ nguyên header và nhận diện hiện có. Evidence hiện tại VT02: 9 mục menu có một Header/Sidebar/Footer, không lỗi JS được ghi nhận. Chưa nghiệm thu header với phiên đăng nhập thật VT03–VT06. Một số màn dùng tên chi nhánh dự phòng khi Auth chỉ cung cấp Ma_CN; chưa coi tên hiển thị là danh tính chi nhánh đã xác thực. |
| Sidebar | Giữ nguyên menu/route hiện tại; VT02 đã kiểm tra điều hướng và kích thước 1440/390 px theo evidence trước đợt push. Chưa đủ bằng chứng kiểm tra active item, điều hướng, thu gọn/mobile và quyền trên mọi màn VT03–VT06. Quyền server cần nghiệm thu riêng, không suy ra từ menu. |
| Đăng nhập | Theo CONTINUATION.md: VT02 đã login/refresh/logout thật trên 8013; thiếu CSRF trả 403, mật khẩu sai 401, truy cập role khác 403. VT03–VT06 NOT_TESTED trên DB hiện tại vì thiếu credential hiện hành. Máy nhận tự cấu hình database local hoặc biến môi trường; cấu hình local không được bàn giao. |
| Kết nối Backend | DB đang dùng trước đợt push là MySQL 8.4.13/paw_nest, port 3307. API dịch vụ trả 500 do lệch schema: thiếu Bang_Gia_Luu_Tru, CT_Goi_Gia_Dat_Phong, PC_Luu_Tru và ít nhất 13 cột. Đây là kiểm tra tồn tại, chưa xác minh đầy đủ kiểu/index/FK/procedure/trigger. Không sửa Backend hoặc DB để che lỗi. |
| VT02 | Source lễ tân/lịch/phòng/phân công/thanh toán được bàn giao; POS BLOCKED do sản phẩm/SKU/tồn rỗng, chưa nghiệm thu thanh toán tiền mặt trên DB hiện tại. |
| VT03 | Source chăm sóc và luồng nền được giữ nguyên; chưa chạy lại đăng nhập/nghiệp vụ trên DB hiện tại. |
| VT04 | Source kho/tồn/nhập/kiểm kê/biến động được bàn giao; thiếu dữ liệu và chưa nghiệm thu ghi kho trên DB hiện tại. |
| VT05 | Source quản lý chi nhánh/nhân viên/dịch vụ/phòng/hàng hóa/báo cáo được bàn giao; còn nguồn phân tích unconnected/PENDING, chưa nghiệm thu đầy đủ nghiệp vụ và scope chi nhánh. |
| VT06 | Source tổng quan/nhân sự hệ thống và adapter được bàn giao; còn nguồn thống kê chưa kết nối/PENDING, chưa nghiệm thu đầy đủ bằng login thật. |

## Bằng chứng và kiểm tra

- `CONTINUATION.md` là nhật ký tiến độ chi tiết; `current-browser-results.json`, `current-business-results.json`, `service-current-errors.json`, `schema-current.json` ghi lần kiểm tra DB hiện tại trước đợt push.
- `pos-evidence.json`, `browser-results.json`, `live-results.json` và ảnh không có tiền tố current là bằng chứng lịch sử trên môi trường cũ, không xác nhận PASS cho DB hiện tại.
- Kiểm tra tĩnh được chạy lại khi đóng gói: xem `lint-results.json` và `route-results.json`; kiểm tra preview/CLI không thay thế nghiệm thu nghiệp vụ.
- Kết quả đợt đóng gói: 234/234 ca lint và 64/64 ca route/asset đạt; SHA-256 của 473 file trong app/public/Config/database/routes khớp trước và sau đóng gói. Không có thay đổi mới ở Backend/API/router/SQL.
- `git diff --cached --check` còn hai cảnh báo whitespace vốn có trong source nhập: dòng trống cuối `ReintegrationReceptionOverview.css:233` và khoảng trắng cuối `fonts/inter/OFL.txt:21`. Giữ nguyên theo yêu cầu không sửa source/giao diện.
- Đợt push không chạy giao dịch, seed, migration hoặc thay mật khẩu. File bàn giao không xác nhận các policy PENDING thành CONFIRMED.

## Loại trừ thông tin nhạy cảm

- Giữ local và ignore `Config/database.local.php`, `.env*` (trừ mẫu), credential runner, session, log và file tạm. `Config/database.php`/`mail.php` là code đọc biến môi trường/cấu hình local, được giữ nguyên; không chứa credential literal.
- Loại 10 báo cáo kiểm thử cũ chứa token phiên khỏi index nhánh này, giữ nguyên file trên máy: nhóm `docs/testing/ActionNaming-*-results.json`, `F14-results.json`, `F16_F18-results.json`, `F17_F19-results.json`, `F17_F19_TestReport.md`.
- Ví dụ mật khẩu dùng placeholder/Vault và code xử lý trường password/CSRF được giữ lại. Rà soát tự động theo mẫu chỉ in tên file và vị trí, không in giá trị bí mật; không phải chứng nhận tuyệt đối mọi dạng secret.
- Việc loại khỏi snapshot không xóa nội dung đã có trong lịch sử commit nền. Không viết lại lịch sử hoặc force push; token lịch sử cần được owner coi là đã công khai và vô hiệu hóa nếu còn hiệu lực.

## Bước tiếp theo của người nhận

Chuẩn bị cấu hình local và DB thử tương thích; cấp credential VT02–VT06 qua kênh riêng; kiểm tra lại Header/Sidebar, login/quyền/CSRF và từng luồng API trên DB có dữ liệu trước khi nghiệm thu. Không chạy lại importer vì có thể ghi đè adapter hiện tại.
