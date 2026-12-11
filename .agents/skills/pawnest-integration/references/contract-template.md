# Mẫu hợp đồng API theo chức năng

Mỗi API mới ghi một mục trong registry chung docs/API.md hoặc tài liệu feature đã được AGENTS.md chỉ định. Không tạo hai nguồn hợp đồng song song. Bản dưới là mẫu điền, không phải endpoint đã có.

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

GET /api/auth.php?action=me, không body; cookie phiên; mọi vai trò đã đăng nhập. 200 success=true, data hồ sơ Ma_TK/Ma_VT và Ma_KH/Ma_NV/Ma_CN nullable. 401 với khách, envelope thất bại và token nếu server cấp. FE không coi 401 là user hợp lệ. Cấu trúc chi tiết ở [hợp đồng Auth Backend](../../pawnest-development/references/api-contract.md). Trạng thái có code tại baseline, test mới chưa chạy nếu chưa có kết quả môi trường hiện tại.

## Ví dụ lập hợp đồng mới: tồn một SKU theo chi nhánh

Chỉ là mẫu nhu cầu, PROPOSED / NOT_IMPLEMENTED / NOT_TESTED: đọc theo SKU + chi nhánh hoặc danh sách nhánh cung cấp; data phải định danh Ma_SKU, Ma_CN và số khả dụng cùng kiểu/độ chính xác được chốt. Không trả giá vốn. FE cần loading, 0 tồn, nhánh không có row, lỗi mạng và response cũ. Minh (BE kho) + Lương (consumer checkout) + FE phải thống nhất URL/method/trường/null/error trước khi gọi endpoint thật. Không tự đặt URL, không giả lập response thật khi chưa có API.
