# Demo Fullstack VT04 — 22/12/2026

Đã tạo database MySQL riêng `pawnest_vt04_demo_20261222_v2` và chạy website trên **127.0.0.1:8016**. Database `paw_nest` và server 8015 được giữ nguyên. Dữ liệu được lưu MySQL, tồn tại sau refresh và restart; giao diện dùng API Session/CSRF hiện có, không gán số liệu demo vào HTML/JS.

## Truy cập

- [Đăng nhập demo](http://127.0.0.1:8016/index.php?trang=dang-nhap&next=warehouse-dashboard)
- Tài khoản: **kho.demo@pawnest.test**
- Mật khẩu demo: **PawNestKho!2026**
- Vai trò VT04, nhân viên NV004, chi nhánh CN01 (Thảo Điền), kho K01.
- [Tổng quan](http://127.0.0.1:8016/index.php?trang=warehouse-dashboard), [Tồn kho](http://127.0.0.1:8016/index.php?trang=warehouse-inventory), [Phiếu nhập](http://127.0.0.1:8016/index.php?trang=warehouse-inbound), [Kiểm kê](http://127.0.0.1:8016/index.php?trang=warehouse-stocktake), [Biến động](http://127.0.0.1:8016/index.php?trang=warehouse-movements), [Xuất kho](http://127.0.0.1:8016/index.php?trang=warehouse-outbound).

## Dữ liệu đã kiểm chứng

| Hạng mục | Số lượng / trạng thái |
|---|---|
| Sản phẩm | 30 sản phẩm, 30 SKU; thức ăn, vệ sinh, phụ kiện, đồ chơi và vật tư grooming |
| Nhà cung cấp | 5 tên nhà cung cấp trên phiếu nhập, theo schema hiện có |
| Phiếu nhập | 15: `VT04-N01`–`VT04-N15`; 12 Đã Duyệt, 3 Nháp |
| Chứng từ xuất | 10: `VT04-X01`–`VT04-X10`; 6 Hoàn Thành, 3 Đang Giao, 1 Đang Chuẩn Bị |
| Biến động | 50: 30 RECEIPT + 10 ORDER_HOLD + 9 ORDER_OUT + 1 AUDIT |
| Sắp hết | 5 SKU có khả dụng > 0 và <= định mức: SKU041, SKU051, SKU061, SKU071, SKU081; lần lượt 1–5 |
| Hết hàng | 3 SKU có tồn thực tế và khả dụng bằng 0: SKU011, SKU021, SKU031 |
| Kiểm kê | 3: `VT04-KK1` Đã Duyệt (+1 khăn), `VT04-KK2` Nháp đã ghi 5 kết quả đếm, `VT04-KK3` Đã Hủy |
| Biểu đồ tổng quan | 30 mặt hàng: 22 An toàn, 0 Cần theo dõi, 8 Cần bổ sung (5 sắp hết + 3 hết); 3 phiếu nhập Nháp và 1 kiểm kê Nháp |

Năm nhà cung cấp: Pet Food Việt Nam, Royal Pet Distribution, Phụ kiện Happy Paws, Groom Pro Việt Nam, Vệ sinh An Tâm.

Schema không có bảng nhà cung cấp hoặc bảng phiếu xuất độc lập. Nhà cung cấp nằm ở `Phieu_NH.Nha_Cung_Cap`. Xuất kho theo `Don_Hang`/`CT_Don_Hang`, liên kết chứng từ với `Bien_Dong_TK` qua mã đơn. Không tạo bảng hoặc trạng thái nghiệp vụ giả. Chứng từ X10 là đơn sẵn sàng bàn giao, chưa trừ tồn thực tế; bàn giao sẽ tạo bút toán thứ 51 đúng nghiệp vụ.

## Thay đổi và nguồn dữ liệu

- Nền: branch `fe/my-update`, HEAD `fe84c106c9ae1678fe8ab45437340f6ca27082cc`. Giữ thay đổi sửa UI 8015 từ nhiệm vụ trước. Không commit/push/merge.
- Đã đọc schema 01, routines 02/04, triggers 03, views 05, sample 08; `VanHanhKho`, `DieuPhoiKho`, `KhoController`, `kho.php`, hợp đồng API và các màn/JS VT04 trước khi tạo dữ liệu.
- Owner theo bảng phân công: Mỹ FE kho, Minh BE/SQL kho, Lương Auth/đơn. Editor task: Codex theo yêu cầu người dùng. Workbook phân công không có trong clone; đối chiếu reference hàng 13–20, 37–42, 48, 50–51 và bàn giao hiện hành. Không cập nhật tiến độ Excel.
- `scripts/tao-demo-kho.php` tạo database mới, dùng schema/routines/triggers/views chính thức; tái sử dụng các INSERT chi nhánh, kho, tài khoản/hồ sơ, danh mục, 24 sản phẩm và SKU, phương thức giao từ `08_Sample_Data_v3.sql`. Bổ sung 6 sản phẩm vật tư, giữ một SKU mỗi sản phẩm. Không import 00 hoặc bật Event Scheduler.
- Mọi tăng/giảm/giữ kho được tạo từ routine chính thức trong transaction, với thời điểm lịch sử tháng 12/2026. Không ghi trực tiếp tồn đầu kỳ hoặc sửa/xóa ledger. Phiếu duyệt tham chiếu NV005; tài khoản đăng nhập mẫu ngoài VT04 đích đều khóa **chỉ trong database demo mới**, không sửa tài khoản nguồn.
- `Config/database.php` nhận `PAWNEST_DB_NAME` hoặc khóa local `name`, mặc định vẫn `paw_nest`; validate tên trước khi dựng DSN. Không sửa credential nguồn.
- API kho bổ sung `Don_Vi_Tinh`, giữ quyền/scope/envelope cũ. Frontend tải toàn bộ các trang API, map đơn vị/danh mục thật, giữ ngày duyệt phiếu; tổng quan tính các thanh biểu đồ từ dữ liệu API. Sổ biến động dùng API thật thay boundary fixture.
- Không đổi CSS, bố cục hay Auth. Các thao tác ghi dùng form nghiệp vụ có sẵn qua **Thao tác nghiệp vụ / Lập, sửa và xử lý chứng từ**. Nút lập phiếu cũng mở form thật, tránh form trình bày chưa có giá nhập hoặc snapshot trước đếm. Nhập cần nhập đơn giá; kiểm kê chụp snapshot ở Backend trước khi ghi kết quả. VT04 không được duyệt hoặc tự điều chỉnh tồn.

## Kiểm thử

Môi trường: PHP 8.2.12, MySQL 8.4.13, Chrome headless qua Playwright; desktop 1440 px và mobile 390 px. Chỉ ghi trên database demo.

| Ca kiểm thử | Kết quả |
|---|---|
| Đăng nhập thật bằng form website VT04 | PASS, chuyển về tổng quan kho |
| Sáu màn tổng quan/tồn/nhập/kiểm kê/biến động/xuất | PASS, API trả đúng 30/15/3/50/10 bản ghi qua các trang |
| HTTP tài nguyên và JavaScript trên sáu màn | PASS, không HTTP >=400 hoặc lỗi JS trong lượt smoke cuối |
| Sửa ghi chú N15 bằng form và refresh | PASS, MySQL lưu và tải lại đúng |
| Ghi 5 kết quả KK2 bằng form và refresh | PASS, trạng thái vẫn Nháp, không tự thay đổi tồn |
| Lọc tồn theo SKU, điều hướng tổng quan sang tồn | PASS, refresh giữ route |
| Sổ kho 50 bút toán, lọc X09 và mở chi tiết | PASS, 2 bút toán HOLD/OUT |
| Chọn lập phiếu trong giao diện | PASS, tới form nghiệp vụ thật có nút Lập phiếu |
| VT04 yêu cầu duyệt; yêu cầu CN02 | PASS, HTTP 403; giao diện không có nút duyệt |
| POST thiếu CSRF; SL âm; phiên chứng từ cũ | PASS, HTTP 403 / 400 / 409 |
| Bàn giao X10 thiếu xác nhận nguyên vẹn | PASS, HTTP 409, không xuất |
| Gửi lại bàn giao X09 đã xuất | PASS, HTTP 200, ledger vẫn 50, không trừ kho lần hai |
| 90 khóa ngoại, đối chiếu stock/ledger/phiếu nhập duyệt | PASS, 0 mồ côi, 0 lệch |
| 5 màn chính mobile | PASS, không tràn ngang toàn trang; bảng rộng giữ vùng cuộn ngang hiện có |
| Restart PHP server demo | PASS, vẫn 30 mặt hàng, ghi chú N15 và 5 kết quả KK2 còn nguyên |
| Logout qua tài khoản cá nhân | PASS, API kho sau logout trả 401 |
| Preview VT02–VT06 trên server cũ 8015 | PASS, HTTP 200, không lỗi JS |
| Database nguồn | PASS, 4 bảng San_Pham/Ton_Kho/Phieu_NH/Bien_Dong_TK vẫn 0 dòng như trước tạo demo; script chỉ ghi database mới |
| PHP/JS syntax, git diff --check | PASS |

Bằng chứng local được ignore trong `test/vt04-evidence/`: `initial.json`, `business.json`, `database.json`, `restart.json` và ảnh PNG desktop/mobile. Cookie/session trong file local phục vụ kiểm thử không thuộc gói source.

## Chạy lại

Server đã chạy ở cổng 8016. Sau khi dừng đúng PID ghi trong `var/vt04-demo/server.pid`, mở PowerShell tại gốc dự án:

```powershell
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/chay-demo-kho.ps1
```

Lệnh chỉ chạy lại PHP với database đã có, không seed lại. Log/session/PID ở `var/vt04-demo/` được ignore. Cổng 8015 tiếp tục dùng database nguồn; không đổi cấu hình toàn máy.

Để dựng một bản demo mới độc lập, dùng tên mới. Kết nối nguồn mặc định phải có quyền tạo database/routine/trigger/view; script từ chối nếu database đích đã tồn tại:

```powershell
& C:/xampp/php/php.exe scripts/tao-demo-kho.php pawnest_vt04_demo_moi
powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/chay-demo-kho.ps1 -Database pawnest_vt04_demo_moi -Port 8017
```

## Giới hạn và ghi chú

- Không có trạng thái kiểm kê Chờ duyệt/Từ chối trong schema, không mở quyền duyệt cho VT04. Muốn minh họa nhập tăng tồn thì cần quy trình duyệt đúng role hiện hữu; không kiểm thử đăng nhập VT05 ngoài phạm vi.
- API ledger chưa công bố snapshot tồn trước/sau từng bút toán. UI hiển thị chưa có dữ liệu ở các ô đó, không suy số lịch sử hoặc lấy tồn hiện tại thay thế.
- Không thử giao dịch tiền hoặc gọi dịch vụ ngoài. Dữ liệu COD hoàn thành là fixture tài chính giả lập có ghi chú rõ ràng.
- Lần tạo đầu dừng khi parser tách dòng SQL làm hỏng byte UTF-8; đã sửa parser và tạo database v2 thành công. Database mới `pawnest_vt04_demo_20261222` của lần đầu được giữ, chưa có dữ liệu nghiệp vụ; website không kết nối vào đó. Không xóa/reset database đã tồn tại.
