PawNest PA3-B và S2 · 24/12/2026
(Ghi chú nhánh storefront/V3 cũ: nếu dùng fixture mẫu cũ 08_Sample_Data_v3.sql
cho môi trường thử riêng thì nạp 00..06, 08_Sample_Data_v3.sql, 09 cùng 6 file
trong database/migrations/ với 20261223_BO_DEM_DINH_DANH.sql chạy sau cùng;
53 ảnh sản phẩm mẫu lưu tại public/tainguyen/images/products/. Với PA3-B/S2
chính thức, chỉ dùng quy trình cài sạch 01..09 bên dưới.)

1. Môi trường
MySQL Community 8.4 (đã chạy trên 8.4.11), InnoDB, utf8mb4_0900_ai_ci, múi giờ
Asia/Ho_Chi_Minh, PHP 8.2+ có pdo_mysql, mbstring và session. Chạy từ thư mục
gốc của repository. Cài mysql client trong PATH hoặc khai báo PAWNEST_MYSQL.
Tài khoản cài đặt cần quyền tạo schema riêng, bảng, index, FK, view, routine,
trigger, event và quyền đọc ghi. Dùng tài khoản có quyền phù hợp cấu hình
binary log. Không cần đổi cấu hình toàn máy. Kiểm tra event_scheduler đang ON.
Các object dùng người tạo tại máy đích. Giữ tài khoản đó sau khi cài.
Ứng dụng cần quyền đọc ghi và EXECUTE trên đúng schema.
Cấu hình Config/database.local.php theo database.example.php (không đưa vào Git)
hoặc PAWNEST_DB_HOST, PAWNEST_DB_PORT, PAWNEST_DB_USER, PAWNEST_DB_PASSWORD.
Không truyền mật khẩu trên dòng lệnh. Dùng PHP và mysql cùng máy chủ TCP.

2. Cài sạch trên máy mới
Bộ mẫu lịch sử đến tối 24/12/2026. Chỉ chạy khi MySQL đã qua 18h ngày 24/12.
Không chỉnh đồng hồ. Ví dụ PowerShell nếu MySQL không trong PATH

$env:PAWNEST_MYSQL = 'C:/Program Files/MySQL/MySQL Server 8.4/bin/mysql.exe'
php scripts/cai-dat-s2.php pn_s2

Tên bắt đầu pn_ và chưa tồn tại. Không chạy lại trên schema đã nhập.
CLI tạo schema mới và dừng nếu lỗi. Khi lỗi, giữ schema lỗi để kiểm tra và
dùng tên trống khác cho lần cài kế tiếp. Không ghép 00 hoặc migration cũ.
Nếu dùng Workbench, tạo schema trống rồi chọn đúng schema trước từng file.
Chạy trọn file UTF-8, giữ DELIMITER và dừng ngay khi lỗi. Thứ tự chính thức

01_Tables.sql
02_Functions.sql
03_Triggers.sql
04_Procedures.sql
05_Views.sql
06_Events.sql
07_Master_Data.sql
08_Final_Sample_Data.sql
09_Verify_Data.sql

09_Test_Cases.sql là kiểm tra bổ sung. samples/ là các fixture phiên bản cũ.
Không dùng đồng thời với S2. 08 là bản dữ liệu duy nhất của quy trình cài.
Các báo cáo review và spec ghi nhận mốc cũ. Số liệu hiện hành xem
FINAL_SAMPLE_DATA_OVERVIEW.md, PRODUCT_CATALOG_FINAL.md và FINAL_IMPLEMENTATION_REPORT.md.

3. Chuẩn bị và chạy ứng dụng
Trên máy Minh, pn_s2 đã cài và đã chạy hai lệnh chuẩn bị tối 24/12.
Trên máy mới, sau khi cài chạy từng lệnh theo chi nhánh cần dùng

php scripts/chuan-bi-s2.php pn_s2 CN01
php scripts/chuan-bi-s2.php pn_s2 CN02

Lúc 10h40 sáng 25/12/2026, trước khi thao tác trên CN02, chạy hai lệnh sau.
Lệnh đầu chuẩn bị các mốc đã đến. Lệnh sau chỉ đọc và trả mã lỗi nếu lệch.

php scripts/chuan-bi-s2.php pn_s2 CN02
php scripts/kiem-tra-ca-s2.php pn_s2 CN02

Kiểm tra độc lập CN01 trước khi thử bằng php scripts/kiem-tra-ca-s2.php pn_s2 CN01.
Đây là kiểm tra dữ liệu ban đầu. Sau khi đã thao tác thật, đọc chênh lệch theo
lịch sử. Không nạp lại mẫu để ép kết quả. Nếu lệnh chuẩn bị báo lỗi, dừng và
kiểm tra đúng mã lịch, chi nhánh, giờ máy chủ trước khi tiếp tục.

Script dùng giờ MySQL +07, khóa giao dịch, kiểm tra nhân sự, ca, mã lịch và
phạm vi. Các việc chưa đến mốc giữ kế hoạch. Không chỉnh ngày để ép trạng thái.
Chuẩn bị trước khi nhân viên thao tác. Giữ CN02 riêng. Không dùng script như
job định kỳ hoặc để phục hồi trạng thái sau khi đã demo. Muốn diễn lại dùng
schema sạch khác. G2 chỉ được khởi động từ 10h đến trước 12h ngày 25/12.
L3 đủ 2/4 việc từ 10h10. Hai phòng được trả
lúc 09h30. Sau khi hoàn thành việc 14h, giao DP8242 sang NV0012 cho việc 17h.
Hoàn tất các nhiệm vụ bắt buộc trong ngày. Chưa hỗ trợ xử lý việc bỏ sót qua ngày.
CN01 chuẩn bị sau giờ hoạt động nên G2, G5–G7 và hai việc L3 chuyển ngày 25/12.
Lịch tuần đã có tới 31/12. Để bổ sung ngày thiếu, nhập thứ hai đầu tuần

php scripts/bo-sung-ca-tuan.php pn_s2 CN01 2026-12-28

Mở chung Website và Desktop qua một máy chủ local PowerShell

powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\chay-demo-fullstack.ps1 -Database pn_s2 -Port 8015

RemoteSigned chỉ áp dụng cho tiến trình này. Phiên của từng máy chủ nằm ở
%TEMP%\PawNest-Sessions\<schema>\<port> để PHP Windows đọc được đường dẫn
khi thư mục dự án có dấu. Log và PID vẫn nằm trong var/fullstack-demo.

Mở http://localhost:8015/index.php?trang=dang-nhap
Script in PID, sinh khóa thử trong phiên và đặt cọc mô phỏng 50% cho môi trường
đồ án. Không chuyển tiền thật. Để tự chạy bằng PHP, dùng cùng cấu hình

$env:PAWNEST_DB_NAME = 'pn_s2'
$env:APP_ENV = 'development'
$env:PAWNEST_DEMO_PAYMENT = '1'
$env:PAWNEST_DEMO_PAYMENT_SECRET = [Guid]::NewGuid().ToString('N')
$env:PAWNEST_DEMO_DEPOSIT_PERCENT = '50'
$sessions = Join-Path $env:TEMP 'PawNest-Sessions\pn_s2\8015'
New-Item -ItemType Directory -Force -Path $sessions | Out-Null
php -d "session.save_path=$sessions" -d date.timezone=Asia/Ho_Chi_Minh -S localhost:8015 -t public

Không dùng mặc định paw_nest với source PA3-B. Dùng hồ sơ trình duyệt riêng
cho từng vai trò. Tài khoản trong DEMO_ACCOUNTS.md. Mật khẩu đồ án 12345678.
Các cổng thử 8191–8194 không phải điều kiện chạy bộ cài.

4. Kiểm chứng
Chọn schema bằng USE pn_s2 rồi chạy 09_Verify_Data.sql. Có 35 dòng lỗi kỳ vọng
bằng 0 trên S2, gồm số lượng, nhân sự theo vai trò, dịch vụ và tồn theo CN,
toàn vẹn tham chiếu, ca, thời gian, tiền và sổ kho. Kiểm tra thêm SHOW CREATE
khi thay DDL. Kiểm tra cả F53 với
đơn mới, phiếu có thể dùng mã đơn khi chưa có hóa đơn lưu sẵn. Các chỉ tiêu
quy mô master là mốc S2 ban đầu. Sau thay đổi catalog hoặc nhân sự có chủ đích,
đối chiếu chênh lệch với nhật ký thao tác. Không sửa dữ liệu để ép chỉ tiêu.

5. Nâng cấp, reset và phục hồi
Dừng ghi, sao lưu dự phòng ngoài repository, lưu cấu hình kết nối và trạng thái
event. Ví dụ dùng tài khoản MySQL đã cấu hình, nhập mật khẩu khi được hỏi

mysqldump -u USER -p --single-transaction --routines --events --triggers --hex-blob --no-tablespaces --result-file=C:/backup/pawnest.sql paw_nest

Để phục hồi, dùng MySQL client trên máy thử cô lập với quyền tạo definer phù hợp.
Kiểm tra dump không có USE hoặc CREATE DATABASE trỏ nguồn. Tạo schema mới, ví dụ

CREATE DATABASE pn_restore CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE pn_restore;
SOURCE C:/backup/pawnest.sql

Đối chiếu CHECKSUM TABLE từng bảng, số dòng và SHOW CREATE của bảng, view, routine,
trigger, event. Đối chiếu trạng thái event sau phục hồi. Không bật các event
trên dữ liệu phục hồi dùng để đối chứng nếu chúng có thể làm thay đổi dữ liệu.

Nâng cấp từ 54 bảng chỉ chạy migrations/20261224_PA3B_PREFLIGHT.sql trên
bản phục hồi. Chuyển năm mốc thực từ hai bảng cũ, giữ NULL khi không có chứng
cứ, giữ Ma_NK cũ cho dòng phát sinh và đối soát nhãn trên từng phiếu trước khi
chuyển. Bản local có tám phiếu trộn nhãn nên chưa có đường nâng cấp tại chỗ
an toàn. Không đổi tên hoặc chia chứng từ bất biến. Giữ schema cũ cùng source
tương ứng. Dùng cài sạch song song cho demo. Chỉ chuyển cấu hình khi dữ liệu
đã được nghiệm thu. Quay lui bằng bộ source và cấu hình ban đầu.
Không chạy chuỗi migration 20261223 trên PA3-B. Bước kiểm kê 20261224 đã có
trong 01 và 04. Không nhập thêm fixture hoặc migration tạo bảng tác vụ cũ.

Reset demo bằng cách cài schema mới, ví dụ pn_demo_lan2, rồi chuyển biến môi
trường và khởi động lại PHP. 00_Drop_Objects.sql chỉ để xóa schema dùng một lần
có tiền tố pn_demo_ đã kiểm tra backup. Chọn đúng schema rồi đặt biến phiên
@xac_nhan_xoa bằng chính tên đó mới chạy được. Bước này xóa toàn schema.
Không cần xóa schema để chạy bất cứ bước cài đặt hoặc kiểm thử nào.
