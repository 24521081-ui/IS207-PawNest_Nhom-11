# Bàn giao Lịch hẹn lễ tân VT02

## Audit và phạm vi

- Nhánh `quydinh_desktopapp` tại `a9ca441`. Working tree sạch trước khi bắt đầu. Các thay đổi của đợt này nằm trong working tree.
- Theo bảng phân công, Định review màn Lịch hẹn. Minh review hàng 25–28, 32–36, 43–47 và 52–55 về booking, tiếp nhận, phòng, cọc và bàn giao. Lương review Auth và phạm vi. Hàng 62–73, 90–92 dùng để bàn giao tích hợp. Workbook Excel chưa có trong checkout. [Bảng phân công](../../.agents/skills/pawnest-integration/references/team-ownership.md)
- `public/index.php` định tuyến `le-tan-lich-dat` bằng guard VT02. `KhungVanHanh.php` chọn `Calendar.php`, nạp CSS/JS Calendar và adapter live. CSS và component Headbar, Sidebar, cùng router giữ nguyên so với baseline.
- Đã đối chiếu nguồn danh sách và chi tiết ở `VongDoiDichVuController.php`, `VongDoiDichVu.php` và `LuuTruDatLich.php`. Đọc thao tác và khóa chi nhánh trong `ThaoTacDichVu.php` và `GiuChoDatLich.php`. Việc giữ tài nguyên và tạo cọc dùng bảng lịch, chi tiết dịch vụ/phòng, phân công, hóa đơn và thanh toán hiện hành. Seed gọi bộ báo giá, kiểm tra trùng tài nguyên, trigger và procedure qua CLI vòng đời. [Hợp đồng vòng đời dịch vụ](../../docs/integration/service-lifecycle.md)
- Tệp đính kèm chứa prompt văn bản. Fixture `public/fixtures/reception-calendar.json` có kịch bản thiết kế và được dùng qua preview local hiện có để kiểm giao diện điều chỉnh. Chưa có ảnh V4 gốc để đối chiếu từng chi tiết.

## Tệp và logic thay đổi

| Tệp | Thay đổi |
|---|---|
| `app/Views/Refined/VanHanh/LichDat/Calendar.php` | Phân biệt điểm khởi tạo Calendar live và fixture preview. |
| `public/js/ReintegrationReceptionCalendar.js` | Lưới Tuần, bảng Ngày, điều hướng, bộ lọc, card tổng hợp, đánh dấu đã xem theo phiên trình duyệt, panel và trạng thái nút. Giữ các link vào từ Tổng quan dùng `view=list` như alias của Ngày. |
| `public/tainguyen/ReintegrationReceptionCalendar.css` | Token và hình học nội dung Calendar. Panel 320px phủ bên phải, không đổi chiều rộng vùng lịch. |
| `public/js/ReintegrationReceptionLive.js` | Ánh xạ dữ liệu chi tiết, hiển thị trạng thái, thêm bàn giao vào tập action Calendar được phép gọi và tải lại dữ liệu tại chỗ sau khi ghi. Phân công và phòng tiếp tục đọc cùng nguồn backend. |
| `database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php` | Chế độ `--calendar` dùng lại seed vòng đời và transaction hiện có. |
| `database/samples/RECEPTION_CALENDAR_SAMPLE_DATA.sql` | Kịch bản giữ phòng thật tại CN02, ba lịch 09:00 cùng ngày và một lịch gần thời điểm seed. |
| `handover/reception-calendar/` | Báo cáo, ảnh và kết quả Edge. |

Calendar dùng GET `danh-sach`, `chi-tiet` và POST `xac-nhan-lich`, `check-in`, `ban-giao` tại `api/dich-vu-dat-lich.php` qua `P.api`. Thời điểm hiển thị lấy từ `Gio_Giao`, `Gio_Nhan` và timezone Việt Nam. Bàn giao khả dụng dựa trên trạng thái dịch vụ, hóa đơn phát hành và công nợ trong DTO. Server kiểm tra lại khi ghi. Trạng thái đã xem của Calendar được lưu theo phiên trình duyệt, tài khoản, chi nhánh và giờ của bản ghi. Nó độc lập với trạng thái đã đọc của Bell.

Đợt này dùng hợp đồng, schema và trigger hiện có. Hành vi tiếp nhận đúng giờ của API được tái sử dụng. Calendar không gửi xác nhận đổi giờ nhưng vẫn hiển thị panel cho lịch Grooming đến trễ. Với lịch Kết hợp, Calendar chỉ cho tiếp nhận trong khoảng lưu trú khi chi tiết xác nhận công việc Grooming chưa trễ. API kiểm tra phòng còn sẵn sàng và phạm vi trước khi ghi.

## Dữ liệu mẫu

Chạy trên MySQL dev/test cô lập đã có dữ liệu nền Booking Final và tài khoản mẫu CN02. Dùng `PAWNEST_DB_PORT` để trỏ vào bản thử, cùng các biến kết nối local.

```powershell
$env:APP_ENV = 'development'
$env:PAWNEST_DEMO_PAYMENT = '1'
$env:PAWNEST_DB_PORT = '3397'
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --calendar
php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3397 --calendar --apply
```

Kết quả trên MySQL 8.4.11 cô lập ngày 23/12/2026 gồm 4 lịch lưu trú đã xác nhận, có giữ phòng và giao dịch cọc. Chạy lại cùng ngày thêm 0. Ghép với bộ `--overview` đã có trên bản thử để xem Grooming, Kết hợp, nhiều thú cưng, đã tiếp nhận, chờ bàn giao, đã bàn giao và đến trễ. Tiền tố `DLcal` theo ngày tham chiếu được dùng để nhận diện dữ liệu. `--date=YYYY-MM-DD` chọn ngày tham chiếu đã qua. Seed giữ kiểm tra tài nguyên của hệ thống.

## Bằng chứng và nghiệm thu

- [Tuần, dữ liệu MySQL](week-live.png) · [Ngày, dữ liệu MySQL](day-live.png)
- [Panel khung giờ](group-live.png) · [Chi tiết lịch](detail-live.png) · [Sau bàn giao thật](handover-live.png)
- [Panel Grooming trên fixture preview](grooming-fixture.png) · [Kết quả Edge](browser-checks.json)

| ID | Kết quả | Trạng thái |
|---|---|---|
| TC01 | Calendar Tuần mở bằng route VT02 và hiển thị lịch thật. | PASS |
| TC02 | Headbar 64px, Sidebar 216px tại 5 viewport. File shell giữ nguyên so với Git baseline. | PASS |
| TC03 | Panel mở bên phải, đo chiều rộng vùng lịch trước và sau bằng nhau. | PASS |
| TC04 | Chọn khách trong nhóm hiển thị panel chi tiết. | PASS |
| TC05 | Quay lại trả về các lịch trong nhóm cũ. | PASS |
| TC06 | Nút X đóng overlay và giữ Calendar. | PASS |
| TC07 | Dropdown chuyển từ Tuần sang bảng Ngày. | PASS |
| TC08 | Gõ từ khóa không khớp cho danh sách rỗng. | PASS |
| TC09 | Khi chọn Lưu trú, các dòng còn lại đúng loại. | PASS |
| TC10 | Model production từ chối trước giờ. Khi đến giờ trên đồng hồ phiên MySQL test, trạng thái lịch và thời điểm nhận phòng được ghi. | PASS |
| TC11–TC13 | Chưa có dữ liệu ca và chuyên môn để xác minh toàn khoảng phục vụ hay đổi người thực hiện. | BLOCKED |
| TC14 | Fixture tự chọn 12:30 khi mở panel. Chưa có nguồn slot production. | BLOCKED |
| TC15–TC16 | Chưa xác minh được slot tiếp theo hoặc đủ công việc cho mọi thú bằng dữ liệu ca thực tế. | BLOCKED |
| TC17 | Fixture cho đổi giờ. Chưa có API tính lại phương án production. | BLOCKED |
| TC18 | Nút xác nhận bị khóa khi chưa có đồng ý. | PASS |
| TC19 | Chọn giờ khác trong fixture bỏ chọn checkbox. | PASS |
| TC20–TC24 | Chưa ghi đổi lịch, tiếp nhận giữ thú hoặc cập nhật phân công vì thiếu hợp đồng ghi và dữ liệu nghiệp vụ. | BLOCKED |
| TC25–TC26 | Chưa có thao tác xác nhận đổi lịch để kiểm xung đột và rollback giữa các bước ghi. | BLOCKED |
| TC27 | Thao tác production trả 409 khi hóa đơn chưa đủ. Ca đủ điều kiện bàn giao đã chạy thành công trên Edge, sau đó panel hiển thị Đã bàn giao. | PASS |
| TC28 | Panel có trường lý do bắt buộc. Xác nhận hủy tại quầy bị khóa cho đến khi có chính sách và API. | BLOCKED |
| TC29 | Chưa có hủy VT02 đã xác nhận chính sách để kiểm giải phóng tài nguyên. | BLOCKED |
| TC30 | Phiên VT02 CN02 đăng nhập thành công và API phòng từ chối yêu cầu CN01 với 403. | PASS |
| TC31 | Fixture 11:05 cho vị trí đúng theo tỷ lệ phút, sai số dưới 2px. | PASS |
| TC32 | Kiểm bằng Edge ở 1280×720, 1366×768, 1440×900, 1536×864 và 1920×1080. Thân trang và vùng Calendar có 0px tràn ngang, legend nằm trong viewport. | PASS |
| TC33 | Quan sát màu trạng thái trên ảnh Ngày, panel và bàn giao. | PASS |
| TC34 | Kiểm kích thước icon toolbar và quan sát toolbar trên một hàng ở desktop. | PASS |
| TC35 | Smoke test route VT02 trên các tab còn lại. Chưa chạy lại toàn bộ nghiệp vụ trong các phân hệ đó. | PASS |

## Còn chặn để chốt V4

- Đổi lịch và tiếp nhận Grooming đến trễ cần nguồn ca làm, kỹ năng theo dịch vụ, giới hạn làm việc và ngày nghỉ. Source hiện chỉ trả công suất danh nghĩa với `Da_Xac_Minh_Ca_Lam=false`. Không có snapshot đáng tin cậy để chọn nhân viên thay thế theo toàn bộ thời lượng.
- Cần quy tắc giữ thú, phụ phí theo phương án, tiền cọc/hủy tại quầy và lưu lý do chi nhánh. Endpoint hiện có `huy-giu-cho` thuộc luồng khách hàng và chỉ áp dụng khi còn chờ duyệt. Dùng lại endpoint này cho lịch đã xác nhận sẽ khác hợp đồng hiện hành.
- Đề xuất tối thiểu sau khi Minh duyệt nguồn và chính sách gồm một truy vấn slot theo booking, một thao tác xác nhận kiểm tra lại bằng khóa và cập nhật lịch/phân công/phụ phí trong cùng transaction, cùng một thao tác hủy riêng có lý do và xử lý cọc. Giữ mỗi thú và từng dịch vụ là một công việc khi xác minh công suất. Các API ghi này cần được chốt trước khi tích hợp.
- Chưa có ảnh sau đổi lịch thật vì các mục ghi đổi lịch còn chặn.
