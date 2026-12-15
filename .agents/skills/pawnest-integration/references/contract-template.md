# Mẫu hợp đồng API theo chức năng

Mỗi API mới ghi một mục trong [danh mục API](../../../../docs/API.md) hoặc một tài liệu tính năng được owner/consumer xác nhận và dẫn từ danh mục. Không tạo hai nguồn hợp đồng song song. Bản dưới là mẫu điền, không phải endpoint đã có.

```markdown
## [Mã chức năng / use case]
- Owner BE / consumer FE / người review:
- Route HTML + View + JS:
- HTTP method + URL tiếng Việt + action tiếng Việt + Content-Type:
- Trạng thái contract: PROPOSED | PENDING | CONFIRMED
- Implementation: NOT_IMPLEMENTED | IN_PROGRESS | IMPLEMENTED
- Test: NOT_TESTED | PASSED | FAILED | BLOCKED
- Phiên bản contract + baseline commit + version SQL:
- Actor/role, quyền action, Ma_KH/Ma_CN scope lấy từ server:
- CSRF/session, idempotency/retry (nếu ghi):
- Request fields: tên chính xác | type | required/null | validate | nguồn
- Response success: status + JSON envelope + data fields/type/null
- Error: HTTP status | mã lỗi nếu đã chốt | message | cách FE phản ứng
- Cạnh tranh/trạng thái: transaction owner, kiểm dưới khóa, side effect, replay
- Filter/sort/pagination/timezone nếu cần:
- UI loading/empty/error/success, reset/refresh, giữ input:
- Mock fixture (nếu có) / nguồn data thật:
- Test happy path + invalid + role/scope + stale/replay:
- Link PR hoặc commit / owner-consumer xác nhận / điểm mở:
```

Với luồng đọc chỉ cần các mục có liên quan; không tạo thủ tục phê duyệt nặng. Với ghi kho/tiền/phòng, yêu cầu dependency, transaction, side effect và test rollback/replay rõ trước nối thật. Không để field ví dụ làm hợp đồng chính thức.

## Ví dụ hợp đồng đã triển khai: danh tính phiên

`GET /api/xac-thuc.php?action=thong-tin-ca-nhan` trả hồ sơ nullable khi có phiên hợp lệ. Khách nhận JSON 401 với CSRF bootstrap. Tham chiếu [API Auth](../../../../docs/API_Auth.md#api-hiện-có) và [giao tiếp FE–BE](transport-auth.md#papi-session-và-csrf) cho DTO và Postman.

## Ví dụ hợp đồng đã triển khai: tồn một SKU theo chi nhánh

`GET /api/ton-kho.php?action=kha-dung&ma_sku=<Ma_SKU>&ma_cn=<Ma_CN>` là tra cứu công khai theo một cặp mã. `data` có `Ma_SKU`, `Ma_CN` và `SL_Kha_Dung` là DECIMAL string 3 chữ số lẻ. Cặp hợp lệ chưa có dòng tồn trả `0.000`. Tra [F14](../../../../docs/backend/F14.md) cho lỗi và các action liên quan. Đây là API đọc đã có. Catalog hiện có đường đọc qua PHP, còn policy ghi checkout và giữ tồn cần chốt theo [điểm chặn tích hợp](business-gates.md).
