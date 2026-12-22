# VT02 · Thanh toán và hóa đơn · 14/12/2026

Branch feature/my-vt02-vt06, nền 7b16000, bao gồm thay đổi cục bộ chưa commit. FE demo IMPLEMENTED. Hợp đồng nghiệp vụ PENDING. E2E với DB BLOCKED.

Theo sheet Kế hoạch, Mỹ phụ trách POS (42), Định phụ trách phụ thu, bàn giao, hóa đơn và thu tiền (52–55). Minh phụ trách tài chính và kho, Lương phối hợp đơn POS. KhungVanHanh chỉ thay đổi hành vi VT02. Route le-tan-tong-quan mở danh sách chờ. Đơn hàng sản phẩm vẫn truy cập được từ Lịch sử giao dịch.

## Kiểm thử FE · PASSED

Playwright với Edge headless, PHP 8.2.12, previewRole VT02, dữ liệu StaffDemo CN01. Bảng vừa khung ở 390, 768 và 1440 px. PHP lint và node --check đạt.

- Ca 1–3. Từ chi tiết DL02 kiểm tra còn thu 180.000 ₫. Thêm SKU021 vào HD-DL02. Dịch vụ 320.000 ₫, phụ thu 20.000 ₫, hàng 110.000 ₫, cọc 160.000 ₫. Thu 100.000 ₫, tải lại còn 190.000 ₫, thu đủ và xem phiếu có hai giao dịch. DL08 trả trước đủ, chốt từ mobile.
- Ca 4–6. Tạo phiếu POS tham chiếu DL02 sau chốt và phiếu khách lẻ. So sánh hóa đơn dịch vụ trước và sau, giữ nguyên. Tìm theo điện thoại trả về hai hóa đơn liên quan. SKU021 giới hạn 4, xóa và thêm lại được, sau bán còn 3.
- Ca 7–9. Đưa 150.000 ₫ khi thu 100.000 ₫ hiển thị thừa 50.000 ₫. Chọn chuyển khoản hiển thị đối chiếu và khóa ghi nhận. Gây lỗi ghi Storage, tải lại vẫn thấy phiếu chờ. Chưa kiểm thử lỗi cổng thanh toán thật.
- Ca 10. Sidebar có sáu mục, bỏ Tổng quan. Giữ previewRole khi chuyển sang POS.

## Dependency

- Dat_Lich và chi tiết dịch vụ cung cấp dự toán. FE chỉ đưa lịch đủ điều kiện quyết toán vào danh sách cùng các phiếu đã lưu. Mã HD- theo lịch là mã demo. Hoa_Don có Ma_DL hoặc Ma_DH duy nhất, không thể cùng có cả hai. CTHD hỗ trợ dòng Sản Phẩm nhưng cần BE chốt cách gắn SKU và xuất kho. Tham chiếu lịch trên phiếu POS bổ sung chỉ lưu cục bộ.
- Thanh_Toan hỗ trợ nhiều dòng theo lịch hoặc đơn. Cần API đối chiếu tiền cọc, giao dịch thành công, hoàn tiền, chống ghi trùng và phát hành. Chuyển khoản chờ xác nhận thực tế. Phiếu in chỉ là bản mô phỏng.
- Giá và tồn cần API Phien_Ban_SP.Gia_Ban và Ton_Kho.SL_Kha_Dung theo kho chi nhánh. Demo trừ số lượng các phiếu đã ghi nhận kể từ lần thu đầu tiên. DEMO10 chỉ áp dụng tiền hàng. Cần BE xác nhận chính sách voucher, khóa tồn và giao dịch đồng thời.

## Hóa đơn 80 mm · 19/12/2026

- Nhánh `fe/my`, nền `acc3085`. Thay đổi FE VT02 trong `LeTan.js`, `ThuNgan.js` và `ThuNgan.css`. Theo phân công nêu trên, Mỹ review POS (42), Định review thanh toán dịch vụ (52–55).
- Thanh toán dịch vụ và POS dùng cùng mẫu hóa đơn. Sau khi lưu đủ tiền trong preview VT02, hóa đơn tự mở và có thể mở lại từ lịch sử. Bản in giữ nhãn mô phỏng và ẩn nút thao tác.
- Kiểm thử FE trên Edge headless và PHP 8.2.12. PASS cho thanh toán từng phần rồi tất toán dịch vụ, POS bán lẻ, POS gộp dịch vụ và sản phẩm, thử lại sau lỗi lưu, mở lại từ lịch sử, hiển thị 390 và 1440 px, và PDF khổ 80 mm.
- Thanh toán thật BLOCKED vì chưa có API VT02 xác nhận giao dịch và phát hành hóa đơn. Máy in nhiệt vật lý chưa được kiểm thử.
