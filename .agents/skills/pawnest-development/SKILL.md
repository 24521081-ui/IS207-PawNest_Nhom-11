---
name: pawnest-development
description: Phát triển, rà soát và tích hợp Backend PawNest cho Minh và Lương theo source PHP/MySQL hiện hành; dùng khi làm PDO, Auth, API, nghiệp vụ, Service Contract, transaction, môi trường hoặc bàn giao Backend.
---

# PawNest Backend · 1.0.1

Skill Backend chung cho Minh và Lương, ngày 11/12/2026, nền `main@839d2ca`. Source Lương là chuẩn kiến trúc. Các method đã chấp thuận phía Lương và các điểm mở ghi riêng trong [nghiệm thu Backend](../../../docs/integration/luong-backend-skill-acceptance.md). Với biên FE–BE, dùng thêm [Integration 1.0.0-rc.1](../pawnest-integration/SKILL.md).

## Bắt đầu nhiệm vụ

1. Đọc AGENTS.md, kiểm tra branch/HEAD/status/diff và code thật. Giữ branch hiện tại; không tự tạo/chuyển branch, commit, push, merge, pull hoặc stash. Chỉ thay đổi khi người dùng giao rõ.
2. Đọc [hợp đồng nền](references/integration-contract.md), [quyền file](references/file-ownership.md), [phụ thuộc](references/dependency-matrix.md) và [quyết định mở](references/pending-decisions.md). Bảng phân công đề xuất không tự cấp quyền sửa file người khác; quyền người dùng đã giao trong phiên không cần xin lại.
3. Chọn reference theo nhiệm vụ. Đối chiếu implementation trước khi dùng chữ ký. Làm phần độc lập được giao; không giả dependency production để báo thành công.

| Nhiệm vụ | Reference cần đọc |
| --- | --- |
| Cấu trúc, PHP, runtime local | [architecture](references/architecture.md), [coding-conventions](references/coding-conventions.md), [environment](references/environment.md) |
| PDO, SQL, thao tác ghi | [database](references/database.md), [transaction](references/transaction.md), [business-rules](references/business-rules.md) theo phân hệ |
| Session, quyền, HTTP | [authentication](references/authentication.md), [api-contract](references/api-contract.md); [auth-operations](references/auth-operations.md) khi làm reset/email |
| Gọi Backend bên kia | [service-contract](references/service-contract.md), [responsibilities](references/responsibilities.md) |
| Nối màn hình với Backend | [ajax-conventions](references/ajax-conventions.md), [frontend-integration](references/frontend-integration.md) |
| Phối hợp FE–BE | [Integration Skill](../pawnest-integration/SKILL.md) và liên kết Backend tại [frontend-integration](references/frontend-integration.md) |
| Kiểm tra, bàn giao | [testing](references/testing.md), [git-workflow](references/git-workflow.md), [handover-checklist](references/handover-checklist.md) |
| Nguồn kế thừa, quyết định thay thế | [sources-and-decisions](references/sources-and-decisions.md) |

## Ràng buộc nền

- Tái sử dụng database(): PDO tại Config/database.php, Auth/guard hàm toàn cục và điểm vào public/index.php, public/api/auth.php. Không chuyển về kiến trúc Minh cũ, tạo PDO/Auth/router song song hoặc thêm framework vì proposal khác code.
- Controller validate/điều phối; Model giữ prepared SQL. Service mới chỉ triển khai sau khi chốt giao diện cần dùng. Hiện chưa có app/Services/, class middleware hay autoload ứng dụng; không mô tả chúng là đã có.
- Server quyết định vai trò, chi nhánh, chủ sở hữu, giá, tồn, lịch và tài chính. Không lấy danh tính hay kết quả thanh toán client làm bằng chứng.
- Không tự import, sửa schema/routine, seed hoặc chạy DROP. Thay đổi nghiệp vụ/SQL cần nhiệm vụ và owner xác nhận; kiểm thử ghi trên database tách biệt. Bảo toàn View/layout/CSS/JS/ảnh ngoài phạm vi giao.
- Credential chỉ ở file local ignored hoặc môi trường; không đưa vào chat, log, diff hay ZIP. Chủ máy nhập mật khẩu trực tiếp.

## Trạng thái và nghiệm thu

Ghi riêng: thống nhất CONFIRMED/PROPOSED/PENDING/SUPERSEDED; triển khai IMPLEMENTED/IN_PROGRESS/NOT_IMPLEMENTED; kiểm thử PASSED/FAILED/BLOCKED/NOT_TESTED. CONFIRMED nêu người, ngày và phạm vi; xác nhận Minh trong phiên không phải cả hai đã ký. PASSED kèm ca/môi trường/commit hoặc hash/bằng chứng; lịch sử không phải kết quả mới.

Khi đổi contract: ghi khác biệt, owner/consumer, nullable/DTO/lỗi/side effects/chủ transaction và ca kiểm thử → chốt phần ảnh hưởng → triển khai đúng phạm vi → cập nhật reference duy nhất, kiểm consumer. Không tự nâng proposal thành quy định. Bàn giao file đổi, kết quả, hạn chế và dependency còn thiếu.
