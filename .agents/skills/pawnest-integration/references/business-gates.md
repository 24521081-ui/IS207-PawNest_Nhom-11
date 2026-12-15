# Nghiệp vụ tích hợp và quyết định mở

Quy tắc kho chi nhánh ở mục 1 có xác nhận Minh, phía Lương chấp thuận trong nghiệm thu, và Mỹ xác nhận cách hiển thị tồn theo báo cáo FE. Các kịch bản kế thừa còn phụ thuộc chủ thể, dữ liệu hoặc công thức được ghi là đề xuất. Trạng thái triển khai và kiểm thử tách riêng.

## 1. Mua hàng và kho

- Áp dụng [BE-STOCK-BRANCH](../../pawnest-development/references/business-rules.md#be-stock-branch--chính-sách-kho-chính-thức). Khi đọc SQL, `Kho.Ma_CN UNIQUE` chỉ ràng buộc tối đa một kho; kiểm điều kiện tạo kho cùng chi nhánh trước khi triển khai.
- Theo quyết định 15/12, thêm giỏ chưa giữ tồn và Mua ngay chưa tạo đơn. Giỏ và Mua ngay đã nối API Lương. Tạo đơn COD giữ hàng cùng transaction theo từng chi nhánh. Hủy COD áp dụng khi chưa thực xuất và đủ điều kiện xác minh tiền.
- Khoảng cách Haversine xếp gần đến xa. Thiếu định vị, Mua ngay chọn chi nhánh đủ hàng có tồn cao nhất và phân xử bằng mã CN. Adapter định vị và cấu hình phí của môi trường đích còn BLOCKED.
- CT_Gio_Hang PK Ma_GH/Ma_SKU/Ma_CN, Don_Hang có một Ma_CN. Giỏ có thể biểu diễn nhiều nhánh nhưng checkout tách hay giới hạn chưa chốt; không tự tạo đơn nhiều nhánh. Sau gọi giữ/xuất/hủy phải đúng trạng thái SQL và một writer. Event dọn giỏ không giải phóng giữ chỗ của đơn.
- POS: lễ tân lập bill, ghi thanh toán và xuất kho chi nhánh của giao dịch, không kho tổng. SP online không dùng lại bừa; chờ luồng POS_OUT/snapshot cost/trạng thái/transaction. Trả hàng ghi nhận chứng từ, chỉ nhập lại phần đủ điều kiện vào kho đơn gốc; hoàn tiền riêng. Lương đề nghị SP là writer duy nhất RETURN_IN và tính bình quân, Minh cần xác nhận sửa hướng dẫn README mâu thuẫn.

## 2. Grooming, lưu trú, booking

- Đặt lịch có thể Grooming, phòng hoặc cả hai; FE dùng đúng mã thú cưng/chi nhánh/dịch vụ/phòng, điều kiện và giá do BE cấp. Không dùng slot/phòng giả lập trong giao dịch thật.
- Nhu cầu đặt nhiều thú cùng chủ trong một phòng cần Minh xác nhận giới hạn theo Use Case/SQL. Kiểm chủ, sức chứa, cân nặng, thời gian và chồng lấn khi chốt contract.
- Các mốc giá 30/45 phút và combo 3/7 ngày từ đầu vào cũ là tham chiếu. Đối chiếu Bang_Gia_Luu_Tru và function SQL. Chốt quy tắc giá snapshot, lần tối thiểu, cọc, trễ, hủy và hoàn trước nối.
- Trạng thái lấy BE; “Đã gửi yêu cầu”, “Chờ duyệt”, “Đã xác nhận” không đồng nghĩa. Không báo xác nhận, nhận phòng hay thu cọc khi mới lưu demo. Nhật ký/phụ thu chăm sóc gắn lịch lưu trú thật; quyền và điều kiện từng nút theo contract.

## 3. Tài chính, quyên góp, hóa đơn

- Giá bán, giá vốn, voucher, phí, cọc và hoàn tính/kiểm server; không tin tổng tiền gửi từ FE. Không lộ giá vốn ra catalog. Một nguồn tính mỗi nghiệp vụ. Dùng snapshot hóa đơn từ chi tiết đơn/lịch, không lấy giá catalog mới; không làm hóa đơn trùng.
- Quyên góp theo đơn vị/chiến dịch; QR hiển thị theo dữ liệu được BE cấp khi có. Không coi tạo QR/lưu local là đã nhận tiền. SP xác nhận quyên góp có side effect Thanh_Toan, Quyen_Gop, tổng chiến dịch; không ghi lại lần hai.
- Áp dụng [quy tắc PDO và transaction BE](../../pawnest-development/references/transaction.md). Khi thiết kế API ghi, ghi rõ chủ transaction, idempotency và đối soát. Kiểm callback xác thực và replay; timeout cần kiểm trạng thái, rollback SQL không hoàn tiền đã chuyển.
- Giữ nguồn gốc refund, chứng từ, số còn hoàn; không tự hoàn phí ship, tự chọn gateway hoặc tự đảm bảo callback trễ thành công. Cọc, chính sách voucher và thời gian hết hạn chưa được xác nhận đầy đủ.

## 4. Điểm chặn tích hợp (PENDING)

Dùng bảng dưới để tìm việc cần chốt theo luồng; trạng thái và lịch sử quyết định lưu ở [sổ quyết định](../../pawnest-development/references/pending-decisions.md).

| ID | Owner/consumer | Cần chốt trước khi bật ghi thật |
|---|---|---|
| INT-01 | Minh + Lương + FE | Định vị và phí giao để bật checkout. Đối soát, hết hạn và hoàn tiền đối với đơn online. Transaction riêng từng CN và replay COD đã thử trên fixture. |
| INT-02 | Minh + Lương + Mỹ/Định | Chốt adapter định vị và cấu hình phí giao. Sắp xếp Haversine và fallback tồn/mã CN đã có implementation. |
| INT-03 | Minh + Lương | POS_OUT, chi nhánh actor, snapshot cost, thứ tự thanh toán/hóa đơn, transaction/replay; SP online không cover. |
| INT-04 | Minh + Lương | Trả toàn đơn và quyền duyệt đã có. Còn phân loại/tiếp nhận thực tế, xác nhận writer RETURN_IN và hoàn tiền. |
| INT-05 | Minh + Lương + FE | Voucher phạm vi/kênh/phân bổ/lượt khi hủy, kiểm khóa, DTO lỗi. |
| INT-06 | Minh + Lương + FE | Booking: điều kiện room/pet, slot, cọc/hạn, trạng thái, combo, lịch kết hợp, lịch sử thú cưng. |
| INT-07 | Minh + Lương + FE | Payment DTO, nguồn DH/DL/QG, đối soát/refund, callback trễ, công nợ, in bill/replay, QR, giờ/rounding. |
| INT-08 | Lương + FE | UI gửi `password_confirmation` và `identifier`. Trang reset đã nối. Vận hành SMTP môi trường đích vẫn chờ kiểm thử. |
| INT-09 | Cả nhóm | Quyền action/role/branch chi tiết, redirect nội bộ, Design System duyệt, quyền file chung, upload/pagination/filter. |
| INT-10 | Minh + Lương | Namespace/autoload, DTO/error code và transaction Service, báo cáo KPI/định nghĩa thời gian. |

### Bốn CHANGE_REQUIRED trong nghiệm thu BE 1.0.1 (chưa đồng ý cả hai)

- KhoService::nhanTraHang: giữ signature; SP RETURN_IN là writer và cập nhật giá vốn duy nhất theo đề xuất Lương.
- ThanhToanService::taoYeuCau: giữ signature; DTO sourceType DH/DL/QG, sourceId, loaiGiaoDich, phuongThuc, soTien decimal-string, employeeId do server cấp; key trùng phải so payload, không ghi đúp.
- ThanhToanService::ghiNhan: giữ signature hiện hành, chỉ từ provider đã xác thực/đối soát hợp lệ; kiểm gateway/reference/trạng thái/số tiền, chống ghi đúp.
- VoucherService::kiemTra: giữ sáu input, SP có lock nên W trong transaction cha; đề xuất output Ma_Voucher/Pham_Vi_Ap_Dung/Giam decimal-string, đọc OUT cùng PDO.

Bảng phán định từng method ở [nghiệm thu phía Lương](../../../../docs/integration/luong-review/luong-backend-skill-acceptance.md). Chữ ký proposal giữ tại [Backend Service](../../pawnest-development/references/service-contract.md). Sáu DISCUSS đã ghi: giuDonHang, huyDonVaGiaiPhongTon, datCoc, conLai, hoanTien, xuLyHuy. Bốn proposal bổ sung từ Excel: lịch sử dịch vụ thú, xuatPOS, xacNhanQuyenGop, demTheoChiNhanh; chưa là implementation.

[Quyết định triển khai 15/12](../../../../docs/integration/decisions-15-12-luong.md) áp dụng cho các luồng trong phạm vi Lương.
