# Tích hợp Frontend

1. Xác định màn hình, module trong `public/js/` và dữ liệu đang nhúng hoặc lưu local. `app/Views/layouts/KhungCuaHang.php` nạp `pawnest-data` và module chung. `public/index.php` có dữ liệu demo, `public/js/Chung.js` duy trì localStorage và sessionStorage. `DatLich.js` lưu bản nháp và `SanPham.js` lưu mua ngay trong sessionStorage.
2. Chốt trường, lỗi, quyền và nguồn dữ liệu theo [API](api-contract.md). Backend kiểm thử API độc lập, sau đó Frontend kết nối `P.api` và thay phần demo liên quan. Giữ view/layout/component, CSS và ảnh đang dùng trừ khi task giao thay đổi.
3. Kiểm tra thành công, lỗi validation, lỗi mạng, dữ liệu trống, quyền bị từ chối và hai request cùng lúc. Bàn giao đường dẫn màn hình, API, branch/commit và phần còn demo.

Backend tính lại giá bán, tồn khả dụng và giá vốn, phòng và slot Grooming, điều kiện thú cưng, giá gói/dịch vụ, voucher, cọc, phụ thu, hóa đơn và thanh toán khi ghi. Các khoản giá/phí ước tính trên FE phải được Backend xác nhận khi ghi. Riêng tồn kho, FE hiển thị số lượng khả dụng cụ thể do Backend cung cấp theo quy tắc bên dưới. Đăng ký hiện thiếu `password_confirmation` theo code đã khảo sát; báo cáo thử mới của Minh chưa đủ bằng chứng để kết luận lỗi này đã được xử lý. Đăng nhập email legacy còn tương thích. Hai route reset dùng HMAC và cần trang nhận fragment, khóa ký cùng cấu hình email. Xem [vận hành xác thực](auth-operations.md).

Kế thừa kinh nghiệm Minh: map ID demo sang ID string thật, không dùng index mảng làm PK. Không xóa toàn bộ storage khi nối một màn; hồ sơ/giỏ/lịch UI thay đổi không chứng minh đã ghi DB. Giữ input khi lỗi, chỉ thay demo đúng luồng giao. P.api chưa hỗ trợ signal/FormData, không truyền như tính năng đã có. Một editor cho Chung.js/layout/ThanhToan.js; FE theo màn còn PENDING, không tự gán Mỹ/Định theo thứ tự tên.

## Tồn kho theo chi nhánh

**BE-STOCK-BRANCH — CONFIRMED bởi Minh ngày 11/12/2026**, Lương chấp thuận trong bản nghiệm thu. Không kho tổng; mỗi chi nhánh một kho và không điều chuyển. Bán online dùng tồn của chi nhánh khách chọn theo từng SKU, không cộng gộp các chi nhánh. FE hiển thị số lượng khả dụng cụ thể Backend trả về, gắn đúng SKU/chi nhánh; không tự tính số cuối cùng từ mock hoặc storage. Khi đổi chi nhánh/SKU phải lấy dữ liệu tương ứng, tránh dùng response cũ cho lựa chọn mới. Backend kiểm lại tồn khi đặt hàng và quyết định kết quả cuối cùng, dù FE vừa hiển thị đủ hàng.

Endpoint/tên trường/kiểu dữ liệu/lỗi tồn chưa được chốt; xem [Service proposal](service-contract.md) và [API](api-contract.md), không coi đây là API đã triển khai. Giỏ nhiều chi nhánh, thời điểm/thời hạn giữ tồn và chính sách hủy đơn vẫn [PENDING](pending-decisions.md).

## Đầu vào Backend cho Integration Skill

Bản đồ dưới đây giữ liên kết về hợp đồng Backend. Các quy ước phối hợp, API và checklist liên thành viên dùng [Integration 1.0.0-rc.1](../../pawnest-integration/SKILL.md). Các điểm PENDING chưa thành hợp đồng.

| Chủ đề | Reference Backend cần tham chiếu | Nội dung phải mang sang bước review tích hợp |
| --- | --- | --- |
| API contract | [api-contract](api-contract.md), [integration-contract](integration-contract.md), [service-contract](service-contract.md) | Endpoint/method/request/DTO/null/lỗi; phân biệt HTTP Auth có sẵn và Service/API nghiệp vụ proposal |
| AJAX và P.api() | [ajax-conventions](ajax-conventions.md) | Signature, same-origin, JSON, Error.status, token chỉ cập nhật khi thành công; FormData/abort chưa hỗ trợ |
| JSON response | [api-contract](api-contract.md) | success/message/data/csrf_token; không tự thêm field errors hoặc đổi validation sang 422 |
| Session và CSRF | [authentication](authentication.md), [api-contract](api-contract.md), [auth-operations](auth-operations.md) | Cookie/rotate/logout, bootstrap me 401, X-CSRF-Token; reset HMAC và giới hạn UI/relay |
| Validation và lỗi | [api-contract](api-contract.md), [ajax-conventions](ajax-conventions.md), [coding-conventions](coding-conventions.md) | Server validate, HTTP status, lỗi mạng/parse, giữ form; không lộ SQL hay retry ghi tùy ý |
| Data mapping | [database](database.md), [service-contract](service-contract.md), [business-rules](business-rules.md) | ID string/null/ENUM/decimal/snapshot, SKU + chi nhánh; tên trường/kiểu API mới còn cần chốt |
| Mock data | [frontend-integration](frontend-integration.md), [architecture](architecture.md), [dependency-matrix](dependency-matrix.md) | Vị trí demo/storage, thay đúng luồng bằng dữ liệu thật; fixture/test double không chứng minh production đã tích hợp |
| Phân quyền | [authentication](authentication.md), [responsibilities](responsibilities.md), [file-ownership](file-ownership.md) | Server role/branch/owner, menu không cấp quyền; ma trận CRUD/shared editor còn mở |
| Git workflow | [git-workflow](git-workflow.md) | Giữ branch và local work; quyền commit/push/merge theo task; gói tài liệu allowlist, không secret |
| Dependency | [dependency-matrix](dependency-matrix.md), [pending-decisions](pending-decisions.md), [transaction](transaction.md) | Contract/implementation/E2E blockers, chủ transaction và idempotency; không nâng proposal thành implementation |
| Testing và handover | [testing](testing.md), [handover-checklist](handover-checklist.md), [auth-test-history](auth-test-history.md) | Ca độc lập/E2E/concurrency, expected/actual/evidence/hash, phần mock còn lại; báo cáo Minh chưa được xác minh, lịch sử Lương tách riêng |
