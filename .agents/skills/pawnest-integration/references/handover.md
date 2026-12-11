# Phối hợp, Git và nghiệm thu

## Trước mỗi đợt

- Tra [phân công theo Excel](team-ownership.md) cho owner nghiệp vụ và dependency giữa Minh và Lương. Chốt một editor theo phạm vi task.
- Mỹ và Định nhận màn theo Excel, cùng review phần chung. File chưa có editor xác nhận ghi PENDING.
- File chung đặc biệt: public/index.php, routes/web.php, Chung.js, XacThuc.js, ThanhToan.js, layouts/Components, CSS chung, docs/API.md, AGENTS.md, Skill, README, .gitignore. Config/database.php/database/ do Minh điều phối và Lương review ảnh hưởng; Auth Core/Model/Controller/API Lương phụ trách. Không sửa ngoài phạm vi.
- Branch riêng, check status/diff, fetch nếu được giao; merge thử trên branch tích hợp riêng của nhóm, không reset/stash/force-push/ghi đè. Giữ Config/database.local.php và secret ngoài Git; không chạy DROP hoặc thao tác tiền thật trên DB đang dùng.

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

Chỉ ghi phần liên quan; nếu chỉ sửa FE thì ghi rõ BE không sửa, mock hay API thật. Theo dõi nhật ký trong nhánh/task rồi đưa bằng chứng vào PR. Không báo hoàn thành chỉ vì có file/commit; không cần prefix giả hoặc quy trình duyệt dài.

## Checklist trước merge và sau merge

1. Đối chiếu branch/commit chung, Skill, schema/seed/sample version; lint PHP và JS nếu có công cụ. Kiểm git diff --check, .gitignore, không stage credential.
2. Chạy API độc lập với cookie/CSRF đúng; validate input, role/scope sai, ID không tồn tại, xung đột. Test DB riêng, fixture rõ. Ghi NOT_TESTED/BLOCKED nếu không có môi trường.
3. Nối UI: hiển thị đúng response thật, không còn mock cho chức năng đã nối, loading/empty/error/success, desktop/mobile, không console error. Đổi SKU/branch/phòng liên tục để thử response cũ.
4. Kiểm ghi: tranh chấp tồn hai khách, đặt trùng phòng, rollback khi một bước lỗi, retry không ghi đúp; POS/return/bill/tiền đối chiếu số liệu/sổ kho. Test callback/refund chỉ sandbox/mô phỏng nếu chưa được phép giao dịch thật.
5. Kiểm sáu role, menu đúng nhưng server vẫn từ chối truy cập URL/API/ID trái quyền; không leak dữ liệu. Sau merge chạy lại ca liên quan đến file chung. Ghi commit tích hợp và blocker chứ không báo PASS theo suy đoán.

## Mốc nhóm (tháng 12/2026)

| Ngày kiểm tiến độ/merge thử | Deadline | Trọng tâm theo nghiệm thu BE |
|---|---|---|
| 12/12 | 13/12 | Auth, nền, lookup, catalog/chi nhánh/tồn, dịch vụ/phòng đọc |
| 14/12 | 15/12 | Checkout, booking, voucher/cọc và dependency |
| 16/12 | 17/12 | Vận hành, POS, trả, xuất, hóa đơn/thanh toán/quyên góp |
| 18/12 | 19/12 | Kiểm thử toàn bộ vai trò, rollback/replay, báo cáo, bàn giao |

Đây là mốc kế hoạch từ hàng 76–89 của sheet Kế hoạch. Ghi kết quả riêng khi thực sự chạy tích hợp.
