# Nguồn kế thừa và kết quả hợp nhất

Các mục bên dưới ghi lịch sử hợp nhất Backend Skill 1.0.1 ngày 11/12/2026. Tra [báo cáo refactor](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md) cho tên source hiện hành. Baseline code main@839d2ca; working tree sạch trước đợt docs 1.0.0 và đã có thay đổi tài liệu khi bắt đầu đợt 1.0.1. Nhiệm vụ Minh: giữ Backend Skill/source Lương/branch main, không sửa source/SQL/Database, không commit/push/merge. Đây là quyết định tài liệu của Minh, không giả là chữ ký chung về Service Contract.

## Đồng bộ vào bộ ba Skill

Bản này được giữ ở đường dẫn Backend hiện hành cùng Frontend Final và Integration 1.0.0-rc.1. [Nghiệm thu phía Lương](../../../../docs/integration/luong-review/luong-backend-skill-acceptance.md) đã xác nhận quy tắc kho và nền, chấp thuận từng method. [Phân công theo Excel](../../pawnest-integration/references/team-ownership.md) là căn cứ theo màn. Các mục bên dưới ghi lịch sử gói Minh. Nguồn đang dùng xem tại [bàn giao bộ Skill](../../../../docs/integration/skill-system-handover.md).

## Nguồn cập nhật 1.0.1

Yêu cầu Minh ngày 11/12/2026 xác nhận BE-STOCK-BRANCH: không kho tổng/điều chuyển, mỗi chi nhánh một kho; online lấy tồn SKU + chi nhánh khách chọn, không cộng gộp; FE hiển thị số lượng khả dụng cụ thể từ Backend, Backend kiểm lại khi đặt hàng và quyết định cuối. **CONFIRMED bởi Minh** trong gói BE; Lương sau đó chấp thuận trong bản nghiệm thu đã liên kết ở trên. Chi tiết tại [business-rules](business-rules.md) và [pending-decisions](pending-decisions.md); không tự chốt giỏ nhiều chi nhánh, thời điểm/thời hạn giữ tồn hay policy hủy.

Minh báo cáo đã thử login/register localhost, chưa đủ test case/bằng chứng; [testing](testing.md) ghi riêng báo cáo chưa xác minh, không nâng ca chưa xác minh thành PASSED. Đợt này chỉ kiểm tài liệu/gói, không tái khảo sát toàn source hay chạy test nghiệp vụ.

Kế hoạch mới của Minh là chuẩn bị Integration Skill dựa trên Backend Skill và Frontend Skill chung; [bản đồ đầu vào Backend](frontend-integration.md) không phải Skill mới hay xác nhận đã đối chiếu FE. Ràng buộc không tách ba Skill của đợt 1.0.0 là lịch sử, không phủ định kế hoạch tương lai này. ZIP 1.0.0 giữ nguyên để đối chiếu; ZIP 1.0.1 và manifest mới định danh nội dung cập nhật.

## Nguồn đã đối chiếu

| Nguồn | Cách dùng / giới hạn |
| --- | --- |
| Skill Minh cũ ở ../Code/.agents/skills/pawnest-development | Đọc SKILL và 16 reference; kế thừa business rules BR01–22, contracts B1–B5, decimal/nullable, transaction/replay/test/FE. Chỉ đọc, không sửa source Minh. Metadata cũ nói minh/backend@344b13f và working tree, không khẳng định là HEAD hiện tại của thư mục đó |
| Skill Lương trong HEAD trước đợt docs | SKILL 0.1.0-draft và 16 reference, dùng cùng source main hiện tại; sửa mô tả lỗi thời Config/ignore, giữ code/kiến trúc |
| docs/shared-skill-comparison.md | Bằng chứng so hai Skill/SQL cũ; kết luận reset cần migration đã lỗi thời sau HMAC hiện tại, không áp lại |
| docs/integration/luong-review/ | Đợt 1.0.0 đã đọc backend-review, shared-core-review, auth-contract, service-requirements, integration-input, test-results; AGREE là phản hồi một phía. Proposal relocation/tách ba Skill không áp dụng trong đợt hợp nhất 1.0.0; kế hoạch Integration Skill mới theo mục cập nhật 1.0.1 ở trên |
| docs/API.md, API_Auth.md, PhanQuyen.md | Hợp đồng, quyền và hướng dẫn Auth chuyển vào Skill; đường dẫn cũ giữ trang trỏ, không còn bản contract song song. Lịch sử test giữ riêng auth-test-history |
| Code/SQL thực tại main@839d2ca | Đọc Config, Core, Controller, Model, endpoint/router/JS và SQL liên quan; code/schema không sửa, DB không import/ghi thử trong task docs |
| Phiên cấu hình local trước task Skill | PHP/PDO/HTTP đã kiểm trên máy Minh, session override runtime; chứng minh local smoke, không E2E nghiệp vụ |

## Nội dung thống nhất trong tài liệu

- Một entrypoint Backend Skill hiện hữu, không tạo Skill mới trong đợt 1.0.1. AGENTS dùng cho task Backend, references nạp theo việc; Integration Skill tương lai mới chỉ có bản đồ đầu vào Backend.
- Giữ vị trí Config/database.php, hàm database(), Auth/stamp/guard và router Lương. Không nhập kiến trúc Minh cũ.
- Một nguồn cho core signatures (integration-contract), Service proposals (service-contract), HTTP (api-contract), pending decisions, checklist. Docs cũ là trang trỏ hoặc lịch sử.
- Quy chuẩn kế thừa: prepared SQL, server role/scope/owner, decimal chính xác, same PDO/caller transaction, cursor CALL, không ghi lại side effects SP, secret ngoài Git/ZIP và kiểm thử theo lớp. Đây là quy tắc làm việc hợp nhất; policy nghiệp vụ và contract chưa ký vẫn PROPOSED/PENDING.
- Dùng ID theo chủ đề và alias M/L:Dxx để không nhập nhầm D03 timezone với ignore, D17 actor với confirm/reset.

## Chưa thống nhất hoặc chưa kiểm chứng

Constructor/PDO từng call, naming/namespace/method tối thiểu, DTO payment/voucher/invoice và nullable actor; ma trận CRUD; transaction/replay/retry; POS; vốn hàng trả và README mâu thuẫn; công nợ/hoàn/cọc/callback; voucher hủy; timezone/rounding; shared/FE editor; live schema và checkout máy Lương. Form thiếu confirm và reset UI/mail thật còn tồn tại, không sửa ở đợt này. Xem pending-decisions và service-contract.

## Dấu vết nguồn Skill cũ

Mỗi dòng dưới: SHA-256 raw bytes của file Minh đã đọc; Git blob ID của file Lương ở HEAD 839d2ca trước chỉnh tài liệu. Hai loại hash được ghi rõ, không dùng lẫn. Gói bàn giao có manifest SHA-256 riêng cho bản hợp nhất.

| File trong Skill | Minh SHA-256 | Lương HEAD Git blob |
| --- | --- | --- |
| references/ajax-conventions.md | 00180a4e6afef76187bcd747a94260f3475a85e53b624e391bd1ab4d18f4fac2 | 007c03bf45a7ba3c559ccff2829c614f010b1af3 |
| references/api-contract.md | cf086b56592b0855bbd4b081a375fe2c849e33dec413db29a82e11caa5ab7c7c | f4dc0c36011559fef80630e6de26e974a541a51c |
| references/architecture.md | 68638bf94b5cc0612552933562399c8b2fb3b06201edf18a90a9f632792eb730 | 779855dc74cae3cbfd96f24b5393de3e2ea21b89 |
| references/authentication.md | f8e3e1caddcab0acb3d2edcef04cb6a13b3f03d44a31ad9a2eef7d8e67bcdd97 | 2671c60fee7f9b5dccccb4aa4677b0e3ed47ca6e |
| references/business-rules.md | 15d15bfd57b09b43d9d21935c3f373ffad72f2f1507269f6280d0fb47f819585 | 90263514752489f2041e7b05d6e201f9d0aef874 |
| references/coding-conventions.md | 440fde6ddda13c3c49ef568aff387ff4dc8ba4e185525ecb5fddd3439f8aa439 | 46312cfec1f0634f3ef995f2668603e8204c0160 |
| references/database.md | 533f71bb10b6e24beb54ea0680f64c0f85722a737585c72857c0fe350b4e089f | e0c0c271a1a1fbd24d2085792205546c5405176a |
| references/dependency-matrix.md | de7356ac34b7994d1ac84dc0c124c513e29fbbc2c339876e8459937abf5d71ff | cccd91b1c6a8492c6cbbbeef39b2f1aa0b164632 |
| references/environment.md | b75ce510ccfe748dac393aebf09fd252abc100addb491bce8117236b6ecac1bb | 429f789d768015ac8e7eacfe5581d1a0cddd6a66 |
| references/file-ownership.md | ba6cd0c0638a136b62036dce5158c003f6d9417f0a830fb161534819475668d1 | 8a738155e9104459f45e4404d0756fde4e8a72b4 |
| references/frontend-integration.md | c99039b6c8ec30c7224b6efc9949d18302eacb0896c9ee61f1eda43fe79c10b6 | f503144e99b7993210519afa0fbb98eaa6474204 |
| references/git-workflow.md | d815a658fbd8e4c8447ecb3fbc0bda6eda1c6c7805a0249026872e12569ffd7b | dafedc7b2e6502738bda2cbf23d5aa77190d9f14 |
| references/integration-contract.md | dbd70ce9f026dc89597e66e22b4cfb46547a2d633ed19a06b9cf5e7763be7ba8 | 4e4f16126822d15a2b4193b5f29d6a6f9f127aea |
| references/responsibilities.md | c3bc06820ad7988424b3f250921d715b66fbd6c135150a491b9fdb13d31ceb88 | e69d231f17f754368f0ab99eadcc1e3d0842c9b6 |
| references/testing.md | a54b297824b6d6476b4b6751c378721e9608a9e178fa6b704478f54ce12cb4f4 | 139eb16c9e405a9828c9b5b0230ad1fff43360a5 |
| references/transaction.md | 12965c253f18d9359fdbb29b461720d6e55d3acc88db7dbae61bf9f1e53d3bdb | 10d11bde474c18953cd6a0f9a73b20b40b530b6f |
| SKILL.md | ae73cf52fba9ea27fdc008946df03da5de0a184ee564487d5993767bcd2dac4c | 2d2f32642d945c260c9efc83b6a963eb262110d3 |
