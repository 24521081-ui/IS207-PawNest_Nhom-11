# Bàn giao tích hợp VT02 · 23/12/2026

**PARTIAL.** Đơn hàng, Thanh toán và Khách hàng đã chạy bằng dữ liệu MySQL qua phiên VT02. Chưa có ba prompt gốc và ảnh Minh phê duyệt để đối chiếu từng bố cục, icon, màu trạng thái và các quy tắc riêng của từng prompt. Kết quả thị giác đối chiếu ảnh duyệt là **NOT_RUN**. Ảnh đi kèm được chụp trực tiếp từ ứng dụng chạy trên Edge.

## Repository và phân công

- Nhánh `quydinh_desktopapp`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153` ở cả hai mốc.
- Khi bắt đầu, Git có 18 tệp tracked đã sửa và 11 mục untracked trong kết quả `git status --short`. Chúng thuộc Calendar, Tổng quan, Phân công, Phòng lưu trú, thao tác vòng đời, fixture và handover. Layout chung đã có diff trước khi thực hiện. Đợt VT02 chỉ sửa điểm gắn nội dung và script của ba màn trong layout đó.
- Khi bàn giao, Git báo 37 tệp tracked đã sửa và 18 mục untracked, gồm cả phần đã có trước. Code, dữ liệu mẫu và bằng chứng vẫn trong working tree.
- Các nhóm hàng 21–24, 29–31, 35, 39, 49 và 37–42, 48, 50–51 thuộc đơn, kho và POS. Hàng 25–28, 32–36, 43–47, 52–55 thuộc lịch, cọc và thu dịch vụ. Hàng 4–12 thuộc hồ sơ và quyền. Hàng 62–73, 90–92 thuộc tích hợp và nghiệm thu. Mỹ review giỏ, đơn và POS. Định review màn nội bộ và lịch. Lương review đơn, SKU, hồ sơ và guard. Minh review giao dịch, kho, voucher, lịch và schema. Theo dõi kết quả dựa trên reference phân công vì workbook Excel vắng trong workspace. [Phân công](../../.agents/skills/pawnest-integration/references/team-ownership.md)

| Tệp hoặc nhóm | Thay đổi |
|---|---|
| `public/index.php`, `app/Views/layouts/KhungVanHanh.php`, `app/Views/Refined/VanHanh/DanhBaLeTan.php` và `ThanhToan/Workspace.php` cùng thư mục | Gắn đúng workspace VT02 và giữ các URL chi tiết cũ. URL danh bạ dùng chung của VT02 chuyển về màn đọc của lễ tân. Headbar và Sidebar dùng component đã có. |
| `public/js/DanhBaVanHanhLeTan.js`, `public/tainguyen/DanhBaVanHanhLeTan.css` | Bảng, tìm kiếm, phân trang và một panel dùng `ChiTiet.attach()`. Dùng cùng chi tiết đơn tại Đơn hàng và trong lịch sử mua. |
| `app/Controllers/DonHangController.php`, `app/Models/DonHang.php`, `public/api/don-hang.php` | Danh sách và chi tiết VT02 theo chi nhánh, phân biệt kênh, thực thu, hoàn tiền và snapshot. Các thao tác của đơn online tiếp tục dùng guard và vòng đời hiện hành. |
| `app/Controllers/KhachHangController.php`, `app/Models/KhachHang.php`, `app/Models/DanhBaLeTan.php`, `public/api/khach-hang.php` | Phạm vi hồ sơ và thú cưng, lịch sắp tới, lịch sử theo thú và khách. Từ chối thao tác ghi và tra cứu toàn hệ thống với VT02. |
| `public/js/ReintegrationReceptionPayment.js`, `public/js/ReintegrationData.js`, `public/tainguyen/ReintegrationReceptionPayment.css` | Một nguồn danh mục, hai tab, giỏ chung, báo giá, modal nhận tiền và in phiếu đã xác nhận. Bỏ adapter nạp lại POS thiếu lịch hẹn. |
| `app/Controllers/KhoController.php`, `app/Services/DieuPhoiKho.php`, `app/Models/ThanhToanLeTan.php`, `public/api/kho.php` | API thanh toán VT02, báo giá theo snapshot, khóa transaction, ghi đơn và thanh toán dịch vụ, phát hành hóa đơn đơn hàng và trả lại cùng phiếu khi retry. |
| `app/Controllers/TraHangController.php`, `app/Models/ThanhToanDonHang.php`, `app/Services/PhieuBanHang.php` | Nhận diện nguồn chuyển khoản POS xác nhận tại quầy trong các consumer của chứng từ. Phiếu bán hàng hiển thị khoản thực nhận tiền mặt từ giao dịch đã lưu. |
| `database/samples/RECEPTION_CHECKOUT_SAMPLE.php`, `database/samples/README.md`, `docs/API.md`, `handover/vt02-final/` | Dữ liệu demo chạy lặp, hợp đồng API, nhật ký kiểm thử và ảnh ứng dụng. |

## Lỗi gốc và kết quả

| ID | Phát hiện trong source và xử lý | Kiểm thử |
|---|---|---|
| E01–E05 | `DonHangVanHanh.js` dùng luồng bảng nhóm công việc `P.scrollTable`. Endpoint cũ chỉ lấy online, còn bộ V3 ban đầu chưa có đơn CN02. Trang mới dùng phân trang SQL cho cả đơn online và POS đủ điều kiện, toolbar ba tab, filter popover và bảng đơn riêng. | **PASS** tab, tìm kiếm, filter, trạng thái, phân trang 22 dòng và chi tiết hai loại. |
| E06, E09–E10 | Layout gắn điều hướng Thanh toán bên ngoài workspace. CSS dùng chiều cao workspace riêng và phương thức radio. Giữ hai tab, nút phương thức ngang hàng, khung cao theo vùng nội dung và cuộn trong danh sách. | **PASS** bốn viewport, tiền mặt thiếu bị chặn, xác nhận chuyển khoản có hướng dẫn và phiếu sau commit. |
| E07–E08, E11 | Adapter trong `ReintegrationData.js` dựng danh mục từ mã, nạp lần hai và không cấp lịch. Workspace mặc định thiếu provider ghi. CSS input có selector chung chồng lên wrapper. Một API trả tên danh mục từ DB và lịch đủ điều kiện. Input dùng một viền trên wrapper. | **PASS** tên danh mục thật, một request nguồn, chuyển tab giữ giỏ và thu hỗn hợp qua browser. |
| E12–E16 | Route khách cũ trỏ sang danh mục quản trị dùng chung. Form đưa cả lookup hệ thống, mutation và nút chi tiết ra UI. Dùng tìm kiếm và panel riêng, guard backend theo vai trò, chi nhánh, khách và mã con. | **PASS** tra cứu có dấu/không dấu, đếm theo mã, một panel, Back, Escape và đổi khách nhanh. |
| E17 | Menu Desktop VT02 hiện có đã chọn active theo route và tab. Kiểm trên cả bảy mục điều hướng, gồm chế độ thu gọn. | **PASS** đúng một mục active ở các route đã chạy. |
| E18 | Workspace trước chỉ phục vụ sản phẩm rời khỏi lịch, nên không thể đồng bộ thanh toán lịch/đơn/lịch sử. Transaction hiện ghi công nợ của hóa đơn lịch, đơn POS và sổ kho với các khóa cùng chi nhánh. | **PASS** đơn xuất hiện trong danh sách và lịch sử, tồn giảm một lần, lịch ra khỏi danh sách chờ thu, lịch vẫn đang thực hiện đến khi được bàn giao. |

## Dữ liệu và giao dịch

Schema và SQL routine trong repository giữ nguyên. Bản MySQL 8.4.11 cô lập cổng 3413 chạy schema V3, dữ liệu V3 và Booking Final. Hai migration vòng đời đã có trong worktree được dùng để dựng môi trường kiểm thử. Phần tích hợp mới không tạo migration. Lần chạy bộ sample vòng đời tổng quát dừng ở S18 do catalog Grooming của fixture. Bộ mẫu VT02 riêng nạp thành công, lần chạy lại nhận các bản ghi đã có. Chỉ bản cô lập được ghi giao dịch kiểm thử.

Bộ mẫu VT02 có Grooming và lưu trú cho một hoặc nhiều thú, lịch kết hợp, lịch có phụ phí, lịch tương lai, hai đơn online dùng procedure giữ tồn, một SKU hết tồn khả dụng, khách chưa có hồ sơ thú và voucher mẫu. Lịch tương lai dùng Grooming khi nguồn công suất đủ, nếu thiếu thì dùng lịch lưu trú. Ca hồi quy phân công trên DB cô lập có thêm hai nhân viên mẫu để đủ công suất danh nghĩa. Phương án quay về dữ liệu đầu kỳ là dùng bản demo trước seed. Các giao dịch thành công đã ghi trên bản test gồm POS tiền mặt, POS có voucher, lịch Grooming và lưu trú thu chuyển khoản, thanh toán hỗn hợp chuyển khoản và tiền mặt, cùng giao dịch kiểm tra đồng thời. Các mã phiếu/chứng từ có trong JSON kiểm thử. Không có dữ liệu giao dịch thử để dọn trong DB đang dùng.

## Kiểm thử và bằng chứng

- 40 nhóm kiểm thử thực thi, **40 PASS** và **0 FAIL** ở kết quả cuối. Có 21 nhóm Edge và 19 nhóm HTTP/MySQL. Trong 12 phép đo mặc định, ba màn ở cả bốn viewport có độ tràn ngang và dọc của vùng nội dung là 0px. Nút Thanh toán nằm trong viewport cả khi hóa đơn kết hợp có phụ phí ở 1280×720. [Edge](browser-checks.json) · [HTTP/MySQL](api-checks.json)
- Đơn hàng đã kiểm kênh, trạng thái và tìm theo mã/tên/số, phân trang 20+2, không lộ đơn CN khác, đơn POS nháp vắng danh sách và giá đơn lịch sử. [Danh sách](screenshots/orders-all.png) · [Filter](screenshots/orders-filter.png) · [Chi tiết POS](screenshots/orders-pos-detail.png) · [Chi tiết giao hàng](screenshots/orders-delivery-detail.png)
- Thanh toán đã kiểm voucher hợp lệ và từ chối voucher sai phạm vi, thiếu tiền mặt, tiền thừa, thanh toán lịch đơn và lịch chung phòng, cash/transfer, phiếu, rollback khi cố ý làm trùng khóa ghi thanh toán, và hai request song song qua hai tiến trình PHP. Ca rollback giữ nguyên tồn, số đơn và số biến động. [Hóa đơn kết hợp](screenshots/payment-combined.png) · [Tiền mặt](screenshots/payment-cash.png) · [Chuyển khoản](screenshots/payment-transfer.png) · [Phiếu sau giao dịch](screenshots/payment-success-cash-voucher.png)
- Khách hàng đã kiểm phạm vi và đổi mã khách/thú/lịch/đơn, tên có dấu/không dấu, chuẩn hóa điện thoại, số thú theo chi nhánh, đếm lịch kết hợp một lần, lịch sử theo thú và theo khách. [Danh bạ](screenshots/customers-list.png) · [Hồ sơ thú](screenshots/customers-pet.png) · [Lịch sắp tới](screenshots/customers-upcoming.png) · [Đơn trong lịch sử khách](screenshots/customers-order.png)
- Hồi quy đã mở Tổng quan, Lịch hẹn, Phân công và Phòng lưu trú trên Edge trước và sau tích hợp. Đã thử phiên thiếu quyền, chi nhánh/mã ngoài phạm vi, thiếu CSRF, gửi giá từ client và ký tự tìm kiếm cần escape. Trên lịch nhiều thú, API trả một mốc tiếp nhận và một mốc bàn giao. Phân công ghi hai công việc Grooming độc lập. **NOT_RUN** cho ma trận đầy đủ các thao tác ghi Lịch hẹn/Phân công/Phòng, trình duyệt website khách hàng, giao dịch sản xuất, thiết bị in vật lý và mọi ca trong ba prompt gốc đang thiếu. [Tổng quan](screenshots/regression-overview.png) · [Lịch hẹn](screenshots/regression-calendar.png) · [Sidebar gọn](screenshots/sidebar-collapsed.png)

## Quy tắc rút ra cho Skill và Learn

- Kiểm tra route đang chạy, adapter nạp lại dữ liệu và độ ưu tiên CSS trước khi kết luận lỗi bố cục hoặc thiếu nguồn. Bố cục drawer lấy biến Headbar và drawer của desktop, giữ bảng nguyên kích thước. Kiểm bốn viewport và tình huống đổi khách khi fetch chưa trả. [Kết quả Edge](browser-checks.json)
- Phạm vi thú dùng quan hệ dịch vụ tại chi nhánh. Số lịch chỉ lấy từ tập mã lịch duy nhất dùng chung với panel. Khi đổi khách, chỉ frame hiện hành được đẩy ra DOM. [Danh bạ BE](../../app/Models/DanhBaLeTan.php) · [Panel FE](../../public/js/DanhBaVanHanhLeTan.js)
- Tách dòng chi phí Grooming của thú và chi phí phòng snapshot dùng chung. Chốt báo giá/tồn/voucher phía server trong cùng transaction ghi. Một request key đại diện cho lần thu xác nhận, dù có hai chứng từ theo schema. Kiểm đối chiếu công nợ, rollback, retry và hai worker. [Thanh toán tại quầy](../../app/Services/DieuPhoiKho.php) · [Kết quả HTTP và MySQL](api-checks.json)
- Tách seed dữ liệu khỏi schema. Dùng procedure phát hành phiếu, giữ tồn đang hoạt động, kiểm thử trên DB cô lập rồi chạy lại seed để chứng minh định danh ổn định. [Script mẫu](../../database/samples/RECEPTION_CHECKOUT_SAMPLE.php)

## Điểm chờ quyết định

- Cần ảnh gốc và ba prompt riêng để so với ảnh đã chụp, kiểm chính xác màu trạng thái, kích thước panel, bố cục modal, icon và các nghiệp vụ chi tiết chưa có bằng chứng. Tra cứu đơn online nhận tại cửa hàng hiện nằm trong **Tất cả** và mang nhãn **Nhận tại cửa hàng** theo dữ liệu. Cần đối chiếu ORDERS V2 cho vị trí của loại đơn này.
- Voucher mới tại quầy áp dụng giỏ sản phẩm. Dịch vụ giữ ưu đãi trong hóa đơn đã phát hành. Nếu prompt gốc yêu cầu áp thêm mã dịch vụ sau phát hành, cần Minh xác nhận quy trình điều chỉnh hóa đơn và đối soát. Chưa mở thao tác đó theo lifecycle hiện tại.
- Kiểm tra lịch nhiều thú, phần tài chính, ngày tương lai và panel đã có bằng chứng. Những ca tiếp nhận từng thú, đánh dấu đến trễ và bàn giao ở từng giai đoạn cần kiểm đầy đủ cùng dữ liệu Lịch hẹn đã duyệt.

