---
name: pawnest-integration
description: Tích hợp FE–BE PawNest qua HTTP API, JSON, P.api, Session/CSRF, mapping, lỗi, dependency, quyền sửa file, Git, E2E, nhật ký và bàn giao.
---

# PawNest Integration · 1.0.0-rc.1

## VT05 Tổng quan V1.4

Xem [audit nguồn](../../../handover/vt05-overview/AUDIT.md), [Learn](../../../docs/integration/vt05-overview-learn.md) và [checkpoint](../../../handover/vt05-overview/VT05_TongQuan_V1.4_Checkpoint.md). View doanh số trước hoàn tiền không phải nguồn doanh thu thuần đầy đủ; Gia_Von_Binh_Quan hiện tại không chứng minh cost lịch sử. Phieu_NH Nháp không tự thành Chờ duyệt. Chưa có analytics API ở checkout; không kéo endpoint từ bản demo TEMP hoặc tạo contract chưa duyệt. Helper period nhận timezone explicit nhưng chưa nối live khi BE-TIMEZONE còn PENDING. Giữ Freeze, KPI —, operational snapshot độc lập kỳ và 120 ca có trạng thái thực thi trung thực.

## VT04 Kiểm kê V1.0

Đọc [checkpoint](../../../handover/vt04-stocktake/VT04_KiemKe_V1.0_Checkpoint.md) và [Learn](../../../docs/integration/vt04-stocktake-learn.md). Kiểm kê so với tồn thực tế; trống khác 0. Dùng chung inventory selector, draft nghiệp vụ riêng. CT_Kiem_Ke có SL_He_Thong/Ma_BD_Cuoi và procedure revalidate nhưng chưa có API/Service được kiểm thử; live concurrency/submit/ACL vẫn BLOCKED. Không tự map Nháp thành Chờ duyệt/Hoàn tất hoặc gọi duyệt từ VT04.

## VT04 Inventory V1.2

Khi sửa Tồn kho/Tổng quan VT04, đọc [Learn](../../../docs/integration/vt04-inventory-learn.md) và [bàn giao](../../../handover/vt04-inventory/REPORT.md). Dùng WarehouseStatus cho ba tình trạng và biên 40%; không coi preview là API/ACL đã nghiệm thu. Thiếu nguồn kho/lịch sử/cung ứng thì BLOCKED; giữ Database Freeze và API contract.

## VT04 Phiếu nhập kho V1.5

Đọc [checkpoint](../../../handover/vt04-receipts/VT04_PhieuNhapKho_V1.5_Checkpoint.md) và [32 Learn](../../../docs/integration/vt04-receipts-learn.md). Ba màn dùng Workspace và một draft trong bộ nhớ; không storage/persistence giả. Trạng thái schema là Nháp/Đã Duyệt/Đã Hủy, không suy thành Chờ duyệt/Từ chối. Supplier assignment, giá nhập, submit/batch/idempotency và ACL live vẫn BLOCKED. Fixture chỉ dùng server adminPreview; không gọi procedure duyệt từ VT04.

## Payment V1.4

Đối chiếu [audit API/schema theo checkout](../../../handover/payment-v1.4/AUDIT.md), [báo cáo](../../../handover/payment-v1.4/REPORT.md) và [Learn](../../../docs/integration/vt02-payment-learn.md). API trong bản BE demo riêng không chứng minh checkout này có endpoint. Hoa_Don/Thanh_Toan hiện ràng buộc một nguồn; unified UI không chứng minh có atomic mixed checkout. Không gọi tuần tự hai mutation, không suy idempotency từ khóa nút; cần contract request key/tra cứu kết quả, giá snapshot, tồn khả dụng, voucher và khoản đã trả. Giữ Database Freeze; thiếu API/lookup thì BLOCKED đúng dependency, tiếp tục UI độc lập.

Quy trình chung cho Minh, Lương, Mỹ và Định, nền `main@839d2ca`. Dùng [AGENTS.md](../../../AGENTS.md) để chọn Skill BE/FE theo phần việc. Giữ phiên bản gói rc.1 và đối chiếu [quyết định mở](../pawnest-development/references/pending-decisions.md) trước khi nối luồng còn chờ.

1. Xác định owner/consumer, màn, role/action, đầu vào, đầu ra và dependency. Đọc hợp đồng hiện có hoặc dùng mẫu để chốt phần cần tích hợp. Kiểm source để xác định endpoint và Service thực sự có.
2. Tách phần có thể làm độc lập. Cho FE dùng fixture theo hợp đồng và ghi rõ mock; BE kiểm độc lập trên môi trường thử. Nối thật khi endpoint, quyền, xử lý lỗi và dependency của luồng đã sẵn sàng.
3. Chạy API độc lập rồi nối UI qua helper chung. Kiểm case sai quyền, chi nhánh/chủ, lỗi dữ liệu và side effects liên quan. Ghi ca đã chạy, trạng thái và blocker trước review; chạy lại ca bị ảnh hưởng sau merge được phép.

| Cần làm | Reference |
|---|---|
| Tìm người phụ trách, editor, dependency theo màn | [Phân công theo Excel](references/team-ownership.md), [bản đồ tích hợp](references/feature-map.md) |
| HTTP, JSON, AJAX, Session/CSRF, mapping, lỗi | [Quy tắc giao tiếp](references/transport-auth.md), [API hiện có](../../../docs/API.md) |
| Chốt hoặc cập nhật contract | [Mẫu API](references/contract-template.md), [điểm chặn nghiệp vụ](references/business-gates.md) theo luồng |
| Git, E2E, nhật ký, bàn giao | [Quy trình nhóm](references/handover.md) |
| Kiểm nguồn bộ Skill | [Bàn giao hệ thống Skill](../../../docs/integration/skill-system-handover.md) |
| VT02 Calendar/đổi lịch dưới Database Freeze | [Bài học source audit và dependency](references/vt02-schema-freeze-learn.md) |


## VT02 Assignment Workspace

Đối chiếu [audit và blocker](../../../handover/vt02-assignment/REPORT.md) và [Learn](../../../docs/integration/vt02-assignment-learn.md) cho đổi người, swap task/ca và vệ sinh. Phải xác minh nguồn ca theo ngày, task vệ sinh độc lập, API atomic và quyền/chi nhánh trước khi nối ghi. Không coi presentation model là DTO đã duyệt; không bật confirm khi chỉ có preview. Không đổi schema/routine/seed hoặc dùng browser storage thay backend.


## VT02 Reception Calendar Refinement

Xem [source mapping, freeze verification và dependency](../../../handover/vt02-calendar/REPORT.md). Calendar hiện chỉ có presentation; model mount không phải hợp đồng API. Không nối handler localStorage để giả tiếp nhận/đổi lịch/hủy. Kiểm shared availability của website, quyền/nhánh, mốc nhận khác mốc bắt đầu Grooming, hold/expiry, transaction atomic, recheck và idempotency trước mutation. Phương án/đơn giá phải từ nguồn đã duyệt; không suy từ grid hoặc phí fixture. Không sửa database/routine/seed, không tự xác nhận race-condition safety từ test UI.

## VT02 Room Monitoring Workspace

Xem [audit/API mapping/freeze và blocker](../../../handover/vt02-rooms/REPORT.md) và [Learn theo quan hệ lưu trú](../../../docs/integration/vt02-rooms-learn.md). Checkout hiện chỉ có Auth API; không công bố endpoint phòng/lifecycle tưởng tượng. Phong.Trang_Thai không chứa occupied; cần nguồn CT_Dat_Phong đã xác minh. Nhật ký phải khớp Ma_CT_DP và Ma_TC; Ma_DL/pet đơn lẻ không đủ. PC_DV không chứng minh phân công vệ sinh độc lập. Thiếu nguồn thì giữ unknown/BLOCKED, không thay schema/routine/seed hay lấy nhân viên lượt trước làm người vệ sinh. update(snapshot) chỉ là presentation đồng bộ, không phải polling/API/ACL hay bằng chứng chống race. Giữ freeze, kiểm quyền chi nhánh tại read endpoint thực tế trước tích hợp; không đánh dấu full READY/APPROVED từ fixture.

## VT02 — backend thật trong bản demo cô lập, 21/12/2026

Kết luận thiếu API ở trên áp dụng checkout/main cũ. Đã tìm được `BE/minhforFE@5874f005` có lifecycle contract và API thật; xem [môi trường, mapping, kiểm thử](../../../handover/backend-connected/REPORT.md) và [Learn mới](../../../docs/integration/vt02-backend-demo-learn.md). Minh đã cho phép rõ việc tạo MySQL demo riêng và seed mẫu, giữ nguyên DB hiện tại; đây không phải quyền seed/reset/migration DB cũ. Adapter dùng P.api, session/CSRF, đầy đủ pagination, actual stay identity và epoch; không dùng storage/fixture runtime. Giữ backend của cùng commit, token/router/Auth thống nhất. Ca trực, phân công vệ sinh độc lập, tác giả nhật ký và ảnh phòng vẫn thiếu nguồn tương ứng; không bịa dữ liệu hoặc tự công bố toàn bộ nghiệp vụ production đã nghiệm thu.


## VT05 V1.4 — runtime refinement, 21/12/2026

[Learn runtime VT05 V1.4](../../../docs/integration/vt05-overview-v1.4-runtime-learn.md). Runtime `merge/test@1f00e3e` có API mới hơn checkout baseline; kết luận thiếu API cũ cần đọc đúng môi trường. Projection server read-only bổ sung không tạo endpoint HTTP. Renderer chart chỉ thử trong harness tách riêng; không đưa fixture vào vận hành. DB demo dừng và metadata datadir bị Access Denied, nên trạng thái **IMPLEMENTED_NOT_VERIFIED**; không dùng kết quả live đợt trước thay kiểm tra đợt này.
