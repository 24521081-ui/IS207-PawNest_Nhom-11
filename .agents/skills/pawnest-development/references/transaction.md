# Transaction ownership

Quy tắc điều phối Service liên phân hệ còn PROPOSED theo BE-TRANSACTION. Đối chiếu `app/Models/TaiKhoan.php`, `database/04_Procedures.sql` và transaction của Controller hiện hành trước khi tích hợp.

Hiện taoTaiKhoanKhachHang() tự beginTransaction/commit/rollBack trên database(). Không gọi nó bên trong transaction mới trước khi owner Lương refactor được thống nhất; PDO không hỗ trợ nested transaction mặc định.

13 Procedure đã đọc có SELECT ... FOR UPDATE và SIGNAL SQLSTATE 45000; không có lệnh START TRANSACTION/COMMIT/ROLLBACK hay EXIT HANDLER trong phần thân. Header yêu cầu BE mở READ COMMITTED trước CALL và rollback nếu lỗi. Cursor CONTINUE HANDLER NOT FOUND có trong một số procedure; không phải transaction rollback handler. CALL rồi closeCursor()/drain result sets trước truy vấn tiếp theo. Rà lại khi hash SQL đổi.

```php
// PROPOSED cho Service điều phối; không phải mã đã triển khai.
$pdo = database();
if ($pdo->inTransaction()) {
    throw new LogicException('Caller đã sở hữu transaction; không mở lồng.');
}
$pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
$pdo->beginTransaction();
try {
    // Các Model và Service con nhận đúng $pdo; không begin/commit riêng.
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) $pdo->rollBack();
    throw $e;
}
```

| Luồng | Chủ transaction dự kiến | Service con |
| --- | --- | --- |
| Checkout/POS/hủy đơn/trả hàng | Lương, DonHangService/TraHangService | KhoService, VoucherService, HoaDonService, ThanhToanService không commit |
| Đặt lịch/nhận-trả phòng/hoàn thành | Minh, DatLichService | Phong, phụ thu, voucher, tài chính cùng PDO |
| Nhập kho/kiểm kê/hao hụt độc lập | Minh, Service điều phối chứng từ | KhoService nhận transaction ngoài |
| Callback/ghi nhận thanh toán | Minh, endpoint Service điều phối | Lock giao dịch/nguồn, không giữ lock chờ cổng thanh toán |
| Quyên góp và xác nhận tài chính | Lương điều phối nghiệp vụ; Minh cung cấp thanh toán | Cần chốt atomic boundary trước gọi sp_xac_nhan_quyen_gop |

KhoService giữ/xuất/giải phóng chỉ một lần theo chứng từ. Khóa chứng từ và Ton_Kho theo thứ tự xác định (đề xuất mã kho/SKU tăng), kiểm tra tồn sau khóa; kiểm tra phòng bằng khóa Phong + khoảng thời gian, không chỉ SELECT availability. Deadlock/lock timeout: rollback toàn giao dịch; chỉ retry toàn nghiệp vụ sau tra idempotency và giới hạn đã chốt, không retry một CALL giữa transaction.

Don_Hang.Request_Key và Thanh_Toan.Request_Key UNIQUE; Bien_Dong_TK có UNIQUE loại/chứng từ/kho/SKU. Các khóa này không tự chứng minh mọi endpoint idempotent. Chính sách replay cùng key/cùng payload, key khác payload, thời hạn key và HTTP trả lại đang PENDING BE-TRANSACTION/BE-PAYMENT. Không thêm cột để né khi chưa được Minh duyệt.

Không giữ transaction mở khi chờ khách/cổng thanh toán. Tách ghi nhận yêu cầu và xác nhận callback; so khớp mã/số tiền/trạng thái và chữ ký cổng theo contract chưa có. Rollback SQL không hoàn tiền thực tế.

Mâu thuẫn cần giữ: README SQL nói BE tự tính giá vốn RETURN_IN trước CALL, nhưng sp_bien_dong_ton hiện đã UPDATE giá vốn bình quân cho RETURN_IN. Làm cả hai sẽ tính hai lần; BE-STOCK-RETURN chặn triển khai hoàn trả cho tới khi Minh xác nhận hash/logic.


Chữ ký và DTO chỉ duy trì ở [service-contract](service-contract.md). Reset hiện là một conditional UPDATE, không mở transaction bao quanh mail. Chủ transaction cụ thể ở bảng trên vẫn đề xuất, cần chốt từng use case trước wiring.
