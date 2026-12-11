# Mẫu hợp đồng API theo chức năng

Mỗi API mới ghi một mục trong [danh mục API](../../../../docs/API.md) hoặc một tài liệu tính năng được owner/consumer xác nhận và dẫn từ danh mục. Không tạo hai nguồn hợp đồng song song. Bản dưới là mẫu điền, không phải endpoint đã có.

```markdown
## [Mã chức năng / use case]
- Owner BE / consumer FE / người review:
- Route HTML + View + JS:
- HTTP method + URL + Content-Type:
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

## Ví dụ contract đã có: Auth me

Tra GET me tại [bảng API Auth](../../../../docs/API_Auth.md#api-hiện-có), gồm hồ sơ nullable và bootstrap phiên khách. Dùng trạng thái đã có code ở baseline; ghi test mới theo ca và môi trường thực tế.

## Ví dụ lập hợp đồng mới: tồn một SKU theo chi nhánh

Chỉ là mẫu nhu cầu, PROPOSED / NOT_IMPLEMENTED / NOT_TESTED: đọc theo SKU + chi nhánh hoặc danh sách nhánh cung cấp; data phải định danh Ma_SKU, Ma_CN và số khả dụng cùng kiểu/độ chính xác được chốt. Không trả giá vốn. FE cần loading, 0 tồn, nhánh không có row, lỗi mạng và response cũ. Minh (BE kho) + Lương (consumer checkout) + FE phải thống nhất URL/method/trường/null/error trước khi gọi endpoint thật. Không tự đặt URL, không giả lập response thật khi chưa có API.
