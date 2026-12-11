---
name: pawnest-integration
description: Tích hợp Frontend và Backend PawNest bằng API Contract, AJAX, JSON, Session, CSRF, role/scope, hợp đồng dữ liệu, phối hợp Minh/Lương/Mỹ/Định, kiểm thử và merge. Dùng khi thiết kế API, nối mock với dữ liệu thật, thay hợp đồng, phát triển chức năng có dependency liên thành viên hoặc nghiệm thu tích hợp PawNest.
---

# PawNest Integration

Phiên bản 1.0.0-rc.1 · 11/12/2026 · ứng viên review, không phải biên bản cả nhóm phê duyệt.
Baseline chung được hai báo cáo tham chiếu: main@839d2ca642497b05ffb2e4d381a5cf2a52b1353a. Kiểm lại checkout thực tế; không reset về mốc này.

## Quy trình mỗi task

1. Kiểm tra git status, branch, HEAD và phạm vi. Dùng [AGENTS.md](../../../AGENTS.md) để chọn [Frontend Final](../pawnest-fe/SKILL.md) và [Backend 1.0.1](../pawnest-development/SKILL.md). Tra [phân công theo Excel](references/team-ownership.md) và xác nhận editor file chung.
2. Xác định màn hình, role/action, dữ liệu đầu vào, đầu ra, file FE/BE, dependency và mức triển khai theo [bản đồ tích hợp](references/feature-map.md). Đọc [nền giao tiếp](references/transport-auth.md), [nghiệp vụ và điểm chặn](references/business-gates.md) theo luồng cần làm.
3. Đọc [hợp đồng Auth đang dùng](../pawnest-development/references/api-contract.md) hoặc tài liệu API đã được nhóm xác nhận. Nếu API chưa có, dùng [mẫu hợp đồng](references/contract-template.md) để thống nhất tối thiểu method, URL, fields/type, response/lỗi, quyền/scope và UI states với owner/consumer; không đặt endpoint và nói đã có. Ghi trạng thái riêng CONFIRMED/PENDING/PROPOSED, IMPLEMENTED/NOT_IMPLEMENTED/IN_PROGRESS, PASSED/FAILED/NOT_TESTED/BLOCKED.
4. Phát triển đúng quyền sửa file. FE dùng fixture theo hợp đồng đã xác nhận, đánh dấu mock; BE viết logic độc lập và kiểm thử bằng DB riêng. Đừng tạo lõi PDO/Auth/router/helper thứ hai. Không thay mock thành giao dịch thật cho tới khi hợp đồng, endpoint, quyền và test lỗi sẵn sàng. Không tự gọi Service chưa có hoặc dùng stub production.
5. Khi nối thật, chạy API riêng trước; nối UI từng luồng qua P.api, kiểm server role/scope, trạng thái và số liệu DB. Tránh trả secret, giá vốn cho khách, dữ liệu khác chủ/chi nhánh; không coi dữ liệu local là kết quả giao dịch. Với ghi tiền/kho/phòng, kiểm [business gates](references/business-gates.md) trước khi chạy.
6. Bàn giao theo [workflow](references/handover.md): branch/commit, loại thay đổi, contract, file, trạng thái, test và blocker. Dùng một editor cho file chung; review diff, không ghi đè thay đổi của người khác; không tự commit/push/merge ngoài yêu cầu. Kiểm thử sau merge trước khi báo hoàn thành.

## Quy tắc nguồn và phạm vi

- Nghiệp vụ user đã chốt, hợp đồng có owner/consumer xác nhận, code/schema đúng commit là các nguồn cần đối chiếu. Khi mâu thuẫn, ghi điểm lệch và hỏi đúng owner trước khi thay contract; code đang chạy không tự động là nghiệp vụ mong muốn. Không copy đề xuất cũ đè 1.0.1.
- FE Skill quản lý thiết kế/UI/components; BE Skill quản lý nội bộ PHP/SQL/Service/transaction; Integration Skill quản lý biên HTTP/DTO/quyền và phối hợp. Không sao chép toàn bộ hai Skill vào đây.
- Đọc [adoption](../../../docs/integration/pawnest-integration-adoption.md) khi hợp nhất gói hoặc đổi AGENTS.md. Bản rc.1 không tự cấp quyền Git, không sửa ứng dụng, không được hiểu là đã kiểm thử live.
