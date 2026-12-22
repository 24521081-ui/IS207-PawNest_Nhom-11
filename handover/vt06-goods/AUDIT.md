# VT06 Hàng hóa & cung ứng — FINAL V3.2 — Session A

Ngày 22/12/2026. Branch `fe/my`, HEAD `acc3085` (feat: complete PawNest staff and management roles VT02-VT06), kèm local changes có trước task. **AUDIT_COMPLETE / MAPPING_PROPOSED / IMPLEMENTATION_NOT_STARTED / LIVE_NOT_VERIFIED**.

Phạm vi phiên này theo mục 20 và câu cuối prompt: audit, mapping, báo cáo blocker, chờ Minh xác nhận trước Session B. Ảnh đính kèm là thiết kế, số trên ảnh không phải dữ liệu vận hành. Chỉ tạo tài liệu audit và Learn; không chỉnh source, schema, routine, seed, phân quyền; không commit/push/merge.

## Phân công, editor và baseline

- Theo `team-ownership.md`: nhóm catalog/tồn hàng 13–20: Mỹ FE catalog/tồn, Định quản trị; Lương BE sản phẩm/SKU, Minh chi nhánh/kho. Kho/giá vốn ở hàng 37–42,48,50–51: Minh, phối hợp Lương cho SKU/Auth. Đây là reference phân công, chưa phải xác nhận editor đợt này.
- `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout. Tìm tên workbook trong `C:/Users/anhhi/Documents/GitHub` không trả file. Chưa xác minh trực tiếp dòng Excel, deadline, tiến độ, kết quả cần đạt hay ghi chú hàng 94; không tự ghi hoàn tất các mục đó.
- Session A: Codex là editor hai tài liệu mới trong phạm vi yêu cầu. Session B dự kiến cần thay đổi hẹp `KhungVanHanh.php`, `MenuTongQuanHeThong.php`; editor chung vẫn PENDING cho tới khi Minh giao phạm vi. Ưu tiên giữ route `system-products`, không đổi guard hoặc file router nếu không cần.
- Đã kiểm branch/HEAD/status và diff của router, layout, ManagementPages; local changes của các module VT02–VT06 tồn tại trước phiên. Không reset/stash/chuyển branch hay ghi đè chúng.
- Kết luận trong báo cáo này áp dụng **checkout hiện tại**, không khẳng định các nhánh/runtime khác có cùng schema hoặc API. Không kết nối DB, không chạy import hoặc yêu cầu khởi động dịch vụ.

## Mapping nguồn thực tế

SUPPORTED nghĩa là có primitive hoặc cấu trúc trong source, không đồng nghĩa live API đã chạy. PARTIALLY_SUPPORTED nghĩa là có một phần nguồn nhưng chưa có luồng hoàn chỉnh. BLOCKED nghĩa là thiếu nguồn/endpoint bắt buộc trong checkout. NEED_DECISION nghĩa là còn lựa chọn nghiệp vụ hoặc phạm vi phải chốt.

| Thành phần UI | Nguồn dữ liệu đã tìm thấy | API/Service hiện tại | Trạng thái hỗ trợ | Blocker / bước tiếp theo |
|---|---|---|---|---|
| Entry VT06 | `public/index.php`: `system-products`, role VT06, page products, Portal.php | HTML route có guard; chưa có goods controller | PARTIALLY_SUPPORTED | Chưa dispatch workspace hai tab; không đổi quyền route |
| Shell/title/sidebar | `KhungVanHanh.php`, `MenuTongQuanHeThong.php`, ExecutiveDashboard.css | Executive shell hiện chỉ bật overview/workforce | PARTIALLY_SUPPORTED | Cần thêm gate cho goods và active nav đúng phạm vi, giữ các menu khác |
| Kho chi nhánh | `Kho.Ma_CN NOT NULL UNIQUE`, FK Chi_Nhanh; Ma_Kho/Ten_Kho/Trang_Thai | Chưa có goods read endpoint | PARTIALLY_SUPPORTED | Xác nhận lọc kho/nhánh hoạt động và kho rỗng; không suy số kho từ rows Ton_Kho |
| Giá trị tồn kho hiện tại | `Ton_Kho.SL_Ton_Thuc_Te`, `Gia_Von_Binh_Quan`; routine nhập/return tính bình quân | `sp_bien_dong_ton`, `fn_tinh_gia_von_binh_quan`; không phải API báo cáo | PARTIALLY_SUPPORTED | Có căn cứ giá vốn; cần read projection nhất quán, kiểm dữ liệu và quy tắc rounding |
| Tồn/giữ chỗ/khả dụng/định mức | `Ton_Kho` PK (Ma_Kho,Ma_SKU); available generated actual−reserved | `vw_ton_kho_chi_nhanh` | PARTIALLY_SUPPORTED | Không có HTTP stock read; không dùng giá bán hoặc sửa available ở client |
| Cần bổ sung | `vw_canh_bao_ton_kho`: available <= minimum | View SQL; `WarehouseStatus.classify` presentation | PARTIALLY_SUPPORTED | Endpoint cần xác nhận policy và scope; xử lý missing/invalid khác zero |
| An toàn / theo dõi | `WarehouseStatus.js`: replenish <=min, watch <=140% min, safe >140% | Shared JS đã dùng VT04/VT05 | PARTIALLY_SUPPORTED | Ba nhóm chưa có server classifier/contract được nghiệm thu; không tạo ngưỡng mới |
| Grain đếm hàng | Ton_Kho theo SKU–kho; Phien_Ban_SP.Ma_SP nối sản phẩm | Không có aggregate API | NEED_DECISION | Prompt nói sản phẩm–kho; cần Minh chốt SKU–kho hay rollup Ma_SP, không gộp khác đơn vị |
| Biểu đồ/bảng/panel | Có nguồn raw tồn hiện tại + kho/chi nhánh | Không có projection goods | PARTIALLY_SUPPORTED | Một snapshot phải cấp cùng totals/rows; chỉ một chart, Dusty Rose, descending, zero axis |
| Biến động KPI tồn | Bien_Dong_TK có lượng actual/reserved và timestamp; Ngay_Cap_Nhat trên tồn chỉ mốc cuối | Không có historical stock report | BLOCKED | Không có snapshot giá vốn/định mức kỳ trước; chưa chứng minh replay đầy đủ; không suy lịch sử từ hiện tại |
| Danh sách sản phẩm/nhóm/quy cách | San_Pham, Danh_Muc_San_Pham, Phien_Ban_SP; Don_Vi_Tinh ở San_Pham | Không có catalog read HTTP API trong checkout | PARTIALLY_SUPPORTED | Cần paging/search/scope; quy cách theo SKU; không lấy catalog demo làm nguồn |
| Quan hệ sản phẩm–nhà cung cấp | Chỉ `Phieu_NH.Nha_Cung_Cap VARCHAR(150)` | Không có supplier model/service/API | BLOCKED | Text chứng từ không phải supplier identity hoặc quan hệ cung ứng |
| Báo giá theo NCC / cùng cơ sở giá | `CT_PNH.Don_Gia_Nhap` theo SKU trên chứng từ | Routine chỉ đọc giá nhập phục vụ giá vốn | BLOCKED | Không có quote master, hiệu lực, basis/thuế/phí hoặc conversion; giá nhập lịch sử không phải báo giá hiện hành |
| Xu hướng giá | Có giá nhập giao dịch, thiếu supplier ID và quote history | Không có quote history API | BLOCKED | Không so giá của NCC khác, không dùng text giống nhau để xác nhận cùng NCC |
| Nhà cung cấp ưu tiên từng sản phẩm | Không thấy field/relation ưu tiên trong schema | Không có mutation API | BLOCKED | Không thể persist lựa chọn bằng cấu trúc hiện tại đã khảo sát |
| Trạng thái và liên hệ NCC | Không có supplier master/contact/status | Không có supplier profile API | BLOCKED | Không suy từ nhãn NCC, brand hoặc contact demo |
| Lưu lựa chọn VT06 | Có Auth/session/CSRF primitives; role HTML route | Không có supplier mutation/transaction | BLOCKED | Chưa kiểm quyền action, eligibility, version conflict, idempotency hoặc side effects |
| VT05 xem NCC ưu tiên | BranchGoods presentation hỗ trợ dữ liệu supplier nếu nguồn cấp | Không có shared assignment read source | BLOCKED | Không lấy NCC trên phiếu nhập làm NCC ưu tiên SKU; cần cùng nguồn với VT06 |
| Liên hệ nhân viên kho | Nhan_Vien.Ma_CN → Tai_Khoan.Ma_VT/Ho_Ten/SDT/Email; role VT04 | `api/nhan-su.php` GET VT06 cho nhân sự, không phải kho contact endpoint | PARTIALLY_SUPPORTED | Có danh sách theo nhánh, không có nhân viên phụ trách SKU/kho; cần chốt contact scope và paging/filter phù hợp |
| Tooltip, focus, panel | WorkforceDashboard/Charts, ExecutiveDashboard CSS/JS | Component logic nội bộ, không phải package tooltip public | SUPPORTED | Reuse pattern fixed-body/rAF/clamp/focus; scope style .25/blur7/radius19 theo V3.2; panel 300–330px/280ms |
| Trend icon | Có helper icon/path và các SVG dùng chung | Chưa xác minh có key trending-up/down/minus đáp ứng mẫu | NEED_DECISION | Kiểm path map khi triển khai; dùng SVG zigzag mẫu nếu thiếu, không thêm thư viện |

Lưu ý `docs/API.md` hiện chỉ dẫn Auth tại baseline; checkout đã có thêm `public/api/nhan-su.php`. Không lặp kết luận lịch sử “chỉ có Auth API” cho toàn checkout. Hai file HTTP API hiện tìm thấy là auth.php và nhan-su.php; không có goods/supplier endpoint. Controller Tổng quan chỉ trả projection unconnected và directory branch, không cấp tồn kho/báo giá.

## Công thức và ràng buộc đề xuất

Các công thức dưới đây là mapping đề xuất cho triển khai sau, chưa phải số liệu live đã đối soát:

- Giá trị kho = SUM(SL_Ton_Thuc_Te × Gia_Von_Binh_Quan), chỉ trong scope được duyệt. Tổng hệ thống = tổng các kho cùng snapshot. Giá trị hiển thị triệu = tổng đồng / 1.000.000. Không nhân available với giá bán; không dùng Gia_Von_Tham_Chieu làm fallback. Cần xác nhận làm tròn ở dòng hay ở tổng, giữ decimal chính xác ở server.
- Kho chi nhánh = COUNT DISTINCT Ma_Kho trong danh mục kho thuộc scope, kể cả kho không có dòng tồn nếu chính sách chọn như vậy; không COUNT dòng join SKU. Schema UNIQUE Ma_CN xác nhận một kho mỗi nhánh, không có kho tổng. Đây sửa điểm mơ hồ multi-warehouse trong Learn VT05 cũ khi đối chiếu schema hiện tại.
- Trên grain SKU–kho được đề xuất: replenish khi available<=min; watch khi min<available<=1,4×min; safe khi available>1,4×min. Tái dùng WarehouseStatus với scaled BigInt ba chữ số thập phân. Invalid/null, over-reserved hoặc inconsistent không được gán safe. `summarize` hiện dedupe theo SKU: chỉ dùng sau khi scope từng kho; không đưa toàn hệ thống vào rồi mất các cặp cùng SKU khác kho.
- Phân loại watch/replenish là hai nhóm loại trừ nhau. Count là số cặp, không phải số lượng đơn vị hàng hoặc số sản phẩm duy nhất toàn hệ thống. Nếu Minh chọn Ma_SP–kho phải có quy tắc rollup SKU được xác nhận trước khi tính.
- Biến động = (current−previous)/previous×100; thiếu current/previous hoặc previous=0 → —. Stock value cả tăng/giảm màu neutral; count watch/replenish và quote tăng negative, giảm positive; quote không đổi minus neutral 0%. Không dựng previous bằng hệ số giả.
- Chiều dài thanh = value / chung axisMax bắt đầu 0; màu nội suy Dusty Rose theo giá trị, ties cùng màu; toàn zero không chia 0. Kho rỗng đã xác nhận khác lỗi/unknown. Giá trị cao nhất không được che số đầu thanh.
- So giá chỉ cùng SKU/quy cách/đơn vị/basis được xác nhận; các giá minimum bằng nhau đều teal; null là —. Không tự chọn minimum. Lịch sử giá phải cùng NCC và basis, ngày có nguồn thật.
- Dữ liệu đọc nhiều query cần cùng read snapshot như pattern NhanSuHeThong; không JOIN contacts/quotes vào stock rồi nhân bản tổng. Quyền server, paging completeness và stale-response handling phải được test riêng.

Các ràng buộc đã có căn cứ source: kho theo branch UNIQUE; available generated; tồn actual>=reserved>=0; định mức>=0; quantity DECIMAL(16,3), money DECIMAL(15,2); receipt theo Ma_Kho và SKU, trạng thái Nháp/Đã Duyệt/Đã Hủy. Không thay workflow VT04/VT05. Không có FK supplier để chứng minh eligibility/assignment/audit; HTML guard VT06 không thay kiểm quyền mutation.

## Quyết định gửi Minh

| ID | Cần xác nhận | Phương án đề xuất và dependency |
|---|---|---|
| G01 | Mở Session B trong khi thiếu backend? | Làm UI hai tab theo V3.2, runtime —/chưa kết nối, không demo fallback. Compare/save chưa có nguồn phải thể hiện chưa khả dụng, không fake success. Session B chỉ bắt đầu sau xác nhận mapping |
| G02 | “Sản phẩm” hay SKU? | SKU–kho cho count và so báo giá để giữ đúng quy cách; ưu tiên cũng theo SKU nếu Minh chốt. Nếu ưu tiên Ma_SP cần quy tắc áp dụng cho nhiều biến thể; không tự chốt |
| G03 | Scope hiện tại và classifier | Kho/nhánh hoạt động, kho rỗng, SKU inactive/vật tư/Cả Hai; xác nhận 140% hiện trạng VT04/VT05 cho server. Minh kho + Lương catalog |
| G04 | Lịch sử KPI | Trước mắt — cho biến động khi thiếu lịch sử đủ chứng minh. Chốt kỳ so sánh và timezone; không tạo snapshot/migration trong task này |
| G05 | Nguồn supplier/quotes/preference | Nếu có backend khác: chỉ định branch/commit/contract để audit tiếp. Nếu không: giao Minh/Lương thiết kế proposal riêng; mọi schema/migration cần phê duyệt riêng, chưa được phép thực hiện từ báo cáo này |
| G06 | Shared editor và contact scope | Cho phép thay đổi hẹp gate/layout/menu VT06 tại Session B; danh sách NV kho active cùng nhánh hay đầu mối chỉ định, phạm vi full contacts. Không kế thừa quyết định workforce sang goods nếu scope khác |

Khi backend supplier sẵn sàng: contract phải quy định identity sản phẩm/SKU và supplier, quan hệ hợp lệ/active, price basis/currency/unit, quote current/previous và ngày, preference/version, lỗi 403/404/validation/conflict. Dùng session, CSRF và transaction hiện có; server revalidate khi ghi. Thay preference không được xóa quan hệ cũ, sửa phiếu/giá vốn/lịch sử hoặc tự hủy giao dịch. Đây là yêu cầu nghiệm thu, chưa phải hợp đồng CONFIRMED hay endpoint đã tồn tại.

## Kiểm chứng đã làm và chưa làm

| Kiểm chứng | Kết quả thực tế |
|---|---|
| Branch/HEAD/status và shared diff | Đã đọc; baseline dirty được ghi nhận; không thao tác Git ghi |
| Static schema/SQL review | Đối chiếu Kho, Ton_Kho, catalog, receipts, movement, views và routine bình quân; xác nhận các field nêu trên trong file, không xác nhận live schema |
| Route/asset/API tracing | Đã lần system-products → Portal → legacy renderer, shell chỉ overview/workforce; VT04/VT05 presentation và classifier; không thấy goods/supplier API |
| Excel | Không tìm thấy workbook tại repo hoặc tìm theo tên trong GitHub directory; phân công chỉ theo reference |
| Source preservation | Hash 292 file PHP/JS/CSS/SQL/skill trước khi viết tài liệu; đối chiếu sau, xem source-preservation.json |
| DB/live API/ACL/snapshot | NOT_RUN: không có goods endpoint; không truy vấn DB trong Session A. Không dùng kết quả phiên khác làm PASS |
| UI/viewport/browser/clipboard | NOT_RUN: Session B chưa bắt đầu; bốn viewport 1280×720,1366×768,1440×900,1920×1080 sẽ kiểm sau |
| Supplier save/error/race/VT05 consistency | BLOCKED: thiếu supplier data model và API; chưa có ghi để kiểm thử |

## Danh sách nguồn đã đọc hoặc tra cứu

Đọc prompt V3.2 trong attachment và ba ảnh. Đọc Skill FE/Integration/Backend; references team-ownership, handover, pending-decisions, business-rules (phần liên quan); `docs/API.md`; Learn vt04-inventory, vt05-goods, vt06-executive, vt06-workforce; `handover/vt05-goods/REPORT.md`.

Source đã đọc phần liên quan/tra cứu selector và flow: `public/index.php`, `routes/web.php`, `app/Views/layouts/KhungVanHanh.php`, `app/Views/Components/ManagementPages.php`, `MenuTongQuanHeThong.php`, `app/Views/VanHanh/Portal.php`, `public/js/Management.js`, `AdminConsole.js`, `BranchGoods.js`, `WarehouseStatus.js`, `ExecutiveDashboard.js`, `ExecutiveCharts.js`, `WorkforceDashboard.js`, `WorkforceCharts.js`, `ReceptionDashboard.js`, `Chung.js`, `public/tainguyen/ExecutiveDashboard.css`, `app/Controllers/TongQuanHeThongController.php`, `app/Models/TongQuanHeThong.php`, `app/Models/NhanSuHeThong.php`, `public/api/nhan-su.php`, `database/01_Tables.sql`, `04_Procedures.sql`, `05_Views.sql`. Đây là review phần liên quan, không tuyên bố đã đọc mọi dòng mọi file.

## File tạo mới và bàn giao

- `handover/vt06-goods/AUDIT.md`: báo cáo Session A, mapping, công thức, blockers và quyết định.
- `handover/vt06-goods/source-preservation.json`: bằng chứng hash source trong cửa sổ viết tài liệu.
- `docs/integration/vt06-goods-learn.md`: Learn Session A.

Sai khác so với đích FINAL V3.2: hiện chưa có UI hai tab hay save supplier mới; Session A chỉ audit theo gate của prompt. Màu Dusty Rose, tooltip Clear Liquid Glass, panel read-only, zigzag trend và master–detail được giữ là tiêu chí Session B, chưa phải tính năng đã triển khai/VERIFIED.
