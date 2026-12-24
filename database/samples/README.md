> **Fixture lịch sử trước PA3-B**. Chỉ dùng khi tái kiểm thử đúng phiên bản cũ trên schema riêng. Không nạp vào S2. Xem [cài đặt hiện hành](../README.txt).

# Dữ liệu mẫu vòng đời dịch vụ

## Dữ liệu quầy thanh toán VT02

`RECEPTION_CHECKOUT_SAMPLE.php` bổ sung cho CN02 trên bản MySQL demo cô lập đã có V3, Booking Final và migration `20261223_BO_DEM_DINH_DANH.sql`. Bộ mẫu có lịch Grooming và lưu trú một hoặc nhiều thú, lịch kết hợp, lịch có phụ phí đã xác nhận, lịch tương lai, hai đơn online, SKU hết tồn khả dụng, khách chưa có hồ sơ thú và voucher `VT02DEMO10`. Kịch bản tương lai dùng Grooming khi chi nhánh đủ công suất. Đơn thứ hai giữ lượng khả dụng của một SKU qua procedure nghiệp vụ. Các khoản đặt cọc và hóa đơn dùng đúng chi tiết dịch vụ và giá snapshot. Dùng workspace VT02 để hoàn tất POS hoặc thu dịch vụ khi nghiệm thu.

```powershell
$env:APP_ENV = 'development'
$env:PAWNEST_DB_PORT = '3413'
php database/samples/RECEPTION_CHECKOUT_SAMPLE.php --port=3413
php database/samples/RECEPTION_CHECKOUT_SAMPLE.php --port=3413 --apply
```

Thiết lập thông tin kết nối bản demo qua biến môi trường trước khi chạy. CLI kiểm cổng đích và chế độ development. Lượt thiếu `--apply` chỉ xem trước. Lần chạy lại giữ các mã mẫu đã tồn tại, kể cả lịch đã thu tại quầy. Dùng snapshot bản demo trước khi nạp để chạy lại các tình huống từ đầu. [Hồ sơ kiểm thử VT02](../../handover/vt02-final/README.md)

Bộ này chỉ dành cho môi trường phát triển trên máy cá nhân. Không chạy trên dữ liệu thật. Tạo bản sao lưu trước và thử trên MySQL cô lập trước khi nạp local. Tệp `08_Sample_Data_v3.sql` dành cho cài đặt lần đầu. `BOOKING_FINAL_SAMPLE_DATA.sql` có dữ liệu nền và tình huống kiểm thử tài nguyên riêng. Không nạp lại hai bộ đó trên DB đang dùng.

## Điều kiện

- PHP CLI 8.2, PDO MySQL, cấu hình kết nối PawNest và MySQL 8.4 trên loopback với schema `paw_nest`. Đặt `PAWNEST_DB_PORT` để chọn cổng của bản sao. Tham số `--port` chỉ kiểm tra đúng máy đích đã cấu hình.
- Dữ liệu v3 và Booking Final đã được chuẩn bị, gồm khách A–D, thú, bảng giá, phòng đến sức chứa tương ứng, nhân sự hoạt động tại CN01–04 và `booking-final-care-cn02-2@example.invalid`. Cần đủ công suất Grooming sau khi dành nhân sự lưu trú. Chỉ chạy 08 trên schema trống sẽ chưa đủ.
- Cần `PC_Luu_Tru`, `CT_Goi_Gia_Dat_Phong`, trigger, procedure và các trường thanh toán đang dùng trong ứng dụng. Tài khoản MySQL cần quyền thao tác dữ liệu, gọi procedure và đặt thời gian cho phiên CLI. Importer không tạo bảng hoặc chỉnh quyền.
- Hai hóa đơn lịch sử sử dụng GROOM30 và STAY50 trong thời gian hiệu lực. Nếu mã đã kết thúc, ngày mẫu được giới hạn trong chiến dịch cũ. Nếu mã chưa phát hành, đã tắt hoặc hết lượt, dừng để kiểm tra dữ liệu nền. Không sửa hạn hoặc hạn mức voucher.

## Chạy từ thư mục gốc bằng PowerShell

```powershell
$env:APP_ENV = 'development'
$env:PAWNEST_DEMO_PAYMENT = '1'
$env:PAWNEST_DB_PORT = '3306'
$seed = 'database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php'
php $seed --port=3306
php $seed --port=3306 --apply
php $seed --port=3306 --apply
```

Lệnh đầu đọc trạng thái. Lần ghi đầu tạo 24 lịch nếu chưa có. Lần sau trả `created = 0`. Mỗi mã trong `states` có bước mẫu ban đầu, trạng thái header thực tế, trạng thái cọc và số giây đến hạn. Số giây chỉ có ý nghĩa khi còn `DANG_GIU`. Dùng giá trị trạng thái thực tế sau khi thao tác. Không có khóa dùng chung trong các tệp mẫu. Khi chưa cấu hình khóa thanh toán thử, CLI tự tạo khóa ngẫu nhiên chỉ trong tiến trình để ký tham chiếu thử.

- `SERVICE_LIFECYCLE_SAMPLE_DATA.sql` là SELECT mô tả đầu vào. Thực thi riêng trong Workbench sẽ không ghi gì. PHP dùng lại báo giá Grooming, tối ưu gói phòng, kiểm tra chủ và điều kiện ở chung, hàm cọc, giải phóng giữ chỗ, `sp_kiem_tra_voucher`, `sp_lap_hoa_don_dat_lich` và bộ thanh toán thử. Các bước chuyển trạng thái lịch sử dùng DML trong cùng transaction với thời gian phiên tương ứng. Phòng của lịch đã bàn giao được coi là đã vệ sinh xong. Không cập nhật bảng phòng, tài khoản, nhân sự hay giá nền.
- `giaoDichBooking` khóa ghi cùng ứng dụng. Trùng mã khác nhãn, thiếu dữ liệu, sai công suất, trùng phòng, thú hoặc người làm việc đều làm hủy transaction. Chỉ các lịch vừa tạo được cập nhật. Mã có sẵn trùng nhãn, khách và chi nhánh được giữ nguyên, kể cả sau khi nhân viên thao tác. Khi gặp lỗi, đọc mã kịch bản, kiểm tra lịch thật và dữ liệu nền rồi chạy lại sau khi xử lý nguyên nhân.
- Chạy 5 SELECT trong `SERVICE_LIFECYCLE_CHECKS.sql` trên đúng DB. Lần đầu kỳ vọng đối chiếu 0 dòng lỗi, 24 lịch, 12 hóa đơn và 4 chi nhánh có phòng đang lưu trú. Chọn một kỳ ngày, tuần hoặc tháng khi cộng doanh thu để tránh cộng ba lần. Hóa đơn khác tổng đã thu vì có lịch đã đặt cọc chưa lập hóa đơn và hóa đơn chưa thu hết.
- Khi cần lượt giữ mới, chạy `php $seed --port=3306 --apply --hold=0001` sau khi lượt trước hết hạn. Khi cần lịch sắp nhận ở ngày khác, dùng `--near=0001` sau khi khoảng phòng cũ kết thúc và đã trả phòng nếu từng check-in. Lặp cùng số giữ nguyên lịch. Chọn số mới 0002–9999 để chủ động tạo lượt khác nếu không còn vướng tài nguyên. Mỗi lượt dùng mã lịch số do bộ đếm cấp. Nhãn nhận diện kịch bản bổ sung nằm ngoài tập 24 lịch mẫu gốc trong báo cáo.
- Để diễn lại toàn bộ, phục hồi bản sao **trước nạp** vào MySQL cô lập mới và chạy CLI tại cổng đó. Giữ nguyên DB đang dùng. Để xem từng vai trò, mở `Learn/SERVICE DEMO SCENARIOS.md` trong workspace của Minh.
