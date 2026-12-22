# VT02 — Tổng quan lễ tân

### Refinement theo baseline và ảnh Minh — 20/12/2026

**READY_FOR_VISUAL_REVIEW** cho UI. Xem [báo cáo hiện hành](refinement/REPORT.md), [Design System](../../docs/frontend/reception-design-system.md), [before](refinement/before-1200.png) và [after](refinement/after-1200.png). Bản cập nhật dùng hai KPI, Inter local34px/400, legend phục vụ ngang, palette navy, feed event-first và CSS chỉ nạp trên overview. Không thay nguồn StaffDemo hoặc nghiệp vụ; API thật vẫn là dependency. Báo cáo refinement thay thế mô tả layout/typography và kết quả kiểm thử cũ bên dưới; phần cũ giữ để tra lịch sử.

Ngày 20/12/2026. Branch `fe/my`, HEAD `acc3085`. Không commit/push/merge.

Triển khai: **IMPLEMENTED (Frontend, dữ liệu mô phỏng)**. Kiểm thử: **PASSED trên fixture trình duyệt**, **NOT_TESTED E2E với phiên đăng nhập/API/DB thật**. Contract API: giữ nguyên; không có contract dashboard được xác nhận trong đợt này.

## Mở giao diện

Trong phiên VT02, chọn **Tổng quan** ở sidebar, hoặc mở `index.php?trang=le-tan-tong-quan&tab=overview`. Khi dùng admin preview, giữ tham số `previewRole=VT02` hiện có.

### Cập nhật theo ảnh mẫu mới — 20/12/2026

Mở `/handover/vt02-dashboard/fixture.php?tab=overview&samples=reference` để xem bản đối chiếu. [Ảnh 857×418](reference-857.png) và [ảnh desktop](reference-1440.png) được chụp từ Chrome; không phải ảnh dựng tĩnh. Font/đồng hồ/dữ liệu vẫn render từ ứng dụng, nên không chứng nhận trùng pixel tuyệt đối với ảnh nguồn.

Bố cục mới có hàng công việc gọn, doanh thu bên phải, biểu đồ vòng trạng thái phòng bằng SVG, feed có giờ/tên khách/mô tả và biểu đồ cột có trục số, đường lưới, cột bàn giao viền nhạt. Danh sách số liệu vẫn có cho trình đọc màn hình; liên kết **Xem lịch hẹn** mở danh sách nghiệp vụ. Theo yêu cầu tiếp theo của người dùng, đã bỏ dòng giới thiệu bộ mẫu và chú thích “Dữ liệu mô phỏng” hiển thị dưới dashboard. Nguồn dữ liệu vẫn là fixture mô phỏng, không đổi số liệu hay ghi DB. Ca kiểm tra bắt buộc nhãn hiển thị cũng được bỏ; kết quả kiểm thử bên dưới là bằng chứng của lần chạy trước thay đổi chú thích này.

Theo ảnh mới người dùng cung cấp, brand dùng lại SVG PawNest dạng paw từ header cửa hàng hiện có, thay mascot dog của thiết kế trước; không thêm asset hay thư viện mới. Sidebar giữ năm mục chính; các liên kết Thanh toán/POS/Đơn hàng chuyển sang sidebar khi mở **Dịch vụ**, các route cũ vẫn truy cập được. Footer giữ hồ sơ và nút đăng xuất của phiên thật. Desktop giữ ba cột xuống 761px, điện thoại dùng bố cục xếp dọc.

`reference-samples.js` tạo dữ liệu trong bộ nhớ tab để các số trên ảnh được tính qua projection production: 8 yêu cầu, 15 thú cưng tiếp nhận, 4 đủ điều kiện bàn giao, 18 đang phục vụ (4 Grooming / 12 Lưu trú / 2 Kết hợp), 20 phòng (6 sẵn sàng / 12 sử dụng / 2 vệ sinh), một transaction mô phỏng 8.450.000đ. Không ghi DB, localStorage hay thay nguồn thật. Đồng hồ dùng giờ hiện tại, biểu đồ mẫu bắt đầu ở mốc 15 phút kế tiếp với ba series `[6,2]`, `[1,0]`, `[2,1]`; số trên biểu đồ vẫn tính từ lịch mẫu. Dashboard thông thường giữ bốn khoảng 2 giờ như trước; cấu hình ba mốc 15 phút chỉ thuộc fixture đối chiếu.

Kiểm thử sau cập nhật: **22/22 ca × 5 viewport (1440, 1024, 857, 390, 320)**; **10/10 ca đối chiếu × 3 viewport (1440, 857, 390)**. Kiểm cả số chỉ tiêu, grouping phòng, kích thước donut, series cột, feed, nhãn mô phỏng và tràn ngang. Smoke render các màn cũ giữ PASS; PHP lint và diff whitespace PASS. Bằng chứng hiện hành nằm trong `browser-results.json`, `results-*.json`, `reference-results-*.json`. Các mục bên dưới mô tả nền và lần triển khai trước; phần cập nhật này thay thế mô tả layout/logo cũ.

Route `le-tan-tong-quan` không có tab vẫn mở Thanh toán như trước. Lịch sử dùng `tab=history`; POS và đơn hàng giữ route cũ, có liên kết phụ trong sidebar. Không thêm whitelist route hay thay đổi quyền truy cập.

### Bộ mẫu kiểm tra biểu đồ

Mở fixture với `?tab=overview&samples=chart` để nạp **33 lịch / 61 thú cưng** riêng trong bộ nhớ tab, không ghi localStorage hoặc DB. Mỗi lần tải lại, lịch được đặt tương đối theo giờ Việt Nam hiện tại để luôn có dữ liệu trong 8 giờ tới.

| Khoảng giờ | Tiếp nhận (thú cưng) | Bàn giao dự kiến (thú cưng) |
| --- | ---: | ---: |
| 0–2 giờ tới | 6 | 3 |
| 2–4 giờ tới | 12 | 7 |
| 4–6 giờ tới | 4 | 10 |
| 6–8 giờ tới | 9 | 5 |

Bộ mẫu có lịch 1–2 thú cưng, lịch hủy, chờ duyệt và lịch nằm ngoài 8 giờ để kiểm tra loại trừ. Dữ liệu dùng schema Grooming hiện có; bàn giao trên biểu đồ vẫn là dự kiến. Bỏ `samples=chart` để trở về bộ demo ban đầu. Phạm vi lần bổ sung này chỉ là fixture FE theo yêu cầu trực tiếp, giữ owner/consumer và dependency như bên dưới.

Thêm `&test=1` để chạy 6 kiểm tra riêng cho bộ mẫu: hai series, 8 cột có chiều cao, nhiều thú cưng/lịch, không ghi dữ liệu đã lưu và render dashboard. Kết quả ngày 20/12/2026: **6/6 PASS** trên Chrome headless; xem `chart-sample-results.json` và [ảnh mẫu](chart-samples.png).

## Phạm vi và phân công

- Đã đọc `pawnest-fe`, `pawnest-integration`, `team-ownership`, `handover`, quy ước FE, quyết định mở, docs FE/API và source đang chạy.
- Theo bảng phân công: Định phụ trách FE booking/vận hành/dashboard tổng; Mỹ phối hợp theme và consumer layout; Minh phụ trách booking/phòng/hóa đơn/thanh toán; Lương phụ trách Auth/currentUser/scope.
- **Không tìm thấy** `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` trong workspace. Chưa xác minh được hàng Excel chính xác, deadline hoặc tiêu chí theo từng hàng; không tự gán tiến độ vào Excel. Hàng chức năng 25–36, 43–47, 52–61 là phạm vi tra cứu từ reference, không phải xác nhận giao việc mới.
- Editor đợt này thực hiện theo yêu cầu trực tiếp của người dùng: `MenuVanHanh.php`, các nhánh VT02 trong `KhungVanHanh.php`, View Tổng quan, `LeTan.js`, nhánh đọc danh mục VT02 của `AdminConsole.js`; tách projection phòng dùng chung cho hai màn VT02. Đề nghị Mỹ/Định review layout, Minh review nghĩa chỉ số và Lương review thông tin phiên trước tích hợp.
- Workspace đã có nhiều thay đổi local khi bắt đầu, gồm layout, menu, `LeTan.js`, `AdminConsole.js`, `StaffOpsTheme.css`, `ThuNgan.js`, `public/index.php` và tài liệu bàn giao khác. Giữ nguyên phần công việc đó; diff so với HEAD có cả thay đổi có trước task này.

## Thay đổi

Sidebar trắng, năm mục chính, brand PawNest có sẵn (theo cập nhật ảnh mẫu phía trên); thông tin nhân viên chuyển xuống cuối sidebar. Bấm tên nhân viên mở hồ sơ hiện có, giữ nút đăng xuất. Liên kết về website vẫn có trên các màn nghiệp vụ. Header có tiêu đề duy nhất, giờ Việt Nam và chuông với thông báo trạng thái chưa kết nối nguồn.

`ReceptionDashboard.css` chỉ nạp cho VT02, mọi selector đều giới hạn `.role-vt02`. Theme VT03/VT04 và các vai trò quản lý giữ nhánh render cũ. Giờ hiển thị và lịch trình dùng `Asia/Ho_Chi_Minh`.

`ReceptionRoomData.js` tách nguyên quy tắc projection từ `PhongLeTan.js`: danh mục, override phòng đã lưu, phòng tham chiếu ngoài danh mục, lưu trú đang hoạt động, vệ sinh và bảo trì. Sơ đồ phòng và Tổng quan cùng gọi projection này. Không thêm fixture phòng hay số liệu mới vào production.

## Nguồn và nghĩa chỉ số

| Khu vực | Nguồn/quy tắc hiện tại |
| --- | --- |
| Duyệt lịch | Lịch đúng chi nhánh, trạng thái `Chờ Duyệt`, gồm cả ngày tương lai. Đơn vị yêu cầu/lịch. |
| Sẵn sàng tiếp nhận | Lịch hôm nay `Đã Xác Nhận`, `Chưa tiếp nhận`, không có `approvalError` về cọc/tài nguyên/trùng lịch. |
| Sẵn sàng bàn giao | `StaffDemo.complete`, quote hợp lệ, không phụ thu chờ phản hồi, không `billingDraft`, số dư invoice hoặc quote bằng 0. Dùng cùng điều kiện cho danh sách đích. |
| Đếm thú cưng | Hợp nhất `petId` và `petIds`, loại ID trùng; không lấy số lịch làm số thú cưng. Schema mock hiện lưu trạng thái tiếp nhận ở mức lịch, chưa có trạng thái riêng từng pet. |
| Đang phục vụ | Thú cưng thuộc lịch `Đang Thực Hiện` và `Đã tiếp nhận`; phân nhóm Grooming/Lưu trú/Kết hợp. |
| Phòng | Cùng projection với Sơ đồ phòng. Phòng đã đặt trước vẫn được phân loại theo trạng thái vật lý hiện có của sơ đồ; không coi số phòng sẵn sàng là khả năng nhận booking bất kỳ. |
| Doanh thu | **Số tiền thu mô phỏng**, không phải doanh thu kế toán: transaction `Thành Công` trong ngày VN, đúng chi nhánh, amount nguyên dương, bill loại trùng ID. Không cộng `total` hóa đơn, tiền cọc/prepaid thiếu dấu thời gian hoặc giao dịch thất bại. |
| Hoạt động | Tối đa 6 dấu thời gian thực sự có: duyệt/từ chối/tiếp nhận/bàn giao/transaction mô phỏng. Không dùng giờ hẹn làm lịch sử hoạt động. |
| Lịch trình | Mặc định bốn khoảng 2 giờ, từ thời điểm hiện tại; tiếp nhận theo giờ bắt đầu của lịch đã xác nhận/chưa nhận, bàn giao dự kiến theo giờ kết thúc của lịch đang phục vụ. Không đồng nhất với đủ điều kiện bàn giao. Có bảng số liệu dành cho trình đọc màn hình. Fixture ảnh mẫu dùng ba khoảng 15 phút. |

Nguồn hiện tại là `StaffDemo` và snapshot trình duyệt, với nhãn mô phỏng hiển thị trên màn hình. Dashboard chỉ đọc, không ghi dữ liệu hay gọi API nghiệp vụ. `public/api`, Controller/Model hiện không cung cấp endpoint dashboard đầy đủ; không thay Backend/Database/contract trong task này.

## Dependency và điểm lệch

1. Theo `StaffDemo.complete` hiện có, phần lưu trú `Đang lưu trú` có thể đạt điều kiện hoàn thành mock khi các phần chăm sóc còn lại đã hoàn tất. Dashboard vẫn kiểm tra phụ thu/số dư/draft, không chỉ dựa vào Grooming. Điều kiện bàn giao kết hợp theo thời điểm trả phòng cần Minh xác nhận qua Backend; **không tự sửa quy tắc này**.
2. `currentUser` hiện cung cấp `Ma_CN`, layout ánh xạ tên qua bảng có sẵn. Tên sidebar lấy cùng nguồn đang dùng, bỏ tiền tố thương hiệu; chưa có tên chi nhánh từ API thật để đối soát. Không sửa Model Auth hoặc thêm API trong task UI.
3. Doanh thu thực tế, audit feed và thông báo chưa có nguồn đã tích hợp; nhãn mô phỏng/chưa kết nối phản ánh đúng hạn chế. Không coi số 0 mô phỏng là kết quả doanh thu thật.
4. File yêu cầu đính kèm kết thúc dở ở mục 7.4. Phần phục vụ/phòng/lịch trình/hoạt động/doanh thu triển khai theo mục tiêu và sơ đồ mục 6, không tự bổ sung workflow.
5. Excel phân công/deadline chưa có; shared editor và contract vẫn cần review theo quy trình nhóm. Tham chiếu `pending-decisions.md`: BE-LOOKUP, BE-INVOICE, BE-PAYMENT, BE-TIMEZONE và BE-OWNERSHIP. Không chuyển các quyết định đó thành CONFIRMED.

## Bằng chứng kiểm thử

PHP 8.2.12 và Chrome headless local ngày 20/12/2026, fixture độc lập không mở DB/phiên người dùng. Fixture nạp layout và JS/CSS production, thay bootstrap/auth bằng dữ liệu thử; icon helper trong fixture là stub, không dùng để xác nhận toàn bộ bộ icon production.

- Lint PHP: layout, menu, View Tổng quan và fixture — PASS.
- `git -c core.safecrlf=false diff --check` trên diff liên quan — PASS.
- 22 ca mỗi viewport **1440, 1024, 390, 320px**, tổng 88 lượt — PASS. Xem `results-*.json`, `browser-results.json` và `checks.js`.
- Bao gồm: số mục menu/chỉ số, nền trắng, không tràn ngang, timezone, nhiều thú cưng, ngày tương lai, thiếu cọc/tài nguyên, lịch hủy/đã tiếp nhận, chưa hoàn thành chăm sóc kết hợp, số dư/draft, scope chi nhánh, giao dịch trùng/thất bại/ngày khác, timestamp hoạt động, lịch trình hai series, trạng thái phòng, hồ sơ, chuông/Escape, thu gọn và trạng thái rỗng/lỗi đọc storage.
- Smoke render Thanh toán, lịch sử, POS, lịch hẹn, sơ đồ phòng, khách hàng, đơn hàng và Tổng quan CN02 — không fallback lỗi tải, không tràn ngang. Đây là render smoke test, không chứng nhận các thao tác ghi nghiệp vụ.
- PHP render VT03/VT04 không nạp `ReceptionDashboard` assets — PASS. Không chạy đầy đủ E2E sáu vai trò hoặc đăng xuất thật.
- Ảnh đã xem: [Desktop](viewport-1440.png), [Điện thoại](viewport-390.png). Có thêm ảnh 1024px và 320px.

Chạy lại từ repository root: khởi động PHP với `C:/xampp/php/php.exe -S 127.0.0.1:8097 -t .`, Chrome headless với profile thử riêng và `--remote-debugging-port=9227`, sau đó chạy `run-browser-checks.ps1`. Script dùng CDP có sẵn, không cài thư viện. Chỉ phục vụ fixture ở máy local; ứng dụng thực tế tiếp tục dùng document root `public/` và Auth hiện có.
