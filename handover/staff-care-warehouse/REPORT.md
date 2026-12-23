# VT03 / VT04 — Bàn giao giao diện, 23/12/2026

Trạng thái nghiệm thu tổng thể: **BLOCKED**. Đã triển khai trực tiếp và kiểm thử phần frontend có hợp đồng dữ liệu hiện hữu. Các yêu cầu cần lịch công việc lưu trú, nhà cung cấp chỉ định, lifecycle duyệt mới và snapshot sổ kho vẫn bị chặn; không thay schema hoặc giả dữ liệu nghiệp vụ để đánh dấu hoàn tất.

## Nền và phạm vi

- Branch trước/sau: `fe/my-update`.
- HEAD trước/sau: `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`.
- Working tree đã có thay đổi trước task: [trước](status-before.txt), [sau](status-after.txt). Không đổi branch, stash, reset, checkout, pull, merge, commit hoặc push.
- Giữ các thay đổi có sẵn trong Config, Service, API docs, DesktopSidebar, DesktopAppShell và những file khác ngoài phạm vi. `git diff` so với HEAD bao gồm cả công việc có sẵn; không được quy toàn bộ diff cho task này.
- Owner theo reference Excel: Định FE chăm sóc; Mỹ FE kho; Minh BE dịch vụ/kho; Lương Auth và phạm vi nhân viên. Các hàng liên quan: 13–20, 25–28, 32–42, 43–55. Codex là editor của task này theo yêu cầu người dùng, chỉ chỉnh cấu hình menu và điểm nạp nội dung trong layout chung.
- Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong clone. Đối chiếu `team-ownership.md`; không xác nhận deadline/tiến độ Excel.
- Không có ảnh thiết kế phê duyệt được đính kèm trong phiên. Dùng đặc tả chi tiết của yêu cầu và các màn Refined đang có. Đối chiếu pixel với ảnh gốc: **BLOCKED**.

## Audit route và dependency thực tế

`public/index.php` là allowlist đang chạy; `KhungVanHanh.php` ghép shell. VT03/VT04 đã dùng Desktop shell trong working tree đầu vào. `KhungChamSoc.php` không phải shell đang chạy cho các route này.

Shell tiếp tục dùng `DesktopSidebar.php`, `DesktopHeadbar.php`, `DesktopOverlays.php`, `DesktopIcons.php`, `DesktopAppShell.js` và bốn stylesheet Desktop hiện có. Task không chỉnh cấu trúc/style Sidebar, Headbar, logo, avatar hoặc account/notification popover. CSS nghiệp vụ mới chỉ giới hạn vào main content và các drawer nghiệp vụ của VT03/VT04. Đã bỏ override padding sidebar trong stylesheet nghiệp vụ có sẵn để registry shell tiếp tục quyết định kích thước.

| Role | Menu | Route `trang` | Nguồn nội dung |
|---|---|---|---|
| VT03 | Lịch làm việc | `care-assignments` | `#care-workspace`, `CareWorkspace.js` |
| VT03 | Chăm sóc lưu trú | `care-stays` | Cùng collection API với Lịch làm việc |
| VT04 | Tổng quan | `warehouse-dashboard` | `Refined/VanHanh/Kho/Workspace.php` → `TongQuan.php` |
| VT04 | Tồn kho | `warehouse-inventory` | Cùng Workspace → `Inventory.php` |
| VT04 | Phiếu nhập kho | `warehouse-inbound` | Cùng Workspace → `NhapKho/Workspace.php` |
| VT04 | Kiểm kê | `warehouse-stocktake` | Cùng Workspace → `CountWorkspace.php` |
| VT04 | Biến động kho | `warehouse-movements` | `Refined/VanHanh/Kho/Movements.php` |

VT03 mặc định hiện hữu là `care-dashboard`, được layout chuyển sang `care-assignments`; VT04 mặc định `warehouse-dashboard`. Các route cũ không bị xóa khỏi allowlist. Menu nghiệp vụ chỉ có đúng 2/5 mục; hồ sơ tiếp tục ở account area dùng chung.

VT03 nạp `Chung.js`, `ChiTiet.js`, `CareWorkspace.js`, shell và `DesktopStaffContent.*`. Controller cũ `VongDoiDichVu.js` có thể vẫn được layout nạp nhưng tự thoát do không còn `#service-workspace` trong hai màn mới. VT04 nạp `ReintegrationOverviewLive.js`; adapter này tải API rồi mới nạp các module Overview/Inventory/Receipts/Count và hai lớp draft hiện hữu. Biến động nạp `ReintegrationWarehouseMovements.js` độc lập. `WarehouseOperations.js` chỉ nạp cho Workspace VT04 có session, nối form kiểm kê thật và khóa luồng nhập thiếu supplier assignment.

## File do task chỉnh hoặc tạo

| File | Thay đổi của task |
|---|---|
| `app/Views/Components/DesktopStaffNavigation.php` | Thu menu về đúng 2/5 mục, tái sử dụng icon registry |
| `app/Views/layouts/KhungVanHanh.php` | Host hai màn chăm sóc, tiêu đề, dependency JS riêng; giữ shell chung |
| `public/js/CareWorkspace.js` | Mới: lịch ngày, timeline, marker giờ server/VN, danh sách lưu trú, drawer, Grooming và nhật ký qua API |
| `public/js/WarehouseOperations.js` | Mới: Drawer theo component shell; tạo snapshot/ghi kiểm kê; chi tiết tồn/lịch sử nhập; khóa tạo nhập khi thiếu assignment |
| `public/js/DesktopStaffContent.js` | Bỏ liên kết nghiệp vụ phụ làm chiếm viewport |
| `public/tainguyen/DesktopStaffContent.css` | Main theo viewport, cuộn nội bộ, bảng vừa chiều ngang, timeline; không sửa kích thước shell |
| `public/js/ReintegrationOverviewLive.js` | Loading, capability/Canh_Bao, bỏ toolbar phụ; phát sự kiện sẵn sàng cho form thật |
| `public/js/ReintegrationWarehouseStatus.js` | Với dữ liệu có cờ cảnh báo, dùng `Canh_Bao` backend; consumer khác giữ nhánh xử lý cũ |
| `public/js/ReintegrationWarehouseOverview.js` | Tất cả hàng thiếu tồn truy cập được; mở chứng từ thật; tên hoạt động tiếng Việt |
| `public/js/ReintegrationWarehouseInventory.js` | Bỏ cắt trang; sửa `change` của ô tìm kiếm khiến click drawer bị mất |
| `public/js/ReintegrationWarehouseReceipts.js` | Bỏ cắt trang; DATETIME theo offset VN; mở chi tiết bằng liên kết chứng từ |
| `public/js/ReintegrationWarehouseCount.js` | Bỏ cắt trang, giữ đúng số mặt hàng lệch; mở chi tiết bằng liên kết chứng từ |
| `public/js/ReintegrationWarehouseMovements.js` | Bỏ cắt trang, HOLD/RELEASE trung tính; mở phiếu nhập/kiểm kê nguồn; giữ snapshot thiếu dữ liệu |

Các file trên có một số file đã thay đổi/untracked từ trước. Xem status trước khi phân chia công việc. Báo cáo, ảnh và JSON kiểm thử nằm trong thư mục bàn giao này. Bốn script kiểm thử được giữ tại `checks/`.

## Data mapping và quyền

| Chức năng | API/action | Field/nguồn và giới hạn |
|---|---|---|
| Công việc VT03 | `dich-vu-dat-lich.php?action=danh-sach`, `chi-tiet` | Tải hết trang, lọc ngày dịch vụ hôm nay. `Chi_Tiet`, `Phong`, `Phan_Cong`, `Ho_So_Thu_Cung`, `Nhat_Ky`; scope do `VongDoiDichVuController`/Model áp theo nhân viên và CN |
| Timeline | Chi tiết lịch | `Bat_Dau_Du_Kien`, `Ket_Thuc_Du_Kien`, `Trang_Thai`; `Gio_Server` hiệu chỉnh đồng hồ, offset `+07:00`, cập nhật marker mỗi 15 giây |
| Bắt đầu/hoàn thành Grooming | POST `bat-dau-grooming`, `hoan-thanh-grooming` | `ma_dl`, `ma_ct`; chỉ hiện khi lịch đã tiếp nhận, phân công hợp lệ và trạng thái/khung giờ cho phép; BE kiểm lại |
| Lưu trú | Chi tiết lịch | Phòng đang lưu trú được giao, thú và hồ sơ thuộc phòng; thời gian trả dự kiến, hướng dẫn sức khỏe, nhật ký hôm nay |
| Nhật ký | POST `ghi-nhat-ky` | `ma_dl`, `ma_ct`, `ma_tc`, `loai_hoat_dong`, `noi_dung`; đọc lại cùng collection để cập nhật hai tab, không reload shell |
| Tồn kho | `kho.php?phan_he=ton-kho&action=danh-sach`, `kha-nang` | `SL_Ton_Thuc_Te`, `SL_Giu_Cho`, `SL_Kha_Dung`, `Dinh_Muc_Ton_Toi_Thieu`, `Canh_Bao`, `Don_Vi_Tinh`, danh mục. Không tính lại khả dụng để thay số backend |
| Nhóm tồn | Cờ `Canh_Bao` | BE hiện chỉ phân biệt cảnh báo/không cảnh báo. Không dùng band 40% có sẵn để tự tạo nhóm WATCH cho dữ liệu live |
| Phiếu nhập | `phan_he=nhap-kho`, `danh-sach`, `chi-tiet` | `Ma_PNH`, `Nha_Cung_Cap`, `Ngay_Tao`, `Ngay_Nhap`, `Ma_NV_Lap`, `Trang_Thai`, `items`, ghi chú |
| Kiểm kê | `phan_he=kiem-ke`, `danh-sach`, `chi-tiet` | `Ma_PKK`, `SL_He_Thong`, `SL_Thuc_Te`, `Ly_Do`. Chênh lệch ở danh sách là **số mặt hàng** khác snapshot, không cộng đơn vị khác nhau |
| Bắt đầu kiểm kê | POST `action=tao` | Gửi SKU đã chọn, CN từ capability/session, mã phiếu mới và ghi chú. BE tạo snapshot trước khi nhập kết quả |
| Lưu kết quả | POST `action=ghi-ket-qua&id=...` | `phien` từ chi tiết, `items[{ma_sku,so_thuc_te,ly_do}]`; cập nhật bảng trong bộ nhớ theo API, giữ trạng thái Nháp |
| Biến động | `phan_he=bien-dong&action=danh-sach` | Thời điểm, SKU, loại, delta thực tế/delta giữ chỗ, chứng từ. Mới nhất trước; HOLD/RELEASE không hiển thị như tăng/giảm tồn thực tế |

Mọi HTTP dùng `P.api`, cookie/session và CSRF hiện có. Không sửa Auth, quyền duyệt, schema hoặc branch scope. Kho đi qua `KhoController` → `DieuPhoiKho` → `VanHanhKho`. Chăm sóc đi qua `VongDoiDichVuController` → `VongDoiDichVu`/`ThaoTacDichVu`.

## Kiểm thử đã chạy

Môi trường kho: PHP 8.2/MySQL demo riêng có sẵn, `127.0.0.1:8016`, database `pawnest_vt04_demo_20261222_v2`; Chrome headless/Playwright. Không seed/reset DB nguồn. Các phiếu `KK...` do kiểm thử tạo được giữ trong DB demo, không xóa dữ liệu để dọn test. Các lần chạy sửa lỗi có tạo thêm snapshot nháp trước khi sửa lỗi chuyển drawer; không phê duyệt hoặc điều chỉnh tồn.

Môi trường VT03: shell preview `127.0.0.1:8015`; Playwright chặn response **chỉ trong trình duyệt kiểm thử**, dùng fixture DTO và đồng hồ 23/12/2026 11:05 VN. Production không chứa dữ liệu mẫu này. Không gọi đây là E2E chăm sóc thật.

| Ca kiểm thử | Trạng thái | Bằng chứng/phạm vi |
|---|---|---|
| PHP lint hai file PHP liên quan; Node syntax 10 module JS | PASS | Chạy trực tiếp CLI; `git diff --check` không lỗi whitespace |
| Menu 2/5 mục, đúng thứ tự, một active route | PASS | 35 lượt màn/viewport, JSON kèm theo |
| Shell không có cuộn toàn trang | PASS | 35 lượt: kích thước document bằng viewport; main scrollHeight bằng clientHeight |
| Không cuộn ngang bảng/main ở 5 viewport | PASS | JSON viewport cuối: không có vùng overflow ngang |
| Không có UI phân trang/dòng hiển thị bản ghi theo trang | PASS | Đã bỏ render và cắt dữ liệu; dữ liệu kho đọc đủ các trang API |
| Timeline done nền nhẹ/running nét đứt/marker ngắn | PASS | Fixture browser và ảnh; marker đo khoảng 0,722 cho 65/90 phút |
| Hoàn thành Grooming, lưu nhật ký và cập nhật UI | PASS | Fixture browser, kiểm payload và response state; không chứng nhận ghi DB thật |
| E2E VT03 thật, quyền bản ghi/chi nhánh và thay đổi trạng thái thật | BLOCKED | Không có tài khoản/session chăm sóc và dataset thật phù hợp được xác minh trong môi trường demo kho; không mở khóa account ngoài scope |
| Tổng quan live 30 SKU, 22 an toàn/8 cần bổ sung | PASS | Thanh 73,333% và 26,667%, cùng thang tổng 30 |
| Click nhóm → bộ lọc, đủ 30 hàng, search SKU, sort khả dụng | PASS | `functional.json` |
| Click sau blur ô tìm kiếm mở drawer ngay | PASS | Đã sửa handler render ngoài checkbox; ca thực tế bằng Chrome |
| 15 phiếu nhập và drawer | PASS | API/MySQL demo thật, ảnh |
| Tạo snapshot kiểm kê và lưu kết quả bằng form mới | PASS | API thật, mã phiếu trong `functional.json`; không reload shell |
| Tồn thực tế/giữ chỗ/khả dụng sau lưu kiểm kê | PASS | Đọc lại API kho, so với snapshot trước lưu; không thay đổi |
| VT04 khác CN, tự duyệt, POST thiếu CSRF | PASS | Cả ba trả 403 trên database demo |
| 50 biến động, lọc HOLD/RELEASE không dùng màu nhập/xuất | PASS | Sổ thật, bộ lọc reservation, không có class tăng/giảm |
| Drawer tồn/nhập/kiểm kê/biến động; form tạo/đếm | PASS | Smoke tương tác và ảnh sau khi dừng animation |
| VT02/VT05/VT06 và website | PASS | Smoke tải trang, main có mặt, không pageerror trong lượt test; không thay thế hồi quy toàn bộ nghiệp vụ |
| Loading/empty/error/retry VT04 và empty/error/retry VT03 | PASS | Fixture HTTP trong trình duyệt, `states.json`; không gọi đây là lỗi thật của server |
| Escape đóng form kiểm kê; footer form nằm trong 1280 × 720 | PASS | `states.json` |
| Liên kết chứng từ AUDIT → kiểm kê và phiếu nhập qua document URL | PASS | Session thật, `states.json` |
| Focus trap/Escape mọi drawer, mạng mất kết nối, 401/409 và mọi biến thể empty state | NOT TESTED | Chưa đủ ca tự động để kết luận toàn bộ |
| Ngày giao ca/ca nhân viên, danh sách chăm sóc theo giờ và tiến độ n/tổng | BLOCKED | Thiếu contract, xem bảng blocker |

### Viewport

| Viewport | VT03: 2 màn, fixture browser | VT04: 5 màn, API thật | Cuộn toàn trang/ngang |
|---|---|---|---|
| 1280 × 720 | PASS | PASS | PASS |
| 1366 × 768 | PASS | PASS | PASS |
| 1440 × 900 | PASS | PASS | PASS |
| 1536 × 864 | PASS | PASS | PASS |
| 1920 × 1080 | PASS | PASS | PASS |

PASS ở cột cuối nghĩa là **không** có scrollbar toàn trang/ngang. Bảng/danh sách dùng phần chiều cao còn lại; nếu dữ liệu vượt vùng đó thì cuộn dọc nội bộ. Ví dụ kiểm kê ít bản ghi không cuộn, tồn 30 hàng và sổ 50 dòng cuộn; header bảng sticky. Đây là kết quả trên dữ liệu đã kiểm, chưa chứng nhận mọi chuỗi cực dài hoặc dataset lớn.

## Ảnh bảy tab và các form

| Tab | Ảnh 1280 × 720 |
|---|---|
| VT03 — Lịch làm việc, **fixture browser** | [Ảnh](screenshots/care-assignments-fixture-1280.png) |
| VT03 — Chăm sóc lưu trú, **fixture browser** | [Ảnh](screenshots/care-stays-fixture-1280.png) |
| VT04 — Tổng quan, API thật | [Ảnh](screenshots/warehouse-dashboard-1280.png) |
| VT04 — Tồn kho, API thật | [Ảnh](screenshots/warehouse-inventory-1280.png) |
| VT04 — Phiếu nhập kho, API thật | [Ảnh](screenshots/warehouse-inbound-1280.png) |
| VT04 — Kiểm kê, API thật | [Ảnh](screenshots/warehouse-stocktake-1280.png) |
| VT04 — Biến động kho, API thật | [Ảnh](screenshots/warehouse-movements-1280.png) |

Ảnh các viewport còn lại giữ cùng tên với hậu tố `1366`, `1440`, `1536`, `1920` trong `screenshots/`.

| Drawer/form | Ảnh |
|---|---|
| Chi tiết công việc chăm sóc, fixture | [Ảnh](screenshots/care-task-fixture.png) |
| Chi tiết lưu trú/nhật ký, fixture | [Ảnh](screenshots/care-stay-fixture.png) |
| Tồn kho và lịch sử nhập | [Ảnh](screenshots/inventory-detail.png) |
| Phiếu nhập | [Ảnh](screenshots/receipt-detail.png) |
| Chi tiết kiểm kê | [Ảnh](screenshots/count-detail.png) |
| Chọn SKU, bắt đầu kiểm kê | [Ảnh](screenshots/count-create.png) |
| Ghi kết quả snapshot đã lưu | [Ảnh](screenshots/count-edit.png) |
| Chi tiết biến động | [Ảnh](screenshots/movement-detail.png) |
| Lập nhập theo NCC chỉ định | BLOCKED — không có form lựa chọn NCC tùy ý để thay thế |

## Blocker và khác biệt còn lại

| Yêu cầu | Trạng thái | Thiếu dữ liệu/quy trình cụ thể |
|---|---|---|
| Ca làm việc thật | BLOCKED | API dịch vụ không cung cấp lịch ca theo nhân viên. Hiện hiển thị khoảng giờ công việc được giao, không gọi đó là ca chính thức |
| Cho ăn, thay nước, vệ sinh theo giờ; progress 1/3 và “tiếp theo” | BLOCKED | `Nhat_Ky_Luu_Tru` ghi sự kiện thực hiện; không có task ID, giờ dự kiến, tổng việc/ngày hoặc completion endpoint theo task. Hiển thị số nhật ký thật, không dựng progress giả |
| Chờ tiếp nhận đủ mẫu trên cùng timeline | NOT TESTED | UI có mapping theo trạng thái lịch; fixture hiện kiểm hoàn thành/đang làm/chưa làm/lưu trú, chưa đủ dataset cho ca chờ tiếp nhận riêng |
| Nhóm Cần theo dõi thực | BLOCKED | `Canh_Bao` chỉ có phân loại nhị phân. Tab được giữ nhưng không gán ngưỡng bổ sung từ frontend |
| Lập phiếu nhập theo nhà cung cấp chỉ định | BLOCKED | Schema chỉ có `Phieu_NH.Nha_Cung_Cap` dạng thông tin chứng từ, chưa có SKU→NCC, liên hệ hoặc assignment API. Lịch sử mua không được dùng để tự suy quyền chỉ định |
| Status Chờ duyệt/Từ chối cho nhập và kiểm kê, nút Gửi duyệt | BLOCKED | Lifecycle hiện là Nháp/Đã Duyệt/Đã Hủy; service từ chối action không được schema hỗ trợ. UI giữ đúng trạng thái, lưu nháp; VT04 không tự duyệt |
| Nhà cung cấp: điện thoại/email | BLOCKED | Không có field/API tương ứng trong DTO hiện hành |
| Tồn trước/sau mỗi bút toán và tồn thực tế sau | BLOCKED | API ledger chỉ công bố delta. Giữ “Chưa có dữ liệu”, không lấy tồn hiện tại hoặc cộng ngược lịch sử để giả snapshot |
| Mở mọi loại chứng từ nguồn từ ledger | NOT TESTED | Đã nối và thử AUDIT/phiếu nhập; đơn hàng/POS/Grooming chưa có điều hướng nguồn tương ứng trong màn mới |
| Trùng khít ảnh thiết kế gốc | BLOCKED | Cần bộ ảnh/demo đã duyệt để đối chiếu pixel; không coi ảnh fixture của task là ảnh phê duyệt |

Không thay đổi backend để giải quyết các mục này trong task. Người tiếp nhận contract: Minh cho ca/chăm sóc/kho; Lương review Auth/nhân viên; Định/Mỹ review giao diện tương ứng.

## Chạy lại và bằng chứng

- [Ma trận VT04](viewports.json), [fixture VT03](care-fixture.json), [chức năng kho/quyền/smoke](functional.json), [trạng thái lỗi và chứng từ](states.json).
- Script gốc ở `test/staff-workspace-check.cjs`, `test/care-workspace-check.cjs`, `test/staff-functional.cjs`, `test/staff-states-check.cjs`; bản sao review trong `checks/`. Script dùng Playwright runtime hiện có, không cài framework/dependency mới.
- `staff-functional.cjs` **ghi thêm một phiếu kiểm kê nháp vào DB demo 8016** khi chạy lại. Không chạy trỏ vào production; không chứa thao tác duyệt/xóa hoặc tự điều chỉnh tồn.
- Các ảnh fixture chăm sóc chỉ là kiểm thử HTTP/UI cô lập; không có fixture được đưa vào production bundle.
