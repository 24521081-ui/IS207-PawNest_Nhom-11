# Nghiệp vụ tích hợp và quyết định mở

Quy tắc kho chi nhánh ở mục 1 có xác nhận Minh, phía Lương chấp thuận trong nghiệm thu, và Mỹ xác nhận cách hiển thị tồn theo báo cáo FE. Các kịch bản kế thừa còn phụ thuộc chủ thể, dữ liệu hoặc công thức được ghi là đề xuất. Trạng thái triển khai và kiểm thử tách riêng.

## 1. Mua hàng và kho

- Áp dụng [BE-STOCK-BRANCH](../../pawnest-development/references/business-rules.md#be-stock-branch--chính-sách-kho-chính-thức). Khi đọc SQL, `Kho.Ma_CN UNIQUE` chỉ ràng buộc tối đa một kho; kiểm điều kiện tạo kho cùng chi nhánh trước khi triển khai.
- Hàng 21 Excel đề xuất thêm giỏ chưa giữ tồn. Hàng 22 đề xuất nhận SKU/chi nhánh/số lượng và chưa tạo đơn khi bấm Mua ngay. Cơ chế mua ngay, thời điểm/thời hạn giữ và chính sách hủy vẫn PENDING; chốt trước khi nối giao dịch. Danh sách chi nhánh đủ tồn, khoảng cách và ưu tiên gần nhất là PROPOSED.
- Báo cáo trước nêu sắp xếp khoảng cách giảm dần và Mua ngay ưu tiên gần nhất. Thứ tự, nguồn địa chỉ, cách đo đường đi, trường distance và tie-break là PENDING. Dữ liệu mock không xác nhận khoảng cách thật.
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
| INT-01 | Minh + Lương + FE | Checkout nhiều nhánh, chính sách giỏ, thời điểm/hạn giữ tồn, hủy đơn chưa/đã giữ hoặc đã thu tiền, retry và idempotency. |
| INT-02 | Minh + Lương + Mỹ/Định | Tồn theo branch, branch thiếu row hoặc ngừng hoạt động, khoảng cách + địa chỉ, thứ tự và tie-break mua ngay, lỗi 409/DTO. |
| INT-03 | Minh + Lương | POS_OUT, chi nhánh actor, snapshot cost, thứ tự thanh toán/hóa đơn, transaction/replay; SP online không cover. |
| INT-04 | Minh + Lương | Trả hàng: SP là writer RETURN_IN theo đề xuất Lương, thời hạn/số lượng/quyền/chi nhánh tiếp nhận, hoàn tiền. |
| INT-05 | Minh + Lương + FE | Voucher phạm vi/kênh/phân bổ/lượt khi hủy, kiểm khóa, DTO lỗi. |
| INT-06 | Minh + Lương + FE | Booking: điều kiện room/pet, slot, cọc/hạn, trạng thái, combo, lịch kết hợp, lịch sử thú cưng. |
| INT-07 | Minh + Lương + FE | Payment DTO, nguồn DH/DL/QG, đối soát/refund, callback trễ, công nợ, in bill/replay, QR, giờ/rounding. |
| INT-08 | Lương + FE | UI hiện gửi `password_confirmation` và đăng nhập email. Dùng `identifier` khi nối UI SĐT. Trang reset, vận hành SMTP/token ở môi trường đích, refresh session/CSRF và field errors/status vẫn chờ theo luồng. |
| INT-09 | Cả nhóm | Quyền action/role/branch chi tiết, redirect nội bộ, Design System duyệt, quyền file chung, upload/pagination/filter. |
| INT-10 | Minh + Lương | Namespace/autoload, DTO/error code và transaction Service, báo cáo KPI/định nghĩa thời gian. |

### Bốn CHANGE_REQUIRED trong nghiệm thu BE 1.0.1 (chưa đồng ý cả hai)

- KhoService::nhanTraHang: giữ signature; SP RETURN_IN là writer và cập nhật giá vốn duy nhất theo đề xuất Lương.
- ThanhToanService::taoYeuCau: giữ signature; DTO sourceType DH/DL/QG, sourceId, loaiGiaoDich, phuongThuc, soTien decimal-string, employeeId do server cấp; key trùng phải so payload, không ghi đúp.
- ThanhToanService::ghiNhan: giữ signature hiện hành, chỉ từ provider đã xác thực/đối soát hợp lệ; kiểm gateway/reference/trạng thái/số tiền, chống ghi đúp.
- VoucherService::kiemTra: giữ sáu input, SP có lock nên W trong transaction cha; đề xuất output Ma_Voucher/Pham_Vi_Ap_Dung/Giam decimal-string, đọc OUT cùng PDO.

Bảng phán định từng method ở [nghiệm thu phía Lương](../../../../docs/integration/luong-review/luong-backend-skill-acceptance.md). Chữ ký proposal giữ tại [Backend Service](../../pawnest-development/references/service-contract.md). Sáu DISCUSS đã ghi: giuDonHang, huyDonVaGiaiPhongTon, datCoc, conLai, hoanTien, xuLyHuy. Bốn proposal bổ sung từ Excel: lịch sử dịch vụ thú, xuatPOS, xacNhanQuyenGop, demTheoChiNhanh; chưa là implementation.
