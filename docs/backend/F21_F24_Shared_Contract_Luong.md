# Hợp đồng giỏ, định vị và checkout COD

Hoàn thiện phạm vi ngày 14/12 theo Excel hàng 21–24, cập nhật 17/12/2026. Lương điều phối giỏ, mua ngay, báo giá và ghi đơn. Minh cung cấp đọc tồn, procedure voucher và giữ tồn. Mỹ tích hợp giao diện.

| Hàm đang dùng | Trách nhiệm và lỗi |
|---|---|
| xuLyGioHang(string $hanhDong,array $body,?DinhViDiaChi $dinhVi=null):array | Danh tính Session, PDO chung. Ghi giỏ mở transaction, khóa khách và dòng, cập nhật hạn 48 giờ và phiên. |
| DinhViDiaChi::timToaDo(string $diaChi):?array | Trả vi_do, kinh_do số thực hoặc null. [Geoapify](https://apidocs.geoapify.com/docs/geocoding/forward-geocoding/) chạy ngoài transaction, chỉ gửi địa chỉ đã chuẩn hóa, giới hạn tại Việt Nam. Cache trong request, tối đa 3 giây/lượt và 8 giây tổng cộng. PawNest yêu cầu khớp địa danh và `rank.confidence` từ 0,8 đến 1. Nếu các điểm tốt nhất đồng hạng nhưng khác tọa độ thì trả null. |
| baoGiaDatDon(PDO $pdo,array $khach,array $body,?DinhViDiaChi $dinhVi):array | Caller ở ngoài transaction. Kiểm địa chỉ, dòng và tồn. Định vị trước khi mở transaction ngắn để kiểm voucher qua SP rồi rollback. Lưu báo giá trong Session. |
| datDonNhieuChiNhanh(PDO $pdo,array $khach,array $body):array | Caller ở ngoài transaction. Mỗi CN commit/rollback độc lập và trả success/lỗi. Dùng báo giá Session, thực hiện hoàn toàn trong DB cục bộ. |
| datDonMotChiNhanh(PDO $pdo,array $khach,string $maCN,?string $maDC,string $maPTG,array $nhom,string $ghiChu,string $nguon,string $requestKey,string $dauVanTay,?array $baoGia):array | Khóa lại actor, chủ hồ sơ, chứng từ idempotency, địa chỉ, CN/kho, sản phẩm và SKU. Kiểm báo giá, phiên giỏ, giá, tồn trước khi ghi. |
| apDungVoucherDonHang(PDO $pdo,?string $maVoucher,string $maKH,string $tienHang,string $phiGiao):array | CALL sp_kiem_tra_voucher cùng PDO. Trả mã voucher, giảm hàng, giảm giao DECIMAL string. Giữ transaction caller. SIGNAL 45000 map LoiXacThuc 409. |
| goiXuLyTonDonHang(PDO $pdo,string $maDH,bool $huy=false):void | Nhánh tạo gọi sp_giu_cho_don_hang(Ma_DH,NULL), đóng cursor. SP ghi giữ tồn và ORDER_HOLD trong transaction của caller. |
| docPhiGiao(PDO $pdo,array $phuongThuc,?float $km):string | Kiểm giới hạn trước làm tròn. Truyền ceil(km) vào fn_tinh_phi_giao_hang. Nhận tại cửa hàng trả 0 khi cấu hình hợp lệ. |

LoiXacThuc và LoiTonKho mang HTTP code nghiệp vụ. Ghi đơn rollback trước khi map SIGNAL, duplicate hoặc deadlock thành 409. Lỗi khác map 500 và hướng dẫn thử lại cùng key. Báo giá gọi SP voucher trong transaction được rollback. Lượt dùng voucher được xác định qua đơn đã commit. Hai khách mua đơn vị cuối được procedure tuần tự hóa dưới khóa tồn.

Báo giá hết hạn cần lấy lại để ghi đơn mới. Đơn đã commit được nhận diện từ Request_Key trước bước kiểm báo giá. Giữ key cho toàn bộ nội dung khi thử lại, bao gồm CN đã thành công lần trước. Dòng giỏ đã đổi sau báo giá trả 409 và giữ phiên mới.

Minh duy trì chữ ký SP, nullable actor online, khóa tồn và voucher trong transaction caller. Thanh toán online theo contract riêng của owner. [HTTP và DTO](../API.md#báo-giá-và-đặt-cod-ngày-1412)
