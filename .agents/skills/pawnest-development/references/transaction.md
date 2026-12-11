# Quyền sở hữu transaction

`createCustomerAccount()` trong `app/Models/TaiKhoan.php` hiện tự begin, commit và rollback hai INSERT. Gọi nó như nghiệp vụ đăng ký độc lập. Reset dùng một UPDATE có điều kiện đối chiếu hash cũ. Hash mới vô hiệu hóa chữ ký của token cũ.

`database/04_Procedures.sql` yêu cầu Backend mở transaction READ COMMITTED trước CALL, kiểm quyền và khóa chứng từ. 13 procedure hiện hành không tự START TRANSACTION, COMMIT, ROLLBACK hoặc cài EXIT HANDLER. Procedure kho, giữ/xuất/hủy đơn, trả hàng, đặt phòng, voucher, hóa đơn và quyên góp dùng khóa dòng và SIGNAL ở chỗ kiểm tra nghiệp vụ. Gọi nested `sp_bien_dong_ton` vẫn nằm trong transaction của caller. Đọc thân procedure và đóng cursor PDO sau CALL trước khi chạy câu tiếp.

**PROPOSED.** Service điều phối việc ghi chịu begin/commit/rollback trên cùng PDO. Ví dụ DonHangService điều phối checkout và gọi KhoService để giữ hàng. KhoService dùng PDO được truyền cùng transaction và để lỗi đi lên. Kiểm tra trạng thái, tồn, lịch trùng dưới khóa phù hợp. Retry deadlock chỉ áp dụng toàn bộ transaction có thao tác idempotent và kiểm tra request key đã chốt. Tránh gọi cổng thanh toán khi còn giữ khóa. Rollback DB chỉ hoàn tác dữ liệu DB, hoàn tiền thật là giao dịch riêng cần đối soát.

```php
$pdo = database();
$pdo->exec('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
$pdo->beginTransaction();
try {
    // Các Model và CALL dùng cùng $pdo.
    $pdo->commit();
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    throw $e;
}
```
