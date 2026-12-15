# Nghiệm thu Backend Skill PawNest 1.0.1 · Phía Lương

## 1. Phiên bản, nguồn và phạm vi

| Mục | Kết quả |
|---|---|
| Gói | `BanGiao/PawNest-Backend-Skill-1.0.1.zip`, Skill `pawnest-development` 1.0.1, ngày 11/12/2026. CRC và 40/40 SHA-256 payload trong manifest khớp. |
| Baseline | Skill chỉ định `main@839d2ca642497b05ffb2e4d381a5cf2a52b1353a`. HEAD của checkout `luong` và ref cục bộ `origin/main` khớp commit này. `main` local vẫn ở `344b13f`, chậm một commit. Dùng commit để đối chiếu, giữ checkout hiện tại. |
| Workspace lúc bắt đầu | Các file tracked khớp HEAD. ZIP Skill là đầu vào untracked. Skill ở working tree vẫn là `0.1.0-draft`. Nguồn nghiệm thu là nội dung lúc đọc trực tiếp từ ZIP 1.0.1. |
| Bảng phân công | `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, sheet `Kế hoạch`, các hàng 2–73 phân công và 75–95 kế hoạch/bàn giao. Đọc trực tiếp XLSX ở chế độ chỉ đọc. |
| Kiểm tra lần này | Đã kiểm ZIP/manifest, đối chiếu 11 file PHP/JS/SQL trọng yếu với `git show 839d2ca:<path>`, lint 7 file PHP và đọc constraint/routine để kiểm hợp đồng. Chưa chạy Auth qua HTTP, Service, SQL hoặc DB live trong lượt nghiệm thu. Test Auth lịch sử có ghi trong bản review Lương, có phạm vi riêng. |

Các nguồn mã kiểm tra chính là `Config/database.php`, `app/Core/Auth.php`, `app/Models/TaiKhoan.php`, `app/Controllers/AuthController.php`, `public/api/auth.php`, `public/index.php`, `routes/web.php`, `public/js/{Chung,XacThuc}.js` và `database/{01_Tables,04_Procedures}.sql`. Hợp đồng đối chiếu là các reference `integration-contract.md`, `service-contract.md`, `transaction.md`, `pending-decisions.md`, `responsibilities.md` và `file-ownership.md` trong ZIP.

## 2. Kết luận nghiệm thu và quy chuẩn đã đồng ý

**Kiến trúc nền và quy tắc kho chi nhánh: ACCEPTED phía Lương.** Thiết kế Skill 1.0.1 phù hợp để dùng chung trên source Lương. **Shared Service Contract: chấp thuận từng method theo bảng.** Những dòng CHANGE_REQUIRED/DISCUSS cần Minh và Lương chốt trước khi nối luồng phụ thuộc. Chấp thuận chữ ký không đồng nghĩa có implementation hoặc đã test. Excel đã được đối chiếu để xác định owner và thứ tự, chưa dùng các mốc lịch làm bằng chứng hoàn thành.

| Phần | Phương án chấp thuận và bằng chứng |
|---|---|
| MVC/PDO | Giữ PHP thuần, Controller điều phối và validate, Model dùng prepared SQL. `Config/database.php:4` có duy nhất `database(): PDO`, cache một instance, utf8mb4, native prepares và PDO exception. `TaiKhoan.php:3` nạp Config gốc. Đề xuất chuyển vị trí PDO trong review cũ được thay bằng nền 839d2ca. Ignore hiện khớp `Config/database.local.php`. |
| Auth/Session/CSRF | Giữ các hàm toàn cục ở `app/Core/Auth.php:7–85`, credential stamp và chữ ký hai tham số của `accountById` tại `app/Models/TaiKhoan.php:5`. Auth phải ghép đúng nhóm Model/Controller/API. Role trước scope; actor, chi nhánh và chủ sở hữu lấy từ phiên và DB. |
| Router/API | `public/index.php:276,313–329` đang dùng whitelist nội bộ và guard tài khoản VT01. `routes/web.php` là bản route map chưa được nạp. Giữ nền đó. `public/api/auth.php:13–72` xử lý 6 action, method/CSRF, envelope JSON và lỗi chung. |
| Database/Reset | DDL hiện ở `database/`. HMAC trong `AuthController.php:85–209` và UPDATE có điều kiện trong Model dùng schema gốc. Hai cột lưu token cũ không cần trong hợp đồng. Chưa đối chiếu schema live hai máy ở đợt này. |
| Viết Service | Chấp thuận hướng dùng `__construct(PDO $pdo)` cho lớp nghiệp vụ mới, cùng instance xuyên suốt một use case, method tiếng Việt không dấu theo bảng. Giữ API hàm của Core và Auth. Một nguồn hợp đồng, một owner cho mỗi lõi. Namespace và cách nạp file cần xác nhận khi tạo lớp đầu tiên. |
| Transaction | Caller điều phối ghi sở hữu begin/commit/rollback và cùng PDO. Delegate không tự commit/rollback. CALL theo hướng dẫn READ COMMITTED trước begin, đóng cursor rồi chạy truy vấn tiếp. Đăng ký là ngoại lệ hiện có, `createCustomerAccount()` tự sở hữu transaction hai INSERT. Tách I/O thanh toán khỏi transaction và không lặp side effect của SP. |

Hai lệch vận hành cần bàn giao FE là form đăng ký đang thiếu `password_confirmation` ở `XacThuc.js:13–28`, và UI quên/reset chưa nối. Login email legacy còn hoạt động theo code. Đây là vướng mắc của UI Auth, không ngăn việc lập trình Model và Service độc lập.

Excel hàng 6 giao thêm sửa hồ sơ và đổi mật khẩu bằng mật khẩu cũ. Sáu action hiện tại chỉ có xem danh tính và reset qua email tương ứng với phần tài khoản đó. Cần contract riêng khi triển khai hai thao tác mới. Hàng 9 yêu cầu bảo vệ layout và endpoint nội bộ. Dùng guard hiện có và thêm kiểm quyền tại route nghiệp vụ khi được giao, tránh tạo cơ chế Auth thứ hai chỉ để khớp tên Middleware trong kế hoạch.

## 3. Quy tắc kho chi nhánh và tác động

**BE-STOCK-BRANCH: Minh đã xác nhận trong Skill, phía Lương đồng ý trong lượt này.** Mỗi chi nhánh có một kho, hệ thống không có kho tổng và không điều chuyển giữa kho. Khách chọn chi nhánh khi mua online. FE hiển thị đúng số lượng khả dụng do BE trả cho cặp SKU/chi nhánh. Kết quả chốt thuộc BE tại thời điểm đặt hàng, sau khi kiểm tra dưới khóa theo use case.

Căn cứ SQL là `Kho.Ma_CN NOT NULL UNIQUE` và FK Chi_Nhanh, PK `Ton_Kho(Ma_Kho, Ma_SKU)` và generated `SL_Kha_Dung = SL_Ton_Thuc_Te - SL_Giu_Cho` trong 01. UNIQUE thực thi **tối đa một kho** trên một chi nhánh. Quy tắc *mỗi chi nhánh phải có kho* cần được giữ ở bước tạo chi nhánh và kho trong cùng giao dịch, vì FK một chiều không bắt buộc chi nhánh luôn có dòng Kho.

| Phân hệ | Hệ quả khi triển khai |
|---|---|
| Sản phẩm / SKU | Catalog dùng SKU chung. Đọc tồn bằng Ma_CN được validate và SKU. FE nhận số khả dụng riêng, không cộng các kho, không nhận Gia_Von_Binh_Quan. Chốt row thiếu, kho ngừng hoạt động, giá trị 0 và kiểu dữ liệu wire. |
| Giỏ hàng | PK của CT_Gio_Hang gồm Ma_GH, Ma_SKU, Ma_CN, có khả năng chứa nhiều chi nhánh. Đây chưa là policy. Không khóa tồn chỉ từ SELECT hiển thị hoặc thao tác lưu giỏ. Khi đổi chi nhánh, tải lại giá trị tồn và không áp response cũ. |
| Đơn online | Don_Hang có một Ma_CN, các line dùng snapshot SKU/số lượng/giá. Chỉ giữ tồn tại kho của đơn. Recheck khả dụng trong transaction, xác định nhánh mất tồn và 409. Hạn giỏ `evt_don_dep_gio_hang` chỉ xóa dòng giỏ, không giải phóng reservation của đơn. |
| POS | Kho ứng với chi nhánh giao dịch. Vai trò và chi nhánh actor phải kiểm ở server. SQL có kênh POS và loại POS_OUT nhưng SP giữ, xuất, hủy đơn hiện lọc Trực Tuyến. Chờ workflow POS, audit, giá vốn và thanh toán trước khi nối. |
| Trả hàng | SP tra kho theo Ma_CN của đơn gốc. Nhận lại theo chứng từ, chỉ nhập phần đủ điều kiện. Chính sách người/chi nhánh được tiếp nhận và hoàn tiền còn mở. Không dùng trả hàng như một cơ chế chuyển kho. |

## 4. Nghiệm thu từng Shared Service Contract

**Trạng thái độc lập:** Các class Service PHP trong ZIP đang **NOT_IMPLEMENTED / NOT_TESTED** tại nguồn. Ba method Auth có code và test lịch sử ở bản review Lương. Lượt này chỉ kiểm signature/source/lint, không gán test runtime mới. ACCEPTED chỉ áp dụng cho phạm vi ghi trên từng dòng. CHANGE_REQUIRED đưa ra thay đổi cụ thể. DISCUSS giữ quyết định nghiệp vụ mở. NOT_REQUIRED loại khỏi API dùng chung tối thiểu.

**Tổng hợp 46 phương thức trong ZIP:** 21 ACCEPTED, 4 CHANGE_REQUIRED, 6 DISCUSS, 15 NOT_REQUIRED. Bốn giao diện thấy thêm từ Excel được ghi riêng ở mục 4.4.

**Quy ước dùng cho từng method dưới đây.** ID là string. Số lượng dòng bán là int dương vì CT_Don_Hang/CT_Gio_Hang dùng INT UNSIGNED. Số lượng kho và tiền là DECIMAL string, lần lượt tối đa 3 và 2 chữ số lẻ theo cột liên quan. Các lookup dùng scope do caller đặt. `null` là thiếu bản ghi trong phạm vi, danh sách `[]` là nguồn hợp lệ chưa có dòng. `R` là đọc, không ghi và không tự mở transaction. `W` là ghi với cùng PDO và transaction caller. Điều kiện tham số sai đề xuất InvalidArgumentException. Lỗi nghiệp vụ dùng DomainException có mã ổn định do hai bên chốt. Ánh xạ SIGNAL 45000 tại tầng Service và rollback ở orchestrator. PDOException kỹ thuật truyền lên, endpoint giữ lỗi chung và dữ liệu log an toàn. Với gateway, lỗi transport/timeout đi theo luồng đối soát, không tự suy thành công. Những tên exception/mã này là đề xuất nghiệm thu, chưa có lớp mới.

### 4.1 Minh cung cấp cho Lương

| Service và chữ ký trong 1.0.1 | Kết luận | Điều kiện, dữ liệu, dependency và transaction |
|---|---|---|
| KhoService `tonKho(string $branchId, string $sku): ?array` | ACCEPTED | R. Kho.Ma_CN, Ton_Kho theo Ma_Kho/Ma_SKU. Row nội bộ Ma_Kho, Ma_SKU và số thực tế, giữ, khả dụng, giá vốn dạng string. Validate kho/chi nhánh trước gọi. FE dùng DTO riêng, bỏ giá vốn. |
| KhoService `duTon(string $branchId, string $sku, string $quantity): bool` | ACCEPTED | R. Validate decimal dương ≤3 chữ số lẻ, caller bán chuyển int hợp lệ thành chuỗi. False khi row hợp lệ thiếu số lượng hoặc không có tồn. Dùng tư vấn, thao tác giữ phải kiểm lại dưới khóa. |
| KhoService `giuDonHang(string $orderId, ?string $employeeId): void` | DISCUSS | W, Lương bắt đầu checkout. `sp_giu_cho_don_hang` yêu cầu online Chờ Thanh Toán/Chờ Xử Lý, đã có line. Ghi ORDER_HOLD và tăng SL_Giu_Cho. Chốt thời điểm, hết hạn, actor null hay NV và replay. Không gọi lặp trên đơn đã giữ. |
| KhoService `huyDonVaGiaiPhongTon(string $orderId, ?string $employeeId): void` | DISCUSS | W, Lương điều phối. `sp_huy_don_hang` cần đơn online chưa xuất và dòng đã giữ. Ghi ORDER_RELEASE, giảm giữ và đổi Đã Hủy, một thao tác. Chốt ai được hủy, đơn chưa giữ và đơn đã ghi nhận tiền. |
| KhoService `xuatDonHang(string $orderId, string $employeeId): void` | ACCEPTED | W, Lương điều phối. NV cùng chi nhánh có quyền. SP chỉ online Đang Chuẩn Bị, kiểm giữ, ghi giá vốn snapshot, trừ thực tế/giữ và đổi Đang Giao. Không tái dùng cho POS hoặc cập nhật trạng thái thêm lần nữa. |
| KhoService `nhanTraHang(string $returnId, string $employeeId): void` | CHANGE_REQUIRED | Giữ chữ ký. W, caller trả hàng khóa chứng từ, chỉ CALL `sp_xac_nhan_tra_hang` khi phiếu Đã Duyệt, có SL_Thuc_Nhan/SL_Nhap_Lai, actor hợp quyền. Chốt **SP là nơi duy nhất tính RETURN_IN**, vì đã lấy Gia_Von_Khi_Ban và cập nhật bình quân ở 04:83–91. README SQL bảo BE tính trước nên không thể áp cả hai. Đổi Đã Nhận Hàng trong SP; hoàn tiền riêng. |
| KhoService `giaVon(string $branchId, string $sku): ?string` | NOT_REQUIRED | R nếu sau này có consumer chuyên biệt. Trường giá vốn đã có trong tonKho, snapshot giá vốn khi xuất do SP ghi. Không công khai qua API catalog. |
| HoaDonService `lapDonHang(string $invoiceId, string $orderId): void` | ACCEPTED | W. `sp_lap_hoa_don_don_hang` cần đơn Hoàn Thành. Tạo Hoa_Don, CTHD và phát hành từ snapshot, phí giao và giảm. Ma_DH UNIQUE. Caller quyết thời điểm gọi, kiểm replay theo nguồn, không ghi lại line. |
| HoaDonService `lapDatLich(string $invoiceId, string $bookingId): void` | ACCEPTED | W. Caller đặt lịch Minh. `sp_lap_hoa_don_dat_lich` chỉ lịch đủ trạng thái, các chi tiết đã hoàn thành/hủy và không còn phụ thu Chờ Xác Nhận. Tạo dòng và phát hành. Ma_DL UNIQUE. Xem lại snapshot và replay trước gọi. |
| HoaDonService `layHoaDon(string $invoiceId): ?array` | ACCEPTED | R. Kiểm Ma_DH/Ma_DL qua owner/branch trước đọc. Ma_HD, hai mã nguồn nullable, Tong_Tien/Giam_Gia string, Trang_Thai; null nếu vắng. |
| HoaDonService `chiTiet(string $invoiceId): array` | ACCEPTED | R. Caller phải đọc và kiểm quyền hóa đơn trước. CTHD list: Ten_Khoan_Thu, So_Luong decimal string, Don_Gia/Thanh_Tien string, Loai_Khoan_Thu; [] nếu nguồn hợp lệ chưa có dòng. |
| ThanhToanService `taoYeuCau(array $input, string $requestKey): array` | CHANGE_REQUIRED | Giữ chữ ký. Chốt DTO bắt buộc `sourceType: DH\|DL\|QG`, `sourceId: string`, `loaiGiaoDich`, `phuongThuc` theo ENUM, `soTien: decimal-string`, `employeeId: ?string` do server cấp. W tạo Chờ Xác Nhận. Chuẩn hóa output Ma_TT, Loai_GD, Trang_Thai, So_Tien, Ma_Tham_Chieu_GD nullable. Cùng key/cùng nội dung trả cùng giao dịch; khác nội dung từ chối xung đột. Chuyển I/O gateway ra sau commit. |
| ThanhToanService `ghiNhan(string $paymentId, string $gateway, string $reference, string $paidAmount, ?string $employeeId): array` | CHANGE_REQUIRED | W do Minh điều phối callback. Chốt input chỉ từ kết quả đã xác thực provider hoặc workflow đối soát thật. Ràng buộc nguồn/số tiền và kiểm cặp gateway/reference + trạng thái dưới khóa; gọi lặp không cộng tiền. Dùng DTO như taoYeuCau, policy callback trễ/cần hoàn còn DISCUSS. |
| ThanhToanService `datCoc(string $bookingId, string $amount, string $method, string $requestKey): array` | DISCUSS | W theo taoYeuCau với nguồn DL và Đặt Cọc, trả DTO yêu cầu chờ. Chốt tỷ lệ/mức, hạn, phương thức, số tiền còn lại và khi nào đủ cọc để xác nhận lịch. Facade chỉ có ích nếu đóng gói chính sách đó. |
| ThanhToanService `kiemTra(string $paymentId): ?array` | ACCEPTED | R. Thanh_Toan theo Ma_TT sau check scope qua nguồn. Trả Ma_TT, nguồn, Loai_GD, Trang_Thai, So_Tien, reference nullable. Đọc trạng thái đã lưu, không xác nhận thanh toán bên ngoài. |
| ThanhToanService `conLai(string $sourceType, string $sourceId): string` | DISCUSS | R. Đề xuất DH/DL, số tiền từ nguồn và các giao dịch hợp lệ. Chốt cọc, hoàn, thanh toán trễ, QG và nguồn không tồn tại. Đề xuất trả `?string` khi thiếu nguồn hoặc ném lỗi nghiệp vụ đã chốt, không dùng '0' để báo thiếu. |
| ThanhToanService `hoanTien(string $originalPaymentId, ?string $returnId, string $amount, string $requestKey): array` | DISCUSS | W khi ghi yêu cầu/kết quả, I/O ngoài khóa. Ma_TT_Goc bắt buộc, Ma_TH có thể null theo use case. Chốt mức còn được hoàn, nhiều lần hoàn, trạng thái phiếu trả, gateway và đối soát. DTO Ma_TT, Ma_TT_Goc, Trang_Thai, So_Tien. Không hoàn thật chỉ vì rollback SQL. |
| VoucherService `kiemTra(string $code, ?string $customerId, string $scope, string $channel, string $subtotal, string $shipping): array` | CHANGE_REQUIRED | W theo transaction tạo đơn/lịch, dù chủ yếu là đọc vì `sp_kiem_tra_voucher` khóa voucher. Giữ sáu input, chốt output duy nhất `{Ma_Voucher: string, Pham_Vi_Ap_Dung: string, Giam: decimal-string}` cho consumer; OUT giam phải đọc trên cùng PDO sau CALL. Kiểm phạm vi, kênh, hạn, ngưỡng/lượt và guest limits. Chốt phân bổ/hủy trước ghi nghiệp vụ, không tạo bảng usage. |

### 4.2 Lương cung cấp cho Minh

| Service và chữ ký trong 1.0.1 | Kết luận | Điều kiện, dữ liệu, dependency và transaction |
|---|---|---|
| KhachHangService `lay(string $customerId): ?array` | ACCEPTED | R. Khach_Hang: Ma_KH, Ma_TK nullable, Ho_Ten, Email nullable, SDT nullable. Áp scope. Consumer booking không dùng Ma_TK thay Ma_KH. |
| ThuCungService `lay(string $petId): ?array` | ACCEPTED | R. Thu_Cung: Ma_TC, Ma_KH, Ten_TC, Loai, Can_Nang_Kg nullable decimal string, Dang_Hoat_Dong bool. Chỉ trả trường cần cho tiếp nhận. |
| ThuCungService `thuocKhach(string $petId, string $customerId): bool` | ACCEPTED | R. False nếu sai Ma_KH, không có hoặc không hoạt động theo hợp đồng. Caller booking kiểm lại trong transaction khi ghi. |
| NhanVienService `lay(string $employeeId): ?array` | ACCEPTED | R. Nhan_Vien: Ma_NV, Ma_TK, Ma_CN nullable, Trang_Thai. Bỏ lương và CCCD khỏi DTO phân công. |
| NhanVienService `thuocChiNhanh(string $employeeId, string $branchId): bool` | ACCEPTED | R. Đúng Ma_CN và Đang Làm Việc. False khi null/nghỉ/khác CN. Caller kiểm vai trò và lịch nhận việc riêng. |
| SanPhamService `lay(string $productId): ?array` | ACCEPTED | R. San_Pham: Ma_SP, Ten_SP, Trang_Thai, mô tả tùy consumer. Lấy dữ liệu nhãn và trạng thái cho kho/báo cáo. |
| SanPhamService `laySku(string $sku): ?array` | ACCEPTED | R. Phien_Ban_SP: Ma_SKU, Ma_SP, Ten_Phan_Loai, Gia_Ban decimal string, Trang_Thai. Kho tra SKU từ DB; gắn Ma_CN khi đọc tồn. |
| SanPhamService `skuHoatDong(string $sku): bool` | ACCEPTED | R. Phục vụ quyết định đang bán, kiểm trạng thái cả cha và SKU. Chính sách nhận hàng/trả hàng cho SKU ngừng bán kiểm theo use case riêng; không dùng false để xoá lịch sử tồn. |
| DonHangService `lay(string $orderId): ?array` | ACCEPTED | R. Don_Hang gồm Ma_DH, Ma_KH nullable với POS, Ma_CN, Kenh_Ban, Trang_Thai, và snapshot Tien_Hang/Phi_Giao/Giam_Tien_Hang/Giam_Phi_Giao/Tong_Tien dạng decimal string. Kiểm scope. |
| DonHangService `chiTiet(string $orderId): array` | ACCEPTED | R. CT_Don_Hang gồm Ma_CT_DH string, Ma_SKU, Ten_Hang_Khi_Dat, So_Luong int, Don_Gia_Khi_Dat/Tien_Giam_Phan_Bo decimal string, Gia_Von_Khi_Ban nullable. Hóa đơn dùng snapshot, không lấy giá catalog mới. Check nguồn trước đọc. |
| Auth `requireLogin(): array` | ACCEPTED | IMPLEMENTED. R. Hồ sơ Ma_TK, Ma_VT và Ma_KH/Ma_NV/Ma_CN nullable theo vai trò. AuthError 401; session/DB lỗi truyền lên. |
| Auth `requireRole(array $roles): array` | ACCEPTED | IMPLEMENTED. R. Nhận danh sách vai trò từ server, trả hồ sơ. AuthError 401/403. |
| Auth `requireDataScope(?string $customerId, ?string $branchId): void` | ACCEPTED | IMPLEMENTED. R. Chạy sau requireRole, so với bản ghi thật; VT01 theo khách, VT02–VT05 theo CN, VT06 qua scope khi role cho phép. AuthError 401/403. |

### 4.3 Method bổ sung từ Skill Minh cũ

NOT_REQUIRED nghĩa là chưa cần xuất thành hợp đồng giữa hai Backend trong đợt này. Logic nội bộ có thể dùng trong đúng Service owner nếu consumer phát sinh. Quy ước kiểu/lỗi kế thừa mục 4.

| Chủ triển khai và chữ ký | Kết luận | Điều kiện và cách dùng thay thế |
|---|---|---|
| Minh · KhoService `ghiBienDong(string $warehouseId, string $skuId, string $physicalDelta, string $heldDelta, string $kind, string $documentId, string $employeeId): void` | NOT_REQUIRED | W nội bộ qua `sp_bien_dong_ton` trong use case chứng từ. Caller thương mại dùng method theo chứng từ thay vì tự phát loại biến động. |
| Minh · HoaDonService `tongPhuThu(string $bookingId): string` | NOT_REQUIRED | R nội bộ, chỉ phụ thu Đã Xác Nhận. Bill dùng tổng/dòng từ nguồn hóa đơn. |
| Minh · HoaDonService `tongGiamGia(string $sourceType, string $sourceId): string` | NOT_REQUIRED | R nội bộ. Dùng Giam_Gia của hóa đơn, không đọc bảng tùy input. |
| Minh · HoaDonService `duLieuInBill(string $invoiceId): ?array` | NOT_REQUIRED | Excel giao API in bill cho Minh. Dùng layHoaDon/chiTiet và số dư tài chính trong endpoint của Minh. Chưa cần facade liên Backend. |
| Minh · ThanhToanService `theoRequestKey(string $requestKey): ?array` | NOT_REQUIRED | R nội bộ của idempotency trong thao tác ghi, so actor, nguồn và payload. Không cấp lookup rộng theo key. |
| Minh · VoucherService `dungPhamVi(string $code, string $scope): bool` | NOT_REQUIRED | R nếu cần nội bộ. kiemTra là điểm chốt phạm vi. |
| Minh · VoucherService `conHan(string $code, string $at): bool` | NOT_REQUIRED | R tư vấn. Dùng kiemTra kiểm hạn theo DB tại lúc ghi. |
| Minh · VoucherService `conLuot(string $code, ?string $customerId): bool` | NOT_REQUIRED | R tư vấn. Kiểm khóa voucher khi ghi, tránh kết luận chính thức từ lần đọc riêng. |
| Minh · VoucherService `tinhGiam(string $subtotal, string $value, bool $percent, ?string $maximum): string` | NOT_REQUIRED | Hàm tính nội bộ/SQL `fn_tinh_tien_giam`, không cần API thanh toán riêng. |
| Minh · VoucherService `ghiNhanSuDung(string $sourceType, string $sourceId, string $code): void` | NOT_REQUIRED | W của transaction tạo đơn/lịch. Số lượt tính từ Ma_Voucher trên nguồn, không tạo cơ chế ghi thứ hai. |
| Minh · VoucherService `xuLyHuy(string $sourceType, string $sourceId): void` | DISCUSS | SQL đã loại đơn hủy/lịch hủy hoặc từ chối khỏi số lượt. Chốt chính sách hoàn lượt trước khi quyết định cần write bổ sung hay chỉ dùng trạng thái nguồn. |
| Lương · NhanVienService `dangLamViec(string $employeeId): bool` | NOT_REQUIRED | R. Có thể dùng Trang_Thai từ lay hoặc thuocChiNhanh, tránh lặp query. |
| Lương · SanPhamService `skuTonTai(string $skuId): bool` | NOT_REQUIRED | R. Dùng kết quả null từ laySku. |
| Lương · DonHangService `duLieuLapHoaDon(string $orderId): ?array` | NOT_REQUIRED | R. lay/chiTiet và SP lập hóa đơn đọc snapshot đã đủ. |
| Lương · DonHangService `trangThai(string $orderId): ?string` | NOT_REQUIRED | R. Dùng Trang_Thai từ lay sau scope. |

### 4.4 Ranh giới cần bổ sung từ bảng phân công

Những dòng dưới đây là **DISCUSS / NOT_IMPLEMENTED / NOT_TESTED**. Đề xuất giao diện để chốt lúc có consumer, không coi là method đã có trong ZIP.

| Luồng và owner → consumer | Đề xuất tối thiểu, dependency, side effect và lỗi |
|---|---|
| Lịch sử dịch vụ thú cưng · Minh → Lương (hàng 8) | `DatLichService::lichSuTheoThuCung(string $petId, string $customerId, ?string $cursor, int $limit): array` · R, trả `{items: list, nextCursor: ?string}`. Lương kiểm chủ thú; Minh đọc Dat_Lich và các dòng phòng/dịch vụ thật, bind cả owner, kiểm range limit. Scope lỗi do caller áp AuthError, lỗi DB dùng quy ước chung. |
| Xuất POS · Minh → Lương (hàng 42) | `KhoService::xuatPOS(string $orderId, string $employeeId): void` · W, Lương điều phối đơn POS; Minh kiểm tồn dưới khóa, ghi POS_OUT và snapshot giá vốn đúng một lần nếu policy được duyệt. Chốt điểm chuyển trạng thái và quan hệ với ghi thanh toán/hóa đơn. |
| Xác nhận quyên góp · Minh → Lương (hàng 56–57) | `ThanhToanService::xacNhanQuyenGop(string $donationId, string $employeeId, string $paymentId, string $reference): void` · W, owner transaction còn chờ chốt sau đối soát. Map q/nv/tt/ref tới `sp_xac_nhan_quyen_gop`. SP ghi Thanh_Toan, đổi Quyen_Gop và tăng tổng chiến dịch. Không gọi thêm writer thanh toán. |
| Dữ liệu dashboard/báo cáo · Lương → Minh (hàng 59–61) | `DonHangService::demTheoChiNhanh(string $branchId, string $from, string $to): int` chỉ là proposal đọc R. Chốt khoảng ngày/timezone, tập trạng thái, lọc CN và dữ liệu trả hàng/quyên góp cần bổ sung. Không tái dùng DTO checkout để định nghĩa KPI. |

## 5. Phân công theo Excel và thứ tự dependency

Nguồn là sheet **Kế hoạch**, cột C chức năng, D–E Frontend, F–G Backend. Workbook ghi phân công và ngày làm là đề xuất (hàng 94). Các mốc dưới đây là mục tiêu bàn giao trong bảng, chưa xác nhận tính năng đã hoàn thành.

| Bên | Phần việc theo workbook | Việc có thể bắt đầu độc lập ở baseline hiện tại |
|---|---|---|
| Lương | Auth, tài khoản, địa chỉ, thú cưng và quyền nội bộ (4–12), danh mục/SKU và quản lý sản phẩm (14,16), giỏ/mua ngay/đơn và trạng thái giao (21–24,29–31,35,39,42,49), yêu cầu/duyệt trả (50–51), đơn vị nhận/chiến dịch/lượt góp (56–57), dữ liệu đơn, trả và quyên góp cho báo cáo (59,61). | Lookup khách, thú, nhân viên, sản phẩm/SKU; validation và CRUD đúng scope được giao; đơn/giỏ phía đọc với fixture trong test. Ba guard Auth dùng lại cho Minh. |
| Minh | Chi nhánh/kho và tồn SKU (13,15), grooming/phòng/giá/dịch vụ (17–20), booking và chăm sóc (25–28,34,36,43–47,52–53), lõi kho và routine (24,31,37–42,48,51), voucher/cọc/hóa đơn/thanh toán/hoàn tiền (23,29,31–33,42,51,54–55,58), đối soát quyên góp và dashboard/báo cáo (56–61). Hàng 83 ghi DB mẫu/PDO trong mốc nền, ownership DB/PDO còn đối chiếu theo Skill. | Chi nhánh + kho, tồn theo SKU/CN, nhập/kiểm kê/hao hụt, danh mục dịch vụ/phòng, availability đọc và báo cáo SQL. Booking có thể viết validation/quote phần độc lập trước khi nối Auth/thú/NV. |
| Mỹ / Định | Mỹ phụ trách Auth khách (4–8), catalog/tồn (14–15), giỏ/đơn/POS/kho/trả theo các hàng tương ứng. Định phụ trách layout nội bộ (9), CRUD admin (10–13,16,19–20), booking/chăm sóc (25–28,33–34,36,43–47,52–55), quyên góp/voucher (56–58). Các mốc đồng bộ và test 62–73 là cả nhóm. | Giao việc theo màn, xác nhận một editor cho mỗi file dùng chung. Excel chưa gán editor riêng cho trang nhận link reset, `Chung.js` hoặc layout chung. |

### Thứ tự ghép theo dependency

1. **Mốc 13/12 · nền và dữ liệu đọc.** Dùng Auth/PDO hiện có, chốt DTO lookup Lương → Minh và DTO tồn Minh → FE/Lương. Lương làm lookup/catalog theo schema. Minh làm chi nhánh/kho, tồn, grooming/phòng. `tonKho` và `duTon` có thể làm song song với catalog.
2. **Mốc 15/12 · checkout và booking.** Lương nối giỏ/mua ngay, tạo đơn. Minh cung cấp tồn/voucher và routine giữ; hai bên chốt transaction/replay trước khi bật ghi. Minh nối booking qua Ma_KH/quyền thú/NV của Lương, cùng PDO với voucher/phòng, rồi chốt cọc và callback.
3. **Mốc 17/12 · vận hành.** Ghép xuất/hủy, POS, trả hàng, hóa đơn và thanh toán một lần theo chứng từ. Chốt chính sách RETURN_IN và hoàn tiền trước wiring. Minh phát hành hóa đơn và tài chính; Lương cung cấp snapshot đơn và điều phối trạng thái. Quyên góp dùng đúng một đường đối soát/ghi tiền.
4. **Mốc 19/12 · nghiệm thu chung.** Theo hàng 62–73, thử sáu vai trò, scope, cạnh tranh tồn/phòng, rollback, replay, sổ kho và tiền trên DB thử. Các mốc kiểm tra/merge thử ở hàng 76–79 chỉ là lịch kế hoạch.

### File chung cần một editor mỗi đợt

- `Config/database.php`, cấu hình mẫu, `database/`: Minh điều phối theo Skill, Lương review khi tác động Model/Auth. `app/Core/Auth.php`, Controller, Model và API Auth do Lương phụ trách.
- `public/index.php`, `routes/web.php`, `.gitignore` và README: cả hai thống nhất editor theo task, tránh hai PR sửa cùng lúc.
- `public/js/Chung.js`, `ThanhToan.js`, layout, component, tài nguyên: chỉ định Mỹ hoặc Định theo đợt. Editor file khác với người phụ trách một màn hình.
- `AGENTS.md`, Skill và tài liệu API làm một nguồn. Minh điều phối, Lương review Backend, FE xác nhận các giao diện mình dùng. Excel ghi Minh duyệt PR khi bàn giao, chưa cấp quyền hợp nhất tự động.

## 6. Quyết định PENDING và blocker thực tế

| Việc cần xác nhận | Ai cần chốt | Ảnh hưởng |
|---|---|---|
| Chuẩn namespace/nạp file, DTO/error code và transaction boundary của Service ghi đầu tiên | Minh + Lương | Chặn ghép Service chưa thống nhất. Lookup đã ACCEPTED và logic độc lập có thể bắt đầu. |
| Giỏ nhiều chi nhánh, thời điểm/hạn giữ, hủy chưa giữ hoặc đã nhận tiền, idempotency key và retry | Minh + Lương, Mỹ nhận contract | Chặn checkout/hold/cancel thật. Excel hàng 21 đã nêu không giữ chỉ vì thêm giỏ. Event dọn giỏ không thay thế xử lý hết hạn reservation. |
| POS dùng kho chi nhánh nào theo actor, ghi POS_OUT, snapshot cost và transaction thanh toán/hóa đơn | Minh + Lương | Chặn POS ghi thật. SP online không cover POS. |
| Ai nhận hàng trả, chính sách thời hạn/số lượng, giá vốn khi RETURN_IN, luồng hoàn tiền | Minh + Lương | Chặn ghi trả/hoàn. SQL đã tính giá vốn bình quân, README hướng dẫn BE tính trước cần một quyết định rõ ràng. |
| Voucher phạm vi/phân bổ và khôi phục lượt; hóa đơn phát hành/replay; cọc, công nợ, refund, thanh toán trễ/đối soát; timezone/rounding | Minh + Lương | Chặn thao tác tài chính tương ứng. Các truy vấn đọc và UI mẫu đi song song. |
| Quyền CRUD vai trò/chi nhánh/chủ cụ thể, editor shared, form confirm, landing reset và cấu hình relay/HMAC thật | Minh + Lương + Mỹ/Định theo màn | Chặn route ghi hoặc UI tương ứng, không cản Model/guard độc lập. |

## 7. Đầu vào Integration Skill

- **API/JSON:** Một inventory gắn method, endpoint, quyền, owner, DTO, nullable, status và ca test. Giữ `success/message/data/csrf_token` của Auth và 400 hiện hành. Chốt riêng field errors/422, lỗi tồn/chi nhánh, lỗi nghiệp vụ và filter/pagination, không coi proposal là API.
- **AJAX:** Tái sử dụng `P.api()` cùng origin, JSON và Error.status. Helper hiện chỉ cập nhật CSRF khi thành công. Với bootstrap `me` 401, thống nhất cách lấy token hoặc dùng bootstrap layout. Chốt xử lý 401/403, network/parse, loading, retry và response cũ khi đổi SKU/CN. FormData/abort cần contract khi có consumer.
- **Session/validation:** Cookie và X-CSRF-Token, rotate sau login, logout/expired session, confirm của đăng ký và link reset fragment. FE validate để hỗ trợ nhập, BE validate lại kiểu/phạm vi/trạng thái. Số lượng tồn nhận từ BE theo SKU/CN, giữ chính xác DECIMAL và chọn format VND/ngày giờ.
- **Phân quyền/bàn giao:** Role trước scope; FE ẩn thao tác để dễ dùng, kiểm quyền thật ở BE. Mỗi bàn giao ghi branch/commit, route/View/JS, API thật hoặc mock, payload/error, test, dependency, owner, editor và lỗi mở theo hàng 90–92. Kiểm thử trực tiếp sáu vai trò, tranh chấp hàng/phòng và request lặp trước tích hợp.
