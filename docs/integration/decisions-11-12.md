# Quyết định Backend 11–12/12 và nghiệm thu

Ngày cập nhật 13/12/2026. Nhánh `BE/luong`, nền `7b16000` cùng các thay đổi Backend đang triển khai. Phạm vi theo sheet Kế hoạch, hàng 6–8, 10–12 và 14–16. Lương phụ trách Auth, hồ sơ khách/nhân viên, thú cưng và Catalog. Minh phụ trách dữ liệu chi nhánh, kho, Grooming và lưu trú. Mỹ nhận API ở khu vực khách, Định nhận API vận hành. Minh review các hợp đồng dùng chung trước khi tích hợp. [Kế hoạch phân công](../../.agents/skills/pawnest-integration/references/team-ownership.md) · [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) · [Service Contract](../../.agents/skills/pawnest-development/references/service-contract.md)

Trong bảng, **TESTED** là phần đã triển khai và đã qua ca HTTP/DB ghi dưới đây. **IMPLEMENTED** là phần có code. **NOT TESTED** đánh dấu ca chưa chạy. **PENDING** là quyết định còn cần nhóm chốt hoặc phạm vi để lượt sau. **BLOCKED** là phần cần schema mới. Các mục D–F được gắn mã theo nhóm nội dung của yêu cầu.

Quyết định ngày 15/12 ưu tiên khi cùng chủ đề. Các bảng dưới giữ kết quả và phạm vi ở mốc thử đã ghi. [Triển khai ngày 15/12](decisions-15-12-luong.md)

## Ma trận A–D

| Mã | Trước cập nhật | Sau cập nhật | Trạng thái |
|---|---|---|---|
| A1 | Quản lý nhập mật khẩu khi tạo. | Server sinh 32 ký tự hex ngẫu nhiên cho từng tài khoản, lưu hash. | TESTED |
| A2 | Quản lý tự bàn giao mật khẩu đã nhập. | `delivery: "show"` trả `initial_password` đúng một lần trong HTTP 201, có `Cache-Control: no-store`. Có thể đăng nhập trực tiếp. | TESTED |
| A3 | Quên mật khẩu gửi link qua SMTP. | `delivery: "email"` dùng lại Auth, quota, link HMAC 15 phút và PHPMailer sau COMMIT. Lỗi gửi vẫn 201 với `not_sent`. | TESTED với SMTP thử và thiếu cấu hình, NOT TESTED Gmail thật |
| A4 | VT01 tự sửa liên hệ. Sáu vai trò có `thong-tin-ca-nhan` và đổi mật khẩu. | Sáu vai trò sửa tên/email/SĐT qua Auth. VT01 đồng bộ hồ sơ khách. Phiên nhân viên đang dùng cập nhật stamp và các phiên nội bộ khác hết hiệu lực khi liên hệ đổi. | TESTED |
| A5 | Staff có khóa/mở theo quyền hiện hành. | Audit append-only cần bảng riêng. Luồng hiện hành tiếp tục theo hợp đồng cũ. | BLOCKED |
| A6 | Khách chỉ được đọc trong vận hành. | Quyền khóa/mở dự kiến VT06 toàn hệ thống và VT05 theo chi nhánh giao dịch. | BLOCKED, phụ thuộc A5 |
| A7 | Chưa có luồng khóa khách. | Kiểm giao dịch mở mọi CN và thu hồi phiên/token chống khôi phục hiệu lực khi mở khóa. | BLOCKED, phụ thuộc A5 |
| A8 | VT06 có thể bổ nhiệm theo điều kiện, hạ vai trò hoặc khóa VT05 bị chặn. | Cần giao dịch thay thế quản lý và xác nhận đã bàn giao. | PENDING |
| B1 | Chưa chuyển chi nhánh qua API. | VT06 chuyển VT02–VT04 đủ điều kiện giữa hai CN hoạt động. Kiểm công việc mở và thu hồi phiên/token cũ. Chứng từ giữ CN ban đầu. | TESTED, chuyển VT05 PENDING |
| B2 | Schema có trạng thái và ngày nghỉ. | Kế hoạch ghi trạng thái, ngày nghỉ, khóa tài khoản và audit trong một giao dịch. Cần A5 và chốt quay lại làm việc. | BLOCKED, quay lại PENDING |
| B3 | CCCD/lương thiếu ở DTO chi tiết. | VT06 và VT05 được đọc đúng phạm vi nhân viên. CCCD chỉ nhận khi tạo, lương chỉ đọc. | TESTED |
| B4 | Chỉ tra cứu khách. | VT02/05/06 tạo hồ sơ với `Ma_TK NULL`. VT02/05 chỉ tra cứu hồ sơ qua giao dịch tại CN của mình. | TESTED, quyền xem hồ sơ mới chưa có giao dịch PENDING |
| B5 | Chưa có ghi hồ sơ tại quầy. | Cập nhật theo cùng phạm vi. Hồ sơ offline nhận các trường hồ sơ, hồ sơ online chỉ nhận địa chỉ và ghi chú qua API vận hành. | TESTED |
| B6 | Offline và online độc lập. | Liên kết sau xác minh danh tính/quyền sở hữu. Email/SĐT trùng chỉ là tín hiệu hỗ trợ. | PENDING |
| C1 | Địa chỉ đầu tiên có cờ false. | Tự chọn địa chỉ đầu tiên sau khóa dòng khách và trước commit. | TESTED |
| C2 | Xóa mặc định giữ nguyên cờ các địa chỉ còn lại. | Chọn địa chỉ cập nhật gần nhất chờ timestamp. Luồng xóa hiện tại vẫn có thể còn 0 mặc định. | BLOCKED |
| C3 | Thú chưa có lịch được ẩn. | Xóa cứng khi chưa có tham chiếu. | TESTED |
| C4 | Thú có lịch bị chặn. | Ẩn nếu lịch và công việc đã đóng, giữ nguyên lịch sử. | TESTED |
| C5 | Chưa phân biệt lịch mở và đã đóng. | `409` nếu còn lịch mở, phân công mở, đang Grooming hoặc lưu trú. | TESTED |
| C6 | Chưa có luồng khôi phục. | `ngung-hoat-dong` trả hồ sơ ẩn đủ điều kiện tại thời điểm đọc. `khoi-phuc` kiểm lại sau khóa dòng của chủ. | TESTED |
| C7 | Ảnh pet là đường dẫn chỉ đọc. | Cơ chế upload chung chờ quyền tải ảnh pet, đường dẫn phục vụ asset, nơi lưu bền vững và hợp đồng FormData theo INT-09. | PENDING, NOT TESTED |
| D1 | VT06 đọc Catalog quản trị và ngừng sản phẩm bán hàng. | VT06 có các quyền ghi quản trị trong contract. GET Catalog công khai giữ hành vi. | TESTED |
| D2 | Danh mục đọc. | Quản trị thêm/sửa danh mục phẳng. | TESTED |
| D3 | Chưa xóa danh mục. | Xóa khi không còn sản phẩm tham chiếu. FK chặn xóa danh mục đang dùng. | TESTED |
| D4 | Sản phẩm đọc. | Tạo/sửa tên, danh mục, đơn vị, mô tả và loại sản phẩm. Đổi loại khi đã có SKU chờ chính sách kho/dịch vụ. | TESTED, đổi loại có SKU PENDING |
| D5 | Ngừng sản phẩm Bán Hàng. | Cả ba loại sản phẩm có thể xóa cứng khi đủ điều kiện, hoặc chuyển ngừng khi cần giữ lịch sử. Dọn dòng giỏ của SKU trong giao dịch xóa cứng. | TESTED |
| D6 | Kiểm tồn và một số chứng từ kho. | Kiểm tồn, hàng giữ, kho, đơn, trả hàng đang mở và định mức dịch vụ, áp dụng theo toàn sản phẩm hoặc SKU được yêu cầu. | TESTED, xem phạm vi ca bên dưới |
| D7 | SKU chỉ đọc. | Tạo/sửa SKU, kiểm tổ hợp tên/size/màu dưới khóa sản phẩm. | TESTED |
| D8 | Giá chỉ đọc. | VT06 cập nhật giá bán bằng chuỗi DECIMAL. Giá vốn tiếp tục thuộc kho. | TESTED |
| D9 | Chưa có vòng đời SKU và khôi phục. | Ngừng/xóa/khôi phục SKU. Khôi phục sản phẩm độc lập với trạng thái từng SKU. SKU có lịch sử chỉ ngừng hoạt động. | TESTED |
| D10 | Chưa khởi tạo tồn cho SKU mới. | Tồn 0 cùng giao dịch, trường hợp mọi CN và kho tương ứng đều hoạt động. Kho thiếu hoặc ngừng trả 409 và rollback. Khởi tạo cho kho mới/backfill chờ Minh. | TESTED phần đủ kho, PENDING ngoại lệ |
| D11 | Đường dẫn ảnh sản phẩm và SKU chỉ đọc. | Giữ hai trường ảnh theo bảng tương ứng, upload dùng chung chờ C7/INT-09. | PENDING, NOT TESTED |

[Hợp đồng API và Postman](../API.md) · [Hợp đồng Auth](../API_Auth.md) · [Ma trận phân quyền](../PhanQuyen.md)

## Schema cần Minh duyệt

Đối chiếu metadata chỉ đọc trên DB cấu hình hiện tại xác nhận các cột liên quan khớp V3. `Dia_Chi_KH` thiếu timestamp, cả `Dia_Chi_KH` và `Chi_Nhanh` thiếu tọa độ, và không thấy bảng audit trạng thái tài khoản.

| Hiện tại | Đề xuất tối thiểu | Backfill và tác động |
|---|---|---|
| `Tai_Khoan.Trang_Thai` và `Ngay_Cap_Nhat` chỉ phản ánh trạng thái/phiên bản hiện tại. | Bảng `Lich_Su_Trang_Thai_Tai_Khoan` với khóa chính, `Ma_TK_Thuc_Hien` và `Ma_TK_Dich` FK `Tai_Khoan`, trạng thái trước/sau cùng enum với tài khoản, `Ly_Do TEXT NOT NULL`, `Thoi_Diem DATETIME(6)`. Index theo đích/thời điểm và actor/thời điểm. Ghi append-only. Thay đổi tài khoản, tăng credential revision và ghi audit trong cùng transaction. | Bắt đầu audit từ ngày phát hành. A5–A7/B2 BLOCKED. Trước khi mở khóa khách, đưa credential revision đơn điệu vào stamp/token VT01 và thống nhất cách chuyển phiên đã phát hành. Kiểm hồi quy cookie/token cũ qua khóa rồi mở. |
| `Dia_Chi_KH` có khóa và cờ mặc định, thiếu thời gian cập nhật. | `Ngay_Cap_Nhat DATETIME(6) NULL`, ghi khi thêm hoặc sửa nội dung. Chốt cách xử lý trường hợp cùng timestamp, có thể dùng `Ma_DC` để phân xử khi timestamp bằng nhau. Giữ UNIQUE hiện có. | Giữ NULL cho bản ghi không có thời điểm đáng tin cậy. Chốt cách chọn trong nhóm NULL với Minh và Mỹ. C2 BLOCKED. |
| `Chi_Nhanh` và `Dia_Chi_KH` thiếu tọa độ. | Mỗi bảng có `Vi_Do DECIMAL(9,6)` và `Kinh_Do DECIMAL(9,6)`, nullable theo cặp, CHECK khoảng −90..90 và −180..180. Xác định độ chính xác, nguồn nhập và quyền đọc trước tích hợp. | Chỉ điền tọa độ đã xác minh. E7 và xếp thứ tự gần nhất không dùng được với bản ghi thiếu tọa độ. |

## Quyết định lượt sau

Các dòng dưới đây ghi phương án của Lương để đối chiếu với phần Minh/FE. Các mã E/F đều **PENDING** triển khai và **NOT TESTED** trong lượt này.

| Mã | Phương án và điểm cần chốt |
|---|---|
| E1 | Lưu giỏ trong DB. |
| E2 | Một giỏ có nhiều CN, mỗi dòng khóa `Ma_GH, Ma_SKU, Ma_CN`. |
| E3 | Cộng số lượng cùng SKU/CN sau khi kiểm tồn, khác CN tạo dòng riêng. |
| E4 | Thêm giỏ chưa giữ tồn. |
| E5 | Giữ 48 giờ từ lần thêm/thay đổi gần nhất, dùng `Lan_Cap_Nhat`, `Han_Luu` và event hiện có. |
| E6 | Giữ món hết tồn/ngừng bán trong giỏ và khóa chọn đặt, cho phép mua các món hợp lệ. |
| E7 | Xếp CN từ gần đến xa bằng khoảng cách đường chim bay. Cần schema và nguồn tọa độ. |
| E8 | Mua ngay thiếu tọa độ chọn một CN đủ hàng theo tie-break ổn định, hiển thị rằng khoảng cách chưa xác định. |
| E9 | Kho theo từng CN, áp dụng BE-STOCK-BRANCH đã xác nhận. |
| F1 | Giỏ đa CN, mỗi đơn có một `Don_Hang.Ma_CN`. Một checkout có thể tạo nhiều đơn. Chốt giao dịch nhiều đơn, idempotency và thanh toán gộp. `CT_Don_Hang` không có CN riêng. |
| F2 | Lấy giá hiện hành và thông báo khi chênh lệch. Chốt voucher và phí giao. |
| F3 | Tạo đơn và giữ hàng trong cùng giao dịch, dùng `sp_giu_cho_don_hang`. |
| F4 | Thanh toán trước giữ 15 phút. Chốt điểm bắt đầu, hết hạn và xác minh thanh toán muộn. |
| F5 | COD xóa các món đã đặt sau khi tạo đơn thành công. |
| F6 | Thanh toán trước chỉ xóa khi xác minh thành công. Xác định bản chụp/phiên bản dòng để giữ số lượng thêm sau. |
| F7 | VT02/VT05 tiếp nhận ở đúng CN, nhân viên kho xác nhận bàn giao vận chuyển. |
| F8 | Giảm tồn thực tế tại thời điểm xuất qua `sp_xuat_kho_don_hang`. |
| F9 | Khách hủy trước thực xuất theo điều kiện được chốt, qua `sp_huy_don_hang`. |
| F10 | Trả sau nhận là luồng riêng, VT05 cùng CN và VT06 duyệt. |
| F11 | Kho kiểm số nhận thực tế và số đủ điều kiện nhập lại qua `sp_xac_nhan_tra_hang`. |
| F12 | Đóng trang thanh toán chỉ chấm dứt tương tác. Xác minh trạng thái provider trước khi hủy và nhả giữ. |

Procedure kho là nơi thực hiện side effect tương ứng. Khi mở checkout/đơn ở lượt sau, cần thống nhất nguồn giá, voucher/phí, ranh giới nhiều đơn, đối soát và replay với Minh trước khi ghi thật. [Điểm chặn tích hợp](../../.agents/skills/pawnest-integration/references/business-gates.md)

## Bàn giao và cập nhật mô hình

Dùng tên chính thức trong [bàn giao đổi tên Backend](luong-naming-refactor.md). Các alias HTTP và lookup PHP đã bàn giao tiếp tục dùng được trong thời gian chuyển đổi.

- **Mỹ.** Dùng `Mac_Dinh` từ API và tải lại danh sách sau thay đổi. Màn thú cưng gọi `ngung-hoat-dong` và `khoi-phuc`, hiển thị xung đột 409 và tải lại. Màn hồ sơ dùng cùng ba trường trên Auth.
- **Định.** Màn tạo nhân viên bỏ hai input mật khẩu, chọn `delivery`. Khi `shown`, hiển thị một lần, không đưa vào log hoặc lưu phía trình duyệt. Khi `not_sent`, báo hồ sơ đã tạo và có thể dùng Quên mật khẩu khi dịch vụ gửi sẵn sàng. Thêm chuyển CN bằng `Ma_NV`. Hiển thị CCCD/lương trong chi tiết được cấp quyền. Màn khách nhận DTO theo role. Với sản phẩm/SKU, lưu giá dạng chuỗi, dùng `disposition` để phân biệt xóa/ẩn, và hiển thị lý do từ server khi 409.
- **Minh.** Tiếp tục dùng PDO của transaction cha, `timThuCungCuaKhachHang(..., true)` trước ghi chi tiết lịch, `timHoSoNhanVien(..., true)` khi giao việc, `timHoSoKhachHang(PDO, ...)` để xác định khách theo CN, và `timSanPhamTheoMa/timSkuSanPham` để kiểm trạng thái trước ghi kho. Rà thứ tự khóa khi nối consumer kho với giao dịch quản trị. Duyệt audit, timestamp, tọa độ, chính sách tạo kho mới/backfill và các điều kiện chưa chốt.
- **Upload chung, đề xuất để chốt INT-09.** Dùng multipart với một trường file, Session và CSRF. Kiểm chủ thú hoặc VT06 đối với sản phẩm/SKU, kiểm MIME bằng nội dung, giới hạn byte và pixel, tạo tên ngẫu nhiên phía server và đưa file ra khỏi vùng thực thi. Chốt với Mỹ/Định cách phục vụ ảnh pet theo quyền đọc và ảnh Catalog công khai, nơi lưu bền vững khi deploy và quyền dùng FormData. Khi ghi DB thất bại, dọn file staging. API chỉ lưu đường dẫn Backend tạo, theo cột của `Thu_Cung`, `San_Pham` hoặc `Phien_Ban_SP`.
- **Use Case.** Sửa cấp tài khoản nhân viên theo hai kênh, quyền tự phục vụ sáu vai trò, B1/B4/B5, vòng đời thú cưng và Catalog quản trị, ghi E/F ở phần thiết kế tương lai.
- **Activity Diagram.** Thêm COMMIT trước nhánh gửi thư, trường hợp gửi lỗi sau tạo, nhánh kiểm việc trước chuyển CN, ba kết quả xóa thú và nhánh khôi phục, các điều kiện lưu lịch sử/xóa cứng/rollback và khởi tạo tồn theo kho.
- **ERD.** Trình bày audit với hai quan hệ tài khoản, timestamp địa chỉ, tọa độ cặp nullable và mối quan hệ `Kho`–`Phien_Ban_SP` qua `Ton_Kho` với khóa ghép. Đánh dấu các cột/bảng đề xuất riêng trong bản review schema.

## Nghiệm thu ngày 13/12/2026

HTTP chạy qua PHP 8.2.12 và MySQL 8.4.11 trên loopback, cổng riêng và thư mục dữ liệu tạm. Chọn DDL bảng cần thiết từ V3, SHA-256 nguồn `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`. Ca cạnh tranh dùng hai PHP server và hai phiên riêng. SMTP dùng STARTTLS/PHPMailer với relay thử trên loopback, địa chỉ `example.test`. Các ca có fixture hoặc trigger thử chỉ chạy trên DB biệt lập.

| Ca | Kết quả |
|---|---|
| Auth, quyền và credential stamp | PASS. Đủ sáu vai trò; khách chưa đăng nhập; VT06 thiếu hồ sơ; chặn trường đặc quyền; đồng bộ TK/KH và rollback khi trùng; phiên tự cập nhật còn dùng được; phiên nhân viên khác mất hiệu lực; đổi mật khẩu, HMAC reset và chặn replay. |
| Cấp tài khoản nhân viên | PASS. Hai mật khẩu ngẫu nhiên khác nhau, đăng nhập được, GET không lộ mật khẩu. SMTP thử xác minh tài khoản đã commit trước lúc SMTP kết nối, kiểm link trong HTML và AltBody, claims 900 giây, đặt mật khẩu mới và chống replay. Khi thiếu cấu hình gửi, trả 201 `not_sent`; thử tạo lại cùng email nhận 409. |
| Nhân viên và khách vận hành | PASS. CCCD/lương trong chi tiết đúng quyền. Từ chối cập nhật CCCD. Chuyển CN chỉ VT06, chặn NV còn việc và VT05. Sau chuyển đi rồi chuyển về, cookie gốc chưa sử dụng và link HMAC cũ đều bị từ chối. Khóa rồi mở nhân viên cũng từ chối cookie gốc chưa sử dụng. Tạo khách offline, kiểm CSRF, quyền CN, 409 khi đổi liên hệ khách online và lưu đúng hồ sơ. |
| Địa chỉ và thú cưng | PASS. Hai create địa chỉ đồng thời chỉ tạo một mặc định. Khi xóa mặc định, kiểm hành vi C2 hiện tại. Thú chưa có lịch xóa cứng, còn Grooming/lưu trú/phân công bị chặn, lịch đóng thì ẩn, khôi phục giữ lịch sử. Kiểm ID khác chủ, CSRF và ca hồ sơ ẩn còn lịch mở bị loại khỏi danh sách khôi phục. |
| Quản trị Catalog | PASS. CRUD danh mục/sản phẩm/SKU, quyền VT06, giá DECIMAL chính xác, hai tạo biến thể đồng thời nhận 201 và 409, tồn bằng 0 ở hai kho, thiếu điều kiện kho rollback, chặn tồn/phiếu nhập/trả hàng đang mở/định mức dịch vụ, giữ chứng từ và giá vốn. Trigger thử buộc rollback sau khi đã xóa dòng giỏ/tồn. Kiểm ẩn/khôi phục qua Catalog công khai. |
| Gmail thật, Postman thủ công và UI | NOT TESTED trong đợt này. Kết quả Gmail/Postman do Lương đã báo trước nằm trong tài liệu vận hành Auth. |
| Audit, khóa khách, nghỉ việc, tự chọn địa chỉ cập nhật gần nhất | BLOCKED. Ca đọc/ghi được đánh dấu thay thế sau khi schema và hành vi được duyệt. |
| Upload, consumer booking đồng thời với thao tác xóa thú, tích hợp ghi kho và chính sách kho mới | NOT TESTED. Đã kiểm cạnh tranh trong API địa chỉ và Catalog. Kiểm thử tích hợp giữa nghiệp vụ cần consumer của Minh. |
