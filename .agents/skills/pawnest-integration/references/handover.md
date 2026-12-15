# Phối hợp, Git và nghiệm thu

## Trước mỗi đợt

1. Tra nhiệm vụ trong Excel, xác định phạm vi, tiêu chí nghiệm thu và [owner/editor](team-ownership.md). Mở Skill và reference liên quan theo [AGENTS.md](../../../../AGENTS.md), đối chiếu source, branch/HEAD/status và diff.
2. Xác định dependency, kiểm Service/API Contract cần gọi, chốt phần ảnh hưởng với owner/consumer. Ưu tiên Service/API theo dependency gần nhất; làm phần độc lập được giao trước.
3. Dùng nhánh riêng cho phần phát triển khi được giao. Bảo toàn local work; tạo/đổi nhánh, fetch, pull, commit, push, PR và merge theo quyền đã giao. Tránh reset, stash, force-push hoặc ghi đè thay đổi để đồng bộ.
4. Triển khai và kiểm thử trong phạm vi. Giữ secret trong cấu hình local được ignore hoặc môi trường. Kiểm thử ghi trên DB riêng. Khi đóng gói tài liệu, đối chiếu allowlist và hash; giữ local config, credential, session, SQL dump và source ngoài gói tài liệu.

## Mẫu nhật ký ngắn mỗi chức năng

```markdown
### [Ngày] [Use case] — [Tên]
- Branch / commit / base / version Skill & SQL:
- FE: route + View/CSS/JS + UI states, mock hay API thật:
- BE: endpoint/method + Controller/Model/Service/SQL:
- Contract: link, trạng thái xác nhận, DTO/error/scope, thay đổi phá tương thích:
- File chung cần review / editor:
- Test đã chạy: môi trường, input, expected, actual, PASS/FAIL/BLOCKED:
- Chưa xong / dependency / người nhận / mốc:
```

Chỉ ghi phần liên quan trong nhật ký task, cập nhật tài liệu chức năng và đính bằng chứng vào PR. Ghi riêng trạng thái hợp đồng (CONFIRMED/PROPOSED/PENDING/SUPERSEDED), triển khai (IMPLEMENTED/IN_PROGRESS/NOT_IMPLEMENTED) và kiểm thử (PASSED/FAILED/BLOCKED/NOT_TESTED). Kèm người xác nhận/ngày/phạm vi cho CONFIRMED, ca/môi trường/commit/bằng chứng cho PASSED. Review diff trước khi merge được phép.

## Checklist trước merge và sau merge

1. Đối chiếu branch/commit chung, Skill, schema/seed/sample version; lint PHP và JS nếu có công cụ. Kiểm git diff --check, .gitignore, không stage credential.
2. Chạy API độc lập với cookie/CSRF đúng; validate input, role/scope sai, ID không tồn tại, xung đột. Test DB riêng, fixture rõ. Ghi NOT_TESTED/BLOCKED nếu không có môi trường.
3. Nối UI: hiển thị đúng response thật, không còn mock cho chức năng đã nối, loading/empty/error/success, desktop/mobile, không console error. Đổi SKU/branch/phòng liên tục để thử response cũ.
4. Kiểm ghi: tranh chấp tồn hai khách, đặt trùng phòng, rollback khi một bước lỗi, retry không ghi đúp; POS/return/bill/tiền đối chiếu số liệu/sổ kho. Test callback/refund chỉ sandbox/mô phỏng nếu chưa được phép giao dịch thật.
5. Kiểm sáu role, menu đúng nhưng server vẫn từ chối truy cập URL/API/ID trái quyền; không leak dữ liệu. Sau merge chạy lại ca liên quan đến file chung. Ghi commit tích hợp và blocker chứ không báo PASS theo suy đoán.

## Tiến độ và phiên bản

Đọc mốc tiến độ, deadline, kết quả cần đạt và ghi chú phân công ở sheet **Kế hoạch** trong Excel; tra [hướng dẫn đọc bảng](team-ownership.md). Đối chiếu phiên bản chính thức với [bàn giao bộ Skill](../../../../docs/integration/skill-system-handover.md). Tên runtime và kết quả đợt refactor thuộc [báo cáo sau merge](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md). Khi sửa hướng dẫn, kiểm liên kết, endpoint/action và chữ ký với source. Giữ bằng chứng và kết luận của các mốc trước theo phạm vi test gốc.
