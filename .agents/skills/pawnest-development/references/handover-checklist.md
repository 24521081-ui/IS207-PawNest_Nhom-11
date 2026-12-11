# Lịch sử bàn giao Backend Skill 1.0.1

Ngày 11/12/2026, source main@839d2ca, giữ branch main theo Minh. Đây là gói tài liệu hợp nhất cuối của đợt, chưa commit/push; không phải biên bản nghiệm thu nghiệp vụ toàn hệ thống.

Checklist cho nhiệm vụ hiện tại nằm tại [quy trình chung](../../pawnest-integration/references/handover.md). Bên dưới ghi kết quả của đợt gói Backend ban đầu.

## Trước bàn giao

- [x] Một Skill pawnest-development, dùng source Lương; AGENTS tự chỉ dẫn đọc Skill cho task Backend.
- [x] Kế thừa Skill Minh cũ và Lương, hợp đồng Service/SQL/transaction/quyền/FE/API, giữ các khác biệt và proposal.
- [x] Quyết định mở/checklist/vận hành Auth nằm trong references; docs cũ cần giữ URL chuyển thành chỉ dẫn nguồn mới.
- [x] Không đổi branch/source nghiệp vụ/Database; không import/ghi dữ liệu/commit/push/merge trong đợt Skill.
- [x] Bản 1.0.1 kiểm frontmatter/UTF-8, link nội bộ và khả năng truy cập reference từ SKILL.md; số lượng và kết quả tại BanGiao/Backend-Skill-1.0.1-KiemTra.json. ZIP có manifest SHA-256 từng file, đối chiếu byte với workspace khi xuất.
- [ ] Minh và Lương chốt Service/DTO/ma trận quyền/chủ transaction/idempotency/timezone còn mở.
- [ ] Nghiệm thu ghi và concurrency trên database thử, FE Auth và nghiệp vụ E2E.

## Bằng chứng môi trường trong phiên trước đợt hợp nhất

| Ca | Kết quả / giới hạn |
| --- | --- |
| PHP/modules | PASSED: 8.2.12, PDO/pdo_mysql/mbstring/session |
| PDO chỉ đọc | PASSED: MySQL 8.4.11, paw_nest, port 3306, utf8mb4; SELECT Vai_Tro đọc 6 dòng |
| Session local | Ban đầu HTTP 500 do C:\xampp\tmp từ chối ghi; dùng session.save_path trong TEMP/PawNest-local-sessions, không sửa Auth/ACL |
| HTTP | PASSED: trang chủ 200 có PawNest và không warning PHP, Chung.css 200, khách GET me 401 |
| Git ignore local | PASSED: .gitignore nhận Config/database.local.php, không track; source diff sạch trước bắt đầu đợt Skill |
| Login/register/reset/checkout/booking/finance | NOT_TESTED trong phiên khảo sát local/Skill trước; giữ riêng báo cáo mới của Minh bên dưới |

Kết quả Auth/guard/reset concurrency/SMTP mock của Lương là lịch sử, tóm lược ở [auth-test-history](auth-test-history.md); không coi là chạy lại trên máy Minh. Gửi mail thật/UI reset còn BLOCKED. Tests cấu trúc Minh cũ không có trong source chuẩn, không tự tạo để khớp báo cáo.

## Cập nhật 1.0.1 — 11/12/2026

- BE-STOCK-BRANCH **CONFIRMED bởi Minh**: không kho tổng/điều chuyển, mỗi chi nhánh một kho; tồn SKU + chi nhánh khách chọn, không cộng gộp; FE hiển thị số lượng Backend cung cấp, Backend kiểm lại khi đặt hàng và quyết định cuối. Không xác nhận thay Lương; không chứng nhận triển khai/test.
- Giỏ nhiều chi nhánh, thời điểm/thời hạn giữ tồn và policy hủy vẫn PENDING. Service/API nghiệp vụ chưa triển khai không được nâng trạng thái.
- Minh báo cáo đã thử login/register trên localhost; thiếu đầy đủ ca và bằng chứng chi tiết, **chưa xác minh**, không gán PASSED cho ca chưa xác minh. Đợt 1.0.1 chỉ kiểm tài liệu/gói, không chạy ứng dụng/ghi DB; xem [testing](testing.md).
- Đã lập [bản đồ reference cho Integration Skill tương lai](frontend-integration.md); không tạo Skill mới, chưa đối chiếu Frontend Skill chung.

## Đọc gói và áp dụng

Minh review references/pending-decisions.md và service-contract.md trước bàn giao Lương. Kiểm SHA-256 từng file theo manifest.json trong ZIP. Source/SQL không nằm trong gói; người nhận dùng cùng source nền, so diff tài liệu trước khi áp, không giải nén đè local work/config. Nguồn kế thừa và giới hạn ở [sources-and-decisions](sources-and-decisions.md). Không tự gửi gói qua dịch vụ ngoài.

## Kiểm tra gói tài liệu

Báo cáo máy đọc: BanGiao/Backend-Skill-1.0.1-KiemTra.json trong gói. Kiểm độc lập bằng PowerShell/.NET: frontmatter đơn giản (chỉ name/description), UTF-8, link, reference reachable, SHA-256 manifest từng entry/byte workspace và source PHP/JS/CSS/SQL trước/sau. Không tái khảo sát SQL. Validator quick_validate.py không chạy trong đợt 1.0.1; không cài dependency. Kiểm git diff --check trước xuất; HEAD/branch giữ nguyên. Kết quả kiểm tài liệu không phải PASSED nghiệp vụ.
