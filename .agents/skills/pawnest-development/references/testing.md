# Kiểm thử theo lớp

Không kết luận ứng dụng hoạt động chỉ vì lint hoặc Skill hợp lệ. Phân biệt lỗi Git, syntax, runtime, DB, tích hợp và nghiệp vụ. Chỉ chạy ca thuộc nhiệm vụ; ghi thử dùng DB tách biệt đã được giao. Hiện không có tests/check-structure.php hoặc tests/check-database.php trong source Lương, không chạy lệnh từ Skill Minh cũ như file đã tồn tại.

| Lớp | Ca và bằng chứng |
| --- | --- |
| Môi trường | PHP/extensions/session writable; PDO SELECT metadata, charset/timezone, schema/SQL hash; không credential |
| Wiring | php -l file PHP đổi; require/casing/signature/namespace/route; node --check JS nếu có Node. Không cài dependency chỉ để lint |
| Auth | JSON sai, confirm, trùng email/SĐT, email/SĐT login, khóa/nghỉ việc, rotate cookie/token, logout, CSRF; ca ghi trên DB thử |
| Quyền | VT01 đúng/sai chủ, VT02–05 sai branch/role/mã null, VT06 vẫn cần quyền chức năng, client giả ID/role |
| Kho/đơn | Hai checkout tranh SKU, thiếu tồn, hold/cancel/out/replay, gây lỗi giữa bước rồi kiểm rollback toàn bộ/tồn/snapshot |
| Booking | Sai chủ thú, chi nhánh/dịch vụ, cân nặng/sức chứa, hai lượt giữ phòng/slot cạnh tranh, nhận-trả/phụ thu |
| Hóa đơn/tài chính | Tổng dòng/giảm/cọc/phụ thu, callback lặp/trễ, hoàn đúng gốc và giới hạn, RETURN_IN một lần, quỹ không tăng hai lần |
| HTTP/AJAX/UI | Status/JSON, loading/double submit, mất mạng/JSON lỗi, giữ form, token hết phiên/rotate, route và assets/layout |
| Tài liệu/ZIP | Frontmatter/link, nguồn duy nhất, trạng thái proposal, manifest/hash, secret exclusion, source/SQL diff sạch |

Concurrency cần hai connection/client thật, mock không chứng minh lock. Retry deadlock chỉ toàn use case có idempotency và giới hạn đã chốt; không retry một CALL giữa transaction. Rollback SQL không hoàn tiền thật. Test auth reset cần SMTP giả lập, không tự gửi email thật.

Mẫu kết quả: ID | ngày/môi trường | commit + hash nếu working tree | SQL hash | tiền điều kiện | expected/actual | PASSED/FAILED/BLOCKED/NOT_TESTED | evidence | owner. Bằng chứng lịch sử khác test mới. Checklist hiện hành ở [Integration handover](../../pawnest-integration/references/handover.md); chuẩn hóa Minh và review Auth Lương chỉ là lịch sử, không tái dùng trạng thái PASS cho code/máy khác.

## Kiểm hồi quy hợp đồng hiện hành

- Cài dependency từ lockfile theo [môi trường local](environment.md). Kiểm require/include theo đường dẫn thật, class/hàm bằng Reflection và giữ tên, kiểu, mặc định tham số của hợp đồng đã công bố.
- Dùng endpoint/action trong [danh mục API](../../../../docs/API.md). Client độc lập giữ cookie jar và token qua GET `/api/xac-thuc.php?action=thong-tin-ca-nhan`, ghi nhận JSON 401 có token trước login. So `Allow`, JSON/status khi sai method/action và kết quả quyền theo sáu vai trò khi liên quan.
- Kiểm Chrome và Network cho luồng FE đã nối. Tách kết quả API, HTML đọc qua Model và UI ghi E2E. [Báo cáo fullstack](../../../../docs/integration/luong-review/fullstack-post-merge-review.md) · [Hồi quy đổi tên](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md)

## Báo cáo localhost của Minh — 11/12/2026

Minh báo cáo đã thực hiện kiểm thử **đăng nhập và đăng ký trên localhost**. Đây là kết quả do Minh báo cáo, chưa có đầy đủ test case và bằng chứng chi tiết; không tự suy diễn mọi ca đều thành công. Chưa có expected/actual từng ca, payload/luồng UI hay API, commit/hash bản thử, môi trường chi tiết và bằng chứng HTTP/DB. Ghi nhận báo cáo **chưa được xác minh**, không gán PASSED cho các trường hợp chưa xác minh; ca chi tiết là **NOT_TESTED trong đợt cập nhật tài liệu 1.0.1**. Không chạy lại Auth hoặc ghi DB trong nhiệm vụ này.

Khảo sát cùng mốc ghi nhận form thiếu `password_confirmation`. Kết quả của mốc đó độc lập với hồi quy Chrome sau merge được liên kết ở trên. Lịch sử phía Lương tại [auth-test-history](auth-test-history.md) và smoke môi trường tại [checklist](handover-checklist.md) giữ phạm vi riêng.

## Ca tích hợp kho cần chuẩn bị, chưa thực hiện

Theo BE-STOCK-BRANCH tại [business-rules](business-rules.md): cùng SKU ở hai chi nhánh phải trả tồn riêng; chi nhánh được chọn thiếu tồn phải bị từ chối dù chi nhánh khác còn hàng; FE hiển thị đúng số lượng/chi nhánh Backend trả; đổi lựa chọn không dùng response cũ; Backend kiểm lại khi tồn thay đổi giữa đọc và đặt hàng; hai checkout cạnh tranh không bán vượt tồn. Tất cả **NOT_TESTED trong đợt 1.0.1**. Chỉ viết expected cụ thể cho giỏ nhiều chi nhánh, giữ tồn/hạn giữ/hủy sau khi BE-STOCK-POLICY được chốt; không nghiệm thu chính sách chưa quyết định.
