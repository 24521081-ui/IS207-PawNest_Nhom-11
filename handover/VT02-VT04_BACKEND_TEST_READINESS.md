# Kiểm thử tích hợp VT02–VT04

Ngày 13/12/2026, C:/xampp/php/php.exe, Edge headless, PAWNEST_ENV=development, localhost:8012. Hợp đồng và phần thiếu ở [bảng tích hợp](FE_BE_INTEGRATION.md).

| Kiểm thử | Kết quả | Phạm vi |
|---|---|---|
| PHP lint, Node --check | PASS | 114 view, 31 JS/CJS trong public/js và handover |
| reception-browser.cjs | 13/13 PASS | Fixture CLI VT02, quyền, CN, lịch, đơn, POS, giao diện và lỗi lưu |
| vt02-vt04-interaction-check.cjs | 5/5 PASS | Ảnh, nhật ký, phòng, Grooming, nhập nhiều SKU và kiểm kê |
| admin-ui-browser.cjs | 55/55 PASS | Auth thật VT02, 8 trang VT02 và 38 trang preview VT03–06 tại 1440/768/390. Không lỗi trang, console bất thường hay lỗi tương phản do suite phát hiện. 403 khi VT02 vào VT03 và 401 sau logout đúng dự kiến |
| vt02-vt04-flows.cjs | 6/6 PASS | HTML VT02 từ fixture CLI, preview VT03–04 từ server development. Không có giao dịch thật |

## Năm luồng và giới hạn

1. Từ DL01 có sẵn, duyệt, nhận, bắt đầu, vật tư, hoàn tất từng chi tiết, chặn trả khi còn nợ, thu, thử gửi lặp, kiểm CSS in và bàn giao. Chưa tạo từ tài khoản khách.
2. DL02 có cọc và phụ thu đồng ý, thu thêm 180.000 đồng, trả thú, S-02 chờ dọn, bắt đầu, hoàn tất và khóa thao tác. Đã thử thêm chặn nhân viên phản hồi thay khách trên DL08.
3. DH02 qua duyệt, chuẩn bị, đóng gói và bàn giao. Dừng ở đang giao, cần BE xuất hàng và khách xác nhận nhận.
4. Gửi hao hụt tới Pending, kiểm số âm trên sổ dự kiến, giới hạn giữ chỗ. Chưa qua quản lý hoặc cập nhật tồn thật.
5. Từ TH-010 đã duyệt mẫu, chặn nhận vượt, nhận thực tế một lần và theo dõi hoàn chờ xử lý. Chưa tạo yêu cầu bằng khách hoặc duyệt bằng quản lý.

## Việc cần Backend

Lương cấp tài khoản VT03–04 và hợp đồng phiên, hồ sơ, đơn và trả hàng. Minh cấp lịch, kho, thanh toán, hóa đơn và quy tắc giá vốn. Kiểm thử lại với hai phiên cạnh tranh, phát lại request, timeout sau khi ghi, rollback và đối chiếu sổ. Chưa chạy E2E thật, kiểm máy in vật lý hoặc bộ hồi quy riêng của khách vì không chỉnh thành phần khách dùng.
