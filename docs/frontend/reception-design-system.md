# Reception Overview — Design System baseline

Baseline theo yêu cầu Minh ngày 20/12/2026. Thiết kế được **DESIGN_APPROVED** trong prompt Reception Workspace Refinement tiếp theo của Minh; điều này không chứng nhận triển khai hoặc tích hợp dữ liệu thật. Tổng quan tại `le-tan-tong-quan&tab=overview`, phạm vi mở rộng Calendar được ghi riêng bên dưới. Không tự áp dụng sang Dịch vụ, Phòng hoặc Khách hàng.

Đợt Assignment Refinement cùng ngày: Minh cho phép tái sử dụng shell/header/sidebar/Inter này cho `le-tan-lich-dat&tab=assignments`. Layout nạp ReceptionOverview.css khi `$receptionOverview || $receptionAssignment`, rồi nạp ReceptionAssignment.css riêng; class reception-overview được dùng cho shell chung. Component/chart/dashboard trong tài liệu này vẫn thuộc Tổng quan; KPI/timeline/panel Phân công theo [reference riêng](assignment-principles.md). Không mở rộng sang các tab còn lại.

## Token và component

Implementation: `public/tainguyen/ReceptionOverview.css`; shell dùng cho Tổng quan/Phân công/Calendar, selector `.reception-overview`. File này nạp sau `ReceptionDashboard.css`, trước `StaffTable.css`; Calendar nạp thêm ReceptionCalendar.css. Giữ stylesheet cũ cho các trang VT02 khác. Font Inter Variable local có glyph Việt, trục weight thật 100–900, giấy phép OFL tại `public/tainguyen/fonts/inter/`. Không cần CDN. Không thêm framework.

| Nhóm | Giá trị chuẩn |
| --- | --- |
| Surface | #FFFFFF trên body/header/sidebar/content/chart |
| Text | #000000, phụ #525252 |
| Border | #D6DCE1, subtle #E5E7EB |
| Brand/hover/active | #003459 / #EDF4F9 / #E5EEF7 |
| Tiếp nhận | #397453, hover #254F38 |
| Bàn giao | #B54B4B, hover #913D3D |
| Chart | #365B7D / #7895AF / #A8BCCE / #C8D5E0 / #E0E8EF |
| Spacing tokens | `--reception-space-1`…`8`: 4 / 8 / 12 / 16 / 20 / 24 / 28 / 32px |
| Header/sidebar | 58px / 184px desktop; mobile menu hiện có |
| Page/section | 19px/500/26px, 14px/500/20px |
| KPI chính/phụ | 34px/400/42px, 22px/400/28px |
| Donut | 123px, ring khoảng 17px, số 28px/400 |
| Icon | outline, 16–18px, stroke 1.5–1.6; không nền |
| Interaction | 160ms, focus-visible 2px; reduced-motion tắt animation/transition |

Số dùng tabular-nums và letter-spacing −0.5px. Số/đơn vị flex baseline, gap 8px, cho phép xuống dòng khi tiền dài. Không ép font nhỏ theo viewport. Ở dưới 1100px đưa feed xuống sau lịch trình; điện thoại xếp từng khu vực theo thứ tự công việc → doanh thu → phục vụ → phòng → lịch trình → hoạt động. Có thể cuộn dọc khi nội dung dài.

## Nguyên tắc lưu lại

| Nguyên tắc | Áp dụng |
| --- | --- |
| Pure White Surface | Mọi surface mặc định trắng thuần |
| Editorial Minimalism / Functional Elegance | Phân nhóm bằng typography và bố cục, mỗi thành phần phục vụ thông tin/thao tác |
| Typographic Economy / Numerical Elegance | Weight 400/500, KPI thanh thoát; không giả bold |
| Optical Alignment / Baseline Alignment | Icon theo dòng đầu; số và đơn vị chung baseline |
| Spacing Rhythm / Information Density | Nhịp 4px, reflow thay vì scale toàn workspace |
| Container Economy / Icon Economy | Không card lồng, nền icon hoặc mũi tên trang trí |
| Semantic Icon Consistency | Calendar cùng glyph sidebar/feed; receive/handover đúng đường biên trái |
| Color Economy / Balanced Contrast | Navy cho chart; xanh/đỏ chỉ phân biệt nghiệp vụ; chữ phụ #525252 |
| Coordinated Hover / Interaction Boundary | Chỉ queue, link, dòng hoạt động và điều hướng có đích hợp lệ đổi nền |
| Typographic Crispness / Native Font Weight | Inter local thật; font-synthesis:none |
| Vietnamese Typography Integrity | Kiểm font render thực tế bằng Chrome CDP, không chỉ tên CSS |
| Data-mark Interaction | Chart tĩnh; không đổi nền chart container hay legend |
| Spatial Stability | Hover không đổi weight, kích thước hoặc vị trí |
| Signature Minimalism | Đoạn navy 28×2px ở tiêu đề công việc và feed |
| Progressive Disclosure | Ngày đầy đủ qua title, bảng dữ liệu chart cho screen reader |
| Workflow Continuity | Giữ handler và route/query hiện có; không tạo workflow mới |
| Design Baseline Preservation | Đây là baseline VT02, thay đổi tiếp cần review Minh |

## Dữ liệu và ranh giới

Dashboard giữ projection `StaffDemo`, `ReceptionRooms`, `leTanAppointments`, số tiền thu mô phỏng và điều kiện queue hiện có. Không biến số lịch thành số thú. Bỏ KPI duyệt khỏi màn, giữ nghiệp vụ duyệt. Stacked bar không vẽ segment 0; nếu tổng nhóm không bằng tổng pet thì hiển thị lỗi đối chiếu thay tỷ lệ sai. Donut giữ trạng thái đóng/bảo trì nếu nguồn có để không mất phòng trong tổng; trạng thái này dùng soft blue và là điểm cần Minh review ngoài ba trạng thái reference. Không thay điều kiện nghiệp vụ để ép dữ liệu khớp thiết kế.

Giữ link queue receive/handover, chi tiết hoạt động, sơ đồ phòng và Xem lịch hẹn đang tồn tại. `data-interaction` là hook nội bộ, không phải API contract. PENDING_UX: điều hướng KPI Đang phục vụ, nguồn thông báo thật, luồng liên module tương lai; không tạo nút giả. Thông báo hiện chỉ công bố chưa kết nối nguồn.

API dashboard/doanh thu/audit feed thật chưa tích hợp. Không xem fixture hoặc số 0 mô phỏng là số liệu sản xuất. Loading ban đầu, fallback lỗi render và cảnh báo storage giữ implementation hiện có; không chứng nhận loading/error HTTP dashboard chưa tồn tại.

Kiểm thử và ảnh: [báo cáo refinement](../../handover/vt02-dashboard/refinement/REPORT.md). Kiểm font/contrast tự động giới hạn không thay thế kiểm WCAG đầy đủ; chưa tuyên bố WCAG 2.2 AA.

## Calendar và Tổng quan — Reception Workspace Refinement

Đợt mới ngày 20/12/2026 dùng thiết kế khóa của Minh. [Báo cáo và ảnh trước/sau](../../handover/vt02-calendar/REPORT.md) là bằng chứng hiện tại; báo cáo dashboard/assignment trước đó là lịch sử ở phiên bản cũ.

Shell được nạp khi `$receptionOverview || $receptionAssignment || $receptionCalendar`. Năm menu chính là Tổng quan, Lịch hẹn, Dịch vụ, Phòng lưu trú, Khách hàng. Phân công vẫn giữ URL trong nhóm dịch vụ; không thêm menu thứ sáu. Services và phụ thu queue=fees giữ renderer hiện có. Không thay guard/router/role.

`ReceptionCalendar.js` có presentation model nội bộ, **chưa phải API DTO được duyệt**. Runtime mount không snapshot nên báo Chưa kết nối nguồn lịch hẹn. Fixture chỉ ở handover, không nhúng vào layout/public source. Tổng quan dùng `TongQuanNguon.php` giữ component đã duyệt, số liệu chưa biết là —, không vẽ segment/bar/log giả. Implementation projection StaffDemo cũ được giữ trong source phục vụ khả năng tương thích; không còn là nguồn của Tổng quan mới. Donut/bar/hoạt động thật vẫn BLOCKED vì thiếu API.

Calendar Tuần mặc định, Ngày là danh sách sự kiện của ngày, Danh sách là sự kiện trong tuần đang xem. Hôm nay giữ chế độ. Trục giờ mở rộng nếu có sự kiện ngoài vùng mặc định 08–18; cuộn nội bộ khi cần. Gom 60 phút chỉ là cấu hình presentation ban đầu (hỗ trợ 30/60/120), cần kiểm mật độ nguồn thật trước nghiệm thu. Không sửa giờ gốc, không đếm thú thành booking, không thay đổi công suất. Tổng nhóm dùng Set booking IDs; In/Out đếm pending/total riêng; nhóm xử lý hết vẫn giữ lịch sử. Calendar không có kéo thả.

Panel 360px (340px ở viewport hẹp), bên dưới toolbar/header. Đo chiều rộng canvas từ workspace đầy đủ trước khi mở; panel chiếm vùng hiển thị, không đổi column width. Reveal nhóm được chọn bằng scroll ngang; giữ ngày/view/search/filter. Chỉ một panel, nội dung group → booking → phương án thay thế trong panel; không modal/backdrop. Long group/details cuộn riêng, footer ở ngoài vùng cuộn. Animation opacity 280ms không gây tràn ngang, reduced-motion tắt.

Chưa xem chỉ hiển thị nếu nguồn cung cấp `unread === true`. Hover/mở group/mở detail không tự lưu read state khi chưa có API bền vững. Cảnh báo trễ/quá giờ tính từ timestamp đầy đủ, không tự hoàn thành/hủy/phát sinh phí. Phương án Grooming chỉ hiển thị từ nguồn alternatives có sẵn; Calendar không suy availability từ grid, không tự tính thời lượng hoặc phí. Chỉ Grooming độc lập chưa tiếp nhận có entry Kiểm tra giờ Grooming. Commit chưa nối thì disabled; nhận/hủy/bàn giao chưa có API thì không tạo nút ghi giả. Chờ tiếp nhận và đã gửi thú là hai nghiệp vụ khác nhau; preview không sửa chúng.

| Skill UI/UX | Áp dụng và kiểm tra trong PawNest |
| --- | --- |
| Functional Minimalism | Chỉ toolbar/grid/panel/4 legend; không card giải thích hoặc global search |
| Information Hierarchy | Tên khách nổi hơn booking ID; thời gian có thứ bậc rõ |
| Information Economy | Group không liệt kê tên; detail không lặp hóa đơn |
| Visual Precision | Divider 1px, cột đều; so bounds trước/sau panel |
| Typographic Economy | Weight 400/500, Inter local; không giả đậm |
| Typographic Stability | Hover giữ width/weight/border; kiểm computed style |
| Numerical Elegance | Tabular numbers, đúng đơn vị booking/pet/tiền; không đếm lẫn |
| Editorial Minimalism | Phân nhóm bằng chữ/divider, không gradient/glass/shadow |
| Semantic Iconography | In/Out là SVG path có nghĩa, cùng glyph ở cell/panel/legend |
| Color Economy | Xanh tiếp nhận, đỏ bàn giao, xanh dương unread, vàng cảnh báo |
| Interaction Boundary | Hover trên group/row/action; không hover cả grid/legend |
| Data-mark Interaction | Chart chỉ tương tác data mark khi có nguồn; chưa có data thì không vẽ mark giả |
| Progressive Disclosure | Group → booking → action; đóng panel mặc định |
| Context Preservation | Đóng panel giữ view/date/filter/scroll, Escape trả focus |
| Spatial Consistency | Panel không ép cột, X luôn ở góc panel |
| Viewport Clipping | Canvas width giữ nguyên, viewport giảm và cuộn ngang |
| Sliding Detail Panel | Một aside, opacity 280ms, không backdrop; không che header |
| Temporal Aggregation | 11:00 và 11:05 cùng nhóm trình bày; detail vẫn 11:05 |
| Smart Defaults | Hôm nay/Tuần; phương án sớm nhất chỉ trong alternatives nguồn cung cấp |
| Constrained Selection | Một slot/radio; giữ thú qua ngày disabled; không tự đặt booking horizon |
| Conflict Prevention | Không bật commit khi thiếu server availability/transaction |
| Error Recovery | Phân biệt nguồn thiếu/model lỗi/rỗng; không thay giờ cũ khi preview |
| Workflow Continuity | Giữ dịch vụ, phụ thu, thanh toán, phân công và route chi tiết cũ |
| Contextual Action Replacement | Phương án thay nội dung detail; footer ngoài list |
| Change Awareness | Cảnh báo lấy từ timestamp, không giả success/read receipt |
| Granular Read Tracking | Nguồn read theo booking, chưa có persistence thì BLOCKED |
| Non-intrusive Notification | Chấm unread nhỏ, tooltip 425ms, tắt khi mở panel |
| Operational Traceability | Không tạo lịch sử mỗi render; cần audit source thật để tích hợp |

| Skill kỹ thuật | Áp dụng / ranh giới |
| --- | --- |
| Database Schema Preservation | Hash files database trước/sau, không chạy SQL/migration/seed |
| API Reusability | Chỉ Auth đã có code; booking/availability chưa có endpoint nên không phát minh URL |
| Component Reusability | Shell/menu/Inter/token và renderer cũ được giữ; view riêng cho Calendar |
| Backward Compatibility | Services, fees, billing, assignment URL vẫn chạy; Calendar thay default lịch theo yêu cầu mới |
| Non-breaking Refactoring | Không sửa web booking, role khác, JS nghiệp vụ cũ |
| Minimal Change Principle | Ba hook PHP hiện hữu, ba file view/JS/CSS mới; không thêm BE Service/Model |
| Single Source of Truth | Runtime không lấy StaffDemo thay dữ liệu thật; thiếu nguồn thì —/unconnected |
| Functional Ownership | FE Định, BE Minh, nhân sự/Auth Lương; không cấp quyền thanh toán cho VT02 |
| Cross-role Synchronization | Chưa có endpoint chung nên BLOCKED, không chứng nhận bằng storage events |
| Constraint-aware Scheduling | Chỉ render phương án đã tính ở nguồn chung; không tự tính ca/chuyên môn/công suất |
| Resource Reservation | Slot nhìn thấy chưa là hold; không có giữ chỗ giả |
| Race Condition Prevention | Chờ server lock/hold/validation; không coi thao tác click trước là ưu tiên |
| Transaction Atomicity | Không thay giờ/phí/giữ chỗ bằng nhiều request; không có API thì BLOCKED |
| Idempotency | Không ghi phí/log trong render hoặc retry; key/unique tài chính không chứng minh flow Grooming |
| Regression Prevention | Harness Calendar và hồi quy Assignment, syntax, hash source và ảnh viewport |
| Exception Handling | Model lỗi có thông báo, không fake success; HTTP/mutation error cần test API thật sau |

Các ví dụ đúng/sai dùng chung xem [assignment-principles](assignment-principles.md); các nguyên tắc scheduling ở đó vẫn áp dụng như điều kiện kiểm, không chứng nhận backend triển khai. Learn có đủ bối cảnh/vấn đề/nguyên nhân/quyết định/lý do/phương án loại/cách làm/source/rủi ro/test/tái sử dụng ở [báo cáo hiện tại](../../handover/vt02-calendar/REPORT.md).
