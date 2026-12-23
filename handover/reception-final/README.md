# Hiệu chỉnh phân hệ Lễ tân VT02

## Phạm vi và nguyên nhân

Nhánh `quydinh_desktopapp`, HEAD `a9ca441`. Khi bắt đầu, working tree đã có bản refactor Lịch hẹn và bản sửa `ChiTiet.js` trong layout. Đợt này giữ các thay đổi đó. Định review Lịch hẹn, Mỹ và Định review shell/Tổng quan, Minh review booking, phòng và seed, Lương review Auth và phạm vi truy cập. Các nhóm hàng tham chiếu gồm 2–3, 25–28, 32–36, 43–47, 52–55, 56–61 và 62–73. Workbook Excel chưa có trong checkout. [Phân công và editor](../../.agents/skills/pawnest-integration/references/team-ownership.md)

| Vấn đề | Nguyên nhân và cách xử lý |
|---|---|
| Hoạt động mở workspace cũ | Tổng quan tạo link trực tiếp cho sự kiện booking. Giờ sự kiện có mã booking mở cùng Detail Panel của Lịch hẹn trên Tổng quan. Panel đọc lại `chi-tiet` khi mở. Link đơn hàng vẫn dùng đích nghiệp vụ hiện có. |
| Tìm kiếm lệch toolbar | Input luôn chiếm chỗ và tìm theo chuỗi thô. Nút và popover dùng lại icon hiện có, lọc dữ liệu đã lấy từ API theo phiên VT02, bỏ dấu tiếng Việt khi so khớp và chuẩn hóa số điện thoại. Kết quả mở cùng panel. |
| Calendar kéo qua giờ đóng cửa | Lưới dùng giờ nhỏ nhất/lớn nhất từ bản ghi, kể cả lịch ngoài giờ có sẵn. Calendar Tuần và biểu đồ Tổng quan dùng khoảng giờ từ backend. Bàn giao đúng giờ đóng cửa đi vào ô cuối và giữ nguyên dấu thời gian trong panel. Bảng Ngày và chi tiết vẫn cho xem các giao dịch cũ ngoài giờ. |
| Thanh cuộn thừa | Dữ liệu ngoài giờ làm tăng số hàng. Đường kẻ cuối lưới còn cao thêm 1px bên ngoài kích thước panel. Lưới dùng khung giờ cố định theo cấu hình, đặt đường cuối bên trong và áp dụng đúng line-height của Event Card. Panel chỉ cuộn phần nội dung khi cần. |
| Dữ liệu trình diễn thưa và có tên placeholder | Seed trước đây có ít kịch bản và một số danh tính mẫu mang tên giữ chỗ. Chế độ `--demo-week` dùng vòng đời đặt phòng hiện hành, phủ ba tuần, bỏ qua xung đột tài nguyên bằng savepoint và đổi tên đúng bốn danh tính mẫu có định danh xác minh. |
| `ChiTiet is not defined` | Layout đã nạp dependency trong nhánh thường, còn nhánh refined có thể nạp consumer riêng. Điều kiện dùng chung đặt một lần sau `Chung.js` và trước các consumer. Nhánh layout riêng ở đầu tệp có CSS và dependency riêng. |

Giờ `08:00–20:00` lấy từ `chinhSachGrooming()`, nguồn backend được dùng để báo giá, lập khung giờ Grooming và giới hạn cửa sổ Grooming trong lịch Kết hợp. Schema hiện tại chưa có cấu hình giờ theo từng chi nhánh. Trang danh sách chi nhánh của website khách vẫn có dòng hiển thị tĩnh `09:00–20:00`. Giữ phạm vi hiệu chỉnh ở VT02 và dùng nguồn backend hiện hành cho Calendar. Luồng lưu trú giữ thời gian nhận/trả phòng theo lượt đặt, kể cả lưu trú qua đêm. Chưa có quy tắc chung trong backend buộc mọi điểm nhận/trả phòng phải nằm trong giờ giao dịch. Các luồng ghi đổi lịch và hủy tại quầy vẫn chờ quyết định nghiệp vụ theo bàn giao trước.

## Tệp sửa trong đợt này

| Tệp | Nội dung |
|---|---|
| `app/Views/layouts/KhungVanHanh.php` | Nạp Calendar/adapter theo màn VT02, truyền giờ từ backend, dùng chung thứ tự nạp `ChiTiet.js`. |
| `app/Models/VongDoiDichVu.php` | Chi tiết VT02 trả thêm tên và điện thoại khách sau khi đã kiểm tra phạm vi booking. |
| `app/Controllers/GiuChoDatLichController.php` | API khung giờ Grooming lấy giờ mở và đóng từ chính sách hiện hành. |
| `public/js/ReintegrationReceptionCalendar.js` | Một panel dùng ở hai màn, tải chi tiết trong ngữ cảnh hiện tại, popover tìm kiếm và lưới theo giờ hoạt động. |
| `public/js/ReintegrationReceptionLive.js` | Dùng chung truy vấn chi tiết, xác minh lại mã/chi nhánh nhận được, thích ứng DTO cho panel. |
| `public/js/ReceptionOverview.js` | Ánh xạ sự kiện booking vào panel, khôi phục vị trí danh sách, đồng bộ khung giờ biểu đồ. |
| `public/tainguyen/ReintegrationReceptionCalendar.css` | Căn chỉnh Tìm kiếm, dùng lại hình học panel và sửa clipping của Event Card. |
| `public/tainguyen/ReceptionOverview.css` | Nút hoạt động booking dùng cùng bố cục và typography với dòng hiện có. |
| `database/samples/BOOKING_FINAL_SAMPLE_DATA.sql` | Tên giả lập có dấu cho lần nạp mới của bốn tài khoản mẫu. |
| `database/samples/RECEPTION_DEMO_WEEK.php` | Lập kịch bản theo tuần và đổi tên có điều kiện trên đúng dữ liệu mẫu. |
| `database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php` | Chế độ seed theo tuần, bỏ qua xung đột tài nguyên và ghi nhật ký tại đúng trạng thái lưu trú. |
| `handover/reception-final/` | Báo cáo, JSON kiểm thử và ảnh giao diện. |

## Seed và thống kê

Kiểm trên MySQL cô lập cổng 3397, CN02, với ngày tham chiếu **23/12/2026**. Tổng số booking CN02 tăng từ **28 lên 75**. Tuần trọng tâm tăng từ **19 lên 56**, trong đó có 37 lịch mới. Bộ seed thêm 47 lịch lưu trú, 9 lịch nhiều thú cưng, 47 khoản đặt cọc, 16 khoản thanh toán và 40 nhật ký chăm sóc. Hai lượt bàn giao dự kiến đúng 20:00. Có 0 lượt mới vượt biên giờ. Bốn khách mẫu và bốn bản ghi tài khoản tương ứng được chuẩn hóa tên. Lượt chạy lại sau cùng tạo 0 booking và đổi 0 tên.

| Ngày | Trước | Sau | Lịch mới |
|---|---:|---:|---:|
| 20/12 | 1 | 6 | 5 |
| 21/12 | 1 | 5 | 4 |
| 22/12 | 5 | 8 | 3 |
| 23/12 | 6 | 11 | 5 |
| 24/12 | 6 | 11 | 5 |
| 25/12 | 0 | 6 | 6 |
| 26/12 | 0 | 9 | 9 |

Toàn CN02 sau seed có 11 lịch Grooming, 6 lịch Kết hợp và 58 lịch Lưu trú. Theo trạng thái có 1 Chờ Duyệt, 43 Đã Xác Nhận, 8 Đang Thực Hiện, 21 Hoàn Thành và 2 Đã Hủy. Số liệu theo ngày của cả ba tuần, chi nhánh, loại và trạng thái có trong [kết quả thống kê MySQL](database-checks.json).

49 đề xuất lịch bị bỏ qua do trùng thú, trùng phòng, thiếu phòng hoặc thú còn lượt chưa trả. Vì vậy tuần trọng tâm đạt 56 lịch thay vì mốc tham chiếu 60–90. Grooming và Kết hợp đến từ các booking thật có sẵn trong bản thử. Lượt seed tăng mật độ này chỉ bổ sung Lưu trú. Dữ liệu ca làm và chuyên môn vẫn chưa đủ để tạo thêm các kịch bản Grooming được xác minh theo ca.

Chạy trên bản sao MySQL dev/test có schema cùng dữ liệu V3 và Booking Final. Đặt biến kết nối để trỏ đúng bản sao và tạo snapshot của bản sao trước khi nạp.

```powershell
$env:APP_ENV = 'development'
$env:PAWNEST_DEMO_PAYMENT = '1'
$env:PAWNEST_DB_PORT = '3397'
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --demo-week
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --demo-week --apply
```

CLI mặc định dùng ngày nghiệp vụ hiện tại. Có thể thêm `--date=YYYY-MM-DD` cho ngày đã qua. Dòng lệnh thiếu `--apply` dùng để xem trước các kịch bản. Để quay về trạng thái trước seed, phục hồi snapshot vào một bản MySQL demo cô lập. Cách này khôi phục cùng lúc booking có tiền cọc, hóa đơn và tên mẫu. Seed dùng namespace `DLrw` và kiểm tra xung đột bằng logic hệ thống.

## Kiểm thử và bằng chứng

| Nhóm | Kết quả | Trạng thái |
|---|---|---|
| PA1 | Click hoạt động gửi GET đúng mã, giữ URL và kích thước Tổng quan. Đóng panel trả focus và scroll về danh sách. | PASS |
| Tìm kiếm | Tìm theo tên có dấu, tên không dấu, điện thoại, tên thú và mã lịch. Chọn kết quả mở Detail Panel tại chỗ. Xóa từ khóa giữ bộ lọc dịch vụ. | PASS |
| Calendar | Năm viewport từ 1280×720 đến 1920×1080 hiển thị 08:00–20:00. Đo 0px tràn Calendar ngang/dọc. Các Event Card vừa chiều cao. | PASS |
| Biên cuối ngày | Lịch thật bàn giao 20:00 xuất hiện trong khung cuối, panel giữ giờ 20:00. Kiểm model Grooming 60 phút từ 19:00 đến 20:00 khả thi, bắt đầu 19:30 bị từ chối. | PASS |
| Dependency | Route chi tiết cũ nạp `ChiTiet.js` đúng một lần và sớm hơn `VongDoiDichVu.js`. Edge ghi 0 lỗi JavaScript trong tập ca kiểm thử. | PASS |
| Tích hợp VT02 | Kiểm mở Tổng quan, Lịch hẹn/Ngày, Phân công, Phòng, Thanh toán, Đơn hàng và Khách hàng. Phiên CN02 bị từ chối khi đọc phòng CN01. | PASS |
| Panel đến trễ | Fixture preview giữ bộ chọn ngày, giờ, trạng thái khóa xác nhận và hành vi Quay lại Group Panel. Ca này xác minh giao diện preview. | PASS |
| Seed | Chạy transaction thật, xác minh lịch mới trong giờ, trạng thái liên kết, cọc, thanh toán, nhật ký và chạy lại. | PASS |
| V4 và các role khác | Chưa có ảnh V4 gốc trong tệp đính kèm để so từng chi tiết. Chưa chạy hồi quy nghiệp vụ đầy đủ bằng tài khoản VT03–VT06. | NOT TESTED |

[Tổng quan](overview.png) · [Detail Panel trên Tổng quan](detail-overview.png) · [Calendar Tuần](calendar-week.png) · [Calendar Ngày](calendar-day.png) · [Tìm kiếm](calendar-search.png) · [Kết quả trình duyệt](browser-checks.json)
