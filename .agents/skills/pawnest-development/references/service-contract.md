# Service Contract liên phân hệ — đề xuất để review

Các class nghiệp vụ đề xuất bên dưới giữ trạng thái **PROPOSED / NOT_IMPLEMENTED / NOT_TESTED**. Thư mục `app/Services/` hiện có `GuiMailDatLaiMatKhau.php`, cung cấp các hàm gửi thư, theo [hợp đồng nền](integration-contract.md#model-controller-và-service-mail). Chữ ký lookup đang có được liệt kê riêng. Namespace, cơ chế autoload ứng dụng và DTO của class đề xuất còn chờ thống nhất.

Bảng [nghiệm thu phía Lương](../../../../docs/integration/luong-review/luong-backend-skill-acceptance.md) phân loại 21 ACCEPTED, 4 CHANGE_REQUIRED, 6 DISCUSS, 15 NOT_REQUIRED. Chữ ký chấp thuận phía Lương vẫn cần owner/consumer xác nhận khi nối; CHANGE_REQUIRED là đề xuất đổi, DISCUSS chưa chốt. Áp dụng kết quả nghiệm thu trong phạm vi người xác nhận đã ghi.

## Helper PHP đang chạy

| Provider | Chữ ký | Consumer và điều kiện |
| --- | --- | --- |
| Lương, Core | `yeuCauDangNhap(): array`, `yeuCauVaiTro(array $roles): array`, `yeuCauVaiTroNhanVien(array $roles): array`, `kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void` | Minh/Lương dùng cho action, router và scope. Tra [hợp đồng PHP](integration-contract.md#pdo-và-core-xác-thực). |
| Lương, khách/thú/nhân viên | `timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null, bool $lock = false): ?array`, `timThuCungCuaKhachHang(string $maKH, string $maTC, bool $lock = false): ?array`, `timHoSoNhanVien(string $maNV, bool $lock = false, bool $sensitive = false): ?array` | Tra bản ghi phục vụ caller. Caller áp quyền action và scope. Kiểm trạng thái, trường nhạy cảm và yêu cầu khóa theo hợp đồng. |
| Lương, sản phẩm/SKU | `timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false): ?array`, `timSkuSanPham(PDO $pdo, string $id, bool $lock = false): ?array` | Minh đọc mã và trạng thái hàng, kiểm điều kiện theo luồng kho/dịch vụ. |
| Minh, chi nhánh và tồn | `layKhoTheoChiNhanh(string $maCN, ?PDO $pdo = null, bool $khoa = false): ?array`, `laySoLuongKhaDung(string $maSKU, string $maCN, ?PDO $pdo = null): string`, `kiemTraDuTonKho(string $maSKU, string $maCN, int|string $soLuong, ?PDO $pdo = null): bool` | Lương cấp mã đã xác minh và truyền cùng PDO khi có transaction. Tồn theo cặp SKU/CN. Tra [F14](../../../../docs/backend/F14.md). |
| Minh, Grooming và lưu trú | `layThongTinDichVu(string $maDV, ?PDO $pdo = null, bool $lock = false): array`, `kiemTraDichVuTaiChiNhanh(string $maDV, string $maCN, ?PDO $pdo = null): bool`, `layThongTinLoaiPhong(string $id, ?PDO $pdo = null, bool $lock = false): array`, `layGiaTheoGio(string $id, ?PDO $pdo = null): array` | Caller lấy danh tính/chủ thú và kiểm scope trước khi dùng. Tra [Grooming](../../../../docs/backend/F16_F18.md) và [lưu trú](../../../../docs/backend/F17_F19_Shared_Contract_Luong.md) cho DTO, khóa và giới hạn. |

## Quy ước hợp đồng đề xuất

- Mỗi Service có `__construct(PDO $pdo)` và dùng đúng instance do caller cấp. Service ghi nhận nghiệp vụ không tự bắt đầu, commit hoặc rollback transaction của caller. Trước procedure ghi, bên điều phối mở transaction READ COMMITTED, khóa chứng từ theo use case và đóng cursor sau CALL. Các method đọc không tự mở transaction.
- ID dùng string. Ma_KH/Ma_NV/Ma_CN nullable theo SQL và use case. Số lượng bán nguyên dùng int trong dòng đơn. Tồn, hao hụt, gia số kho dùng DECIMAL(16,3) biểu diễn string. Số tiền/giá vốn dùng DECIMAL string. Các giá trị trả về dưới đây chọn cột rõ ràng, tránh xuất nguyên record chứa dữ liệu thừa.
- `?array` trả null khi tài nguyên vắng mặt trong scope đã áp. `array` dạng danh sách trả [] nếu nguồn hợp lệ mà không có dòng. Caller tách kiểm quyền trước truy vấn. Trường hợp không đủ điều kiện là lỗi nghiệp vụ cần class/mã do hai bên chốt. PDOException/lỗi transport truyền lên để caller rollback hoặc xử lý đối soát. Map SIGNAL 45000 sang lỗi nghiệp vụ có kiểm soát, không chuyển câu SQL/message kỹ thuật trực tiếp ra FE.
- Các method ghi có side effect mô tả trong bảng. Trả void khi caller đã biết ID và chỉ cần xác nhận commit. Nếu cần kết quả cho UI, caller đọc DTO sau thao tác hoặc theo transaction đã chốt. Giữ log/audit theo actor thật và phát hiện replay dựa nguồn, actor, khóa và payload.

## Minh cung cấp, Lương sử dụng

### KhoService

Áp dụng [BE-STOCK-BRANCH](business-rules.md#be-stock-branch--chính-sách-kho-chính-thức). Trạng thái từng chữ ký/DTO và Service theo biên bản nghiệm thu, tách riêng khỏi xác nhận nghiệp vụ.

`branchId` trong tra cứu tồn phải là chi nhánh khách lựa chọn, được server validate; không fallback sang tổng tồn hoặc kho khác khi thiếu hàng. DTO đọc nội bộ đề xuất dưới đây có giá vốn, không xuất nguyên DTO đó ra API công khai. API FE cần chốt tên trường/kiểu/null/lỗi, gắn rõ SKU, chi nhánh và số lượng khả dụng; không tự công bố endpoint mới. Khi đặt hàng Backend phải kiểm lại theo scope và cơ chế cạnh tranh đã chốt, kết quả đọc trước chỉ là thông tin tại thời điểm đọc. Giỏ nhiều chi nhánh, điều kiện giữ và hủy theo [quyết định 15/12](../../../../docs/integration/decisions-15-12-luong.md). BE Lương dùng helper tồn hiện hành và procedure Minh trong phần điều phối COD. HTTP đặt đơn chờ adapter định vị và phương thức giao đã duyệt.

| Chữ ký đề xuất | Output, điều kiện, side effect và SQL |
|---|---|
| `tonKho(string $branchId, string $sku): ?array` | Ma_Kho, Ma_SKU, SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung, Gia_Von_Binh_Quan. Đọc Kho/Ton_Kho theo CN/SKU. Tồn và giá vốn là string. |
| `duTon(string $branchId, string $sku, string $quantity): bool` | `quantity > 0` và đủ tới ba chữ số lẻ ở giao diện kho. Checkout bán chỉ truyền lượng hợp lệ theo CT_Don_Hang. Đọc để tư vấn. Khi giữ, SP phải kiểm lại dưới khóa. |
| `giuDonHang(string $orderId, ?string $employeeId): void` | Caller kiểm owner/branch, chống lặp và tạo dòng đơn. `sp_giu_cho_don_hang` chỉ online ở Chờ Thanh Toán/Chờ Xử Lý, tăng giữ và ghi ORDER_HOLD. Actor null cho online của khách nếu Minh xác nhận audit. Cột Ma_NV_Ghi_Nhan nullable. |
| `huyDonVaGiaiPhongTon(string $orderId, ?string $employeeId): void` | `sp_huy_don_hang` yêu cầu đơn online chưa xuất với dòng đã giữ. Giảm tồn giữ, ghi ORDER_RELEASE và đổi Đã Hủy. Tên công bố cả hai side effects. Chốt quyền từng loại actor trước dùng. |
| `xuatDonHang(string $orderId, string $employeeId): void` | `sp_xuat_kho_don_hang` yêu cầu online Đang Chuẩn Bị và giữ đủ, chốt giá vốn vào CT_Don_Hang, giảm thực tế/giữ, ghi ORDER_OUT, đổi Đang Giao. Caller kiểm NV/chi nhánh. |
| `nhanTraHang(string $returnId, string $employeeId): void` | `sp_xac_nhan_tra_hang` khóa phiếu Đã Duyệt, cần SL_Thuc_Nhan/SL_Nhap_Lai. Nhập hàng đủ điều kiện, ghi RETURN_IN và đổi Đã Nhận Hàng. `sp_bien_dong_ton` tính lại bình quân theo Gia_Von_Khi_Ban nên caller chỉ gọi một lần. |
| `giaVon(string $branchId, string $sku): ?string` | Đọc giá vốn DECIMAL hoặc null từ tồn theo CN/SKU. Báo giá hiện tại không ghi vào snapshot bán trước thời điểm xuất. Có thể dùng tonKho khi caller đã có row. |

Không mở method ghi biến động tùy ý cho checkout. Nếu POS cần bước riêng, Minh và Lương chốt nguồn SKU, audit, quantity, trạng thái, giá vốn và thanh toán trước khi đặt tên/viết Service. SP order online hiện không xử lý POS.

### HoaDonService

| Chữ ký đề xuất | Output, điều kiện, side effect và SQL |
|---|---|
| `lapDonHang(string $invoiceId, string $orderId): void` | `sp_lap_hoa_don_don_hang` chỉ với đơn Hoàn Thành, dùng snapshot dòng hàng/phí/giảm. Tạo Hoa_Don và CTHD, phát hành trong transaction của caller. |
| `lapDatLich(string $invoiceId, string $bookingId): void` | `sp_lap_hoa_don_dat_lich` cần lịch đủ trạng thái theo routine, chi tiết đã hoàn thành/hủy và phụ thu không chờ xác nhận. Tạo dòng grooming/lưu trú/phụ thu và tổng giảm. |
| `layHoaDon(string $invoiceId): ?array` | Ma_HD, Ma_DH?, Ma_DL?, Tong_Tien, Giam_Gia, Trang_Thai. Decimal string, lọc theo chủ/chi nhánh của nguồn. |
| `chiTiet(string $invoiceId): array` | Danh sách CTHD với Ten_Khoan_Thu, So_Luong, Don_Gia, Thanh_Tien, Loai_Khoan_Thu. Tiền dạng string. Caller đọc hóa đơn để phân biệt nguồn không tồn tại hoặc bị chặn quyền. |

Caller có thể tạo dữ liệu bill từ `layHoaDon` + `chiTiet`. Chỉ thêm facade nếu màn in bill cần một DTO nguyên tử. Không chốt output của lệnh lập hóa đơn thành array cho tới khi consumer có nhu cầu.

### ThanhToanService

Các chữ ký dưới đây mô tả hợp đồng mong muốn. Chưa có xác minh thực thi callback/relay/gateway.

| Chữ ký đề xuất | Output, điều kiện, side effect và SQL |
|---|---|
| `taoYeuCau(array $input, string $requestKey): array` | Input chứa `sourceType` DH/DL/QG, `sourceId`, `loaiGiaoDich`, `phuongThuc`, `soTien` decimal string và actor tùy use case. Chỉ một FK nguồn. Trả Ma_TT, Loai_GD, Trang_Thai, So_Tien, mã tham chiếu nullable. Ghi yêu cầu chờ và kiểm Request_Key + source/actor/payload khi replay. Gateway gọi ngoài transaction. |
| `ghiNhan(string $paymentId, string $gateway, string $reference, string $paidAmount, ?string $employeeId): array` | Xác minh nguồn xác thực và số tiền trước khi gọi. Ghi kết quả đối soát trong transaction riêng, chống replay bằng cặp Cong_Thanh_Toan/Ma_Tham_Chieu_GD và trạng thái. Trả DTO thành công/chờ đối soát. Caller không tin status từ trình duyệt. |
| `datCoc(string $bookingId, string $amount, string $method, string $requestKey): array` | Facade tạo yêu cầu Đặt Cọc cho DL qua cùng cơ chế, không ghi thành công khi chưa nhận thanh toán. Output như taoYeuCau. |
| `kiemTra(string $paymentId): ?array` | DTO có Ma_TT, nguồn, loại, trạng thái, số tiền, tham chiếu nullable. Đọc Thanh_Toan sau check scope. |
| `conLai(string $sourceType, string $sourceId): string` | DECIMAL string từ nguồn DH/DL (QG chỉ khi chốt công thức) và giao dịch đã ghi nhận. Chốt chính sách cọc, hoàn, thanh toán muộn và cách xử lý nguồn thiếu. Không mặc định invoice ID là khóa Thanh_Toan. |
| `hoanTien(string $originalPaymentId, ?string $returnId, string $amount, string $requestKey): array` | Ma_TT_Goc bắt buộc, Ma_TH nullable theo loại hoàn. Kiểm số tiền còn được hoàn và chống replay dưới khóa. Tạo/đọc bản ghi hoàn gắn giao dịch gốc và đối soát callback nhà cung cấp. Trả Ma_TT, Ma_TT_Goc, Trang_Thai, So_Tien. Tách thao tác ngoài DB khỏi lock. |

Thanh_Toan có CHECK đúng một nguồn, số tiền dương, refund phải có giao dịch gốc, Request_Key và cặp gateway/reference UNIQUE. Cần test SQL constraint, retry và xử lý event trễ cùng Minh. Quyên góp xác nhận thủ công đi qua `sp_xac_nhan_quyen_gop` đã ghi Thanh_Toan và cập nhật chiến dịch. Không chạy cả phương án Service ghi thêm và SP.

### VoucherService

| Chữ ký đề xuất | Output, điều kiện, side effect và SQL |
|---|---|
| `kiemTra(string $code, ?string $customerId, string $scope, string $channel, string $subtotal, string $shipping): array` | Trả `Ma_Voucher`, `Pham_Vi_Ap_Dung`, `Giam` decimal string. `sp_kiem_tra_voucher` có 6 IN + OUT giam, khóa voucher và kiểm phạm vi, kênh, hạn, ngưỡng, lượt. Khách vãng lai bị từ chối nếu voucher giới hạn theo từng khách. Thực thi cùng transaction với ghi Ma_Voucher trên đơn/lịch. Ánh xạ lỗi nghiệp vụ theo chuẩn nhóm. |

Tính giảm dựa trên `fn_tinh_tien_giam` theo SP. Không tạo bản ghi usage mới chỉ để theo dõi lượt, vì SQL hiện đếm trên đơn/lịch. Chốt luồng hủy, phạm vi giảm, phân bổ mỗi dòng và số tiền trước khi tách method ngoài `kiemTra`.

## Lương cung cấp, Minh sử dụng

Những lookup này chịu sự kiểm soát quyền của caller. Trả null khi bản ghi không có, bool false khi không đáp ứng điều kiện. PHP chưa có các lớp bên dưới. Không có write side effect hoặc procedure cho truy vấn đọc. PDO lỗi truyền ra caller. Tách private helper chỉ khi có nhiều consumer thật.

| Class và chữ ký đề xuất | Dữ liệu, điều kiện và bảng |
|---|---|
| KhachHangService `lay(string $customerId): ?array` | Khach_Hang: Ma_KH, Ma_TK?, Ho_Ten, Email?, SDT?. Consumer đặt lịch dùng mã hồ sơ thật và scope. |
| ThuCungService `lay(string $petId): ?array` | Thu_Cung: Ma_TC, Ma_KH, Ten_TC, Loai, Can_Nang_Kg nullable decimal string, Dang_Hoat_Dong bool sau mapping. |
| ThuCungService `thuocKhach(string $petId, string $customerId): bool` | Kiểm Ma_KH và trạng thái hoạt động ở DB với cùng query. Dùng trong booking; caller khoá hoặc kiểm lại theo transaction khi có thay đổi đồng thời. |
| NhanVienService `lay(string $employeeId): ?array` | Nhan_Vien: Ma_NV, Ma_TK, Ma_CN nullable, Trang_Thai. Không trả trường lương/CCCD cho consumer phân công. |
| NhanVienService `thuocChiNhanh(string $employeeId, string $branchId): bool` | Ma_CN phải khớp và nhân viên Đang Làm Việc. Trả false nếu null hoặc nghỉ. Caller đã kiểm role thao tác. |
| SanPhamService `lay(string $productId): ?array` | San_Pham: Ma_SP, Ten_SP, Trang_Thai, mô tả nếu consumer cần. Dùng để tra tên và trạng thái hàng của kho/báo cáo. |
| SanPhamService `laySku(string $sku): ?array` | Phien_Ban_SP: Ma_SKU, Ma_SP, Ten_Phan_Loai, Gia_Ban string, Trang_Thai. Dùng query join sản phẩm khi minh cần kiểm còn hoạt động cả cha và SKU. |
| SanPhamService `skuHoatDong(string $sku): bool` | True nếu cả SKU và sản phẩm thỏa trạng thái đang bán theo use case đã duyệt. Kiểm lúc xuất/nhập theo chính sách hàng ngừng bán. Không thay điều kiện tồn. |
| DonHangService `lay(string $orderId): ?array` | Don_Hang: Ma_DH, Ma_KH nullable, Ma_CN, Kenh_Ban, Trang_Thai, Tien_Hang, Phi_Giao, Giam_Tien_Hang, Giam_Phi_Giao, Tong_Tien dạng string. Áp scope trước khi trả. |
| DonHangService `chiTiet(string $orderId): array` | CT_Don_Hang: Ma_CT_DH string, Ma_SKU, Ten_Hang_Khi_Dat, So_Luong int, Don_Gia_Khi_Dat, Gia_Von_Khi_Ban nullable và Tien_Giam_Phan_Bo kiểu decimal string. Dùng snapshot cho hóa đơn. |

Cần chốt trước wiring các điều kiện POS, chính sách hủy/hoàn/voucher, tải DTO theo scope, và người chịu trách nhiệm transaction. Tập method ở trên là đầu vào thống nhất, tránh triển khai riêng các helper lặp chức năng lookup.

## Tên trong các bản đề xuất lịch sử

Các bảng trên là candidate rút gọn từ review Lương sau phản hồi Minh. Bản nghiệm thu Lương xác định phần đồng ý và phần còn mở; phần cần quyết định nghiệp vụ phải chốt với Minh trước khi triển khai. Constructor PDO, tên Việt không dấu và DTO vẫn PROPOSED. Nếu chọn phương án khác, cập nhật tại đây và consumer, không tạo contract cạnh tranh.

| Chủ đề | Minh cũ / candidate review | Lương cũ | Cần chốt |
| --- | --- | --- | --- |
| Cấp PDO | __construct(PDO $pdo), instance method | PDO tham số mỗi method | Một instance/transaction; namespace/cách nạp |
| Kho đọc | tonKho/duTon/giaVon | getStock/hasAvailability/getCost | Quantity decimal-string kho vs int bán, DTO |
| Giữ và actor | giuDonHang(orderId, ?employeeId) | hold(PDO, orderId, employeeId string) | Nullable/audit khách, không thay Ma_NV bằng mã khác |
| Hủy/xuất/trả | huyDonVaGiaiPhongTon/xuatDonHang/nhanTraHang | release/ship/receiveReturn | Side effects; candidate đổi tên Minh giaiPhongDonHang/nhapTraHang cho rõ |
| Lập hóa đơn | lapDonHang/lapDatLich trả array Minh, candidate void | createForOrder/createForBooking void | Output/replay; layHoaDon/chiTiet tương ứng getInvoice/getInvoiceLines |
| Thanh toán | taoYeuCau/ghiNhan/datCoc/kiemTra/hoanTien trả DTO | createRequest/recordResult/recordDeposit/getTransaction/recordRefund, nhiều write void | amount/gateway/actor, key vs reference, gốc hoàn/callback |
| Công nợ | conLai(sourceType, sourceId) | getBalance(invoiceId) | SQL payment gắn DH/DL/QG; hai khóa không tương đương |
| Voucher | kiemTra array, Minh Giam_Gia, candidate Giam | quote string | Tên trường, phạm vi, policy hủy/phân bổ |
| Lookup | lay/thuocKhach/thuocChiNhanh/laySku/skuHoatDong | getCustomer/getPet/ownsPet/getEmployee/worksAt/getProduct/getSku/isActiveSku | Ma_CN nullable, scope và trạng thái |
| Trạng thái đơn | trangThai(orderId): ?string | getOrderStatus(PDO, orderId): ?string | Có cần facade hay lấy DTO đơn? |

## Method bổ sung từ Skill Minh cũ

Giữ yêu cầu dưới đây để review, **không thuộc tập tối thiểu đã duyệt**; chỉ thêm khi có consumer/use case chốt. Chữ ký/shape/mapping lỗi vẫn PROPOSED. Tên Dxx cũ quy về chủ đề tại pending-decisions.

| Chữ ký hoặc file/class | Điều kiện hoặc chữ ký | Output |
| --- | --- | --- |
| ghiBienDong(string $warehouseId, string $skuId, string $physicalDelta, string $heldDelta, string $kind, string $documentId, string $employeeId): void | Map đúng 7 tham số sp_bien_dong_ton tại database.md; whitelist kind/loại chứng từ | void |
| tongPhuThu(string $bookingId): string | Chỉ phụ thu Đã Xác Nhận, không đếm hai lần | decimal-string |
| tongGiamGia(string $sourceType, string $sourceId): string | sourceType whitelist Don_Hang/Dat_Lich; không nội suy table tùy client | decimal-string |
| duLieuInBill(string $invoiceId): ?array | Scope đã kiểm tra, không sửa UI/in tài chính thật | {invoice:Invoice,lines:list<InvoiceLine>} hoặc null |
| theoRequestKey(string $requestKey): ?array | Cùng actor/source và payload được đối soát trước replay | Payment hoặc null |
| dungPhamVi(string $code, string $scope): bool | scope SQL; không nhận subtotal tổng cho voucher Grooming/Lưu Trú | bool |
| conHan(string $code, string $at): bool | datetime theo BE-TIMEZONE; chỉ tư vấn, cần kiểm lại khi ghi | bool |
| conLuot(string $code, ?string $customerId): bool | Khách vãng lai không dùng giới hạn mỗi khách | bool |
| tinhGiam(string $subtotal, string $value, bool $percent, ?string $maximum): string | Map fn_tinh_tien_giam; decimal/range hợp lệ | decimal-string |
| ghiNhanSuDung(string $sourceType, string $sourceId, string $code): void | SQL đếm Ma_Voucher trên Don_Hang/Dat_Lich; cập nhật nguồn trong transaction, không bịa bảng Voucher_Usage | void |
| xuLyHuy(string $sourceType, string $sourceId): void | Đếm loại trừ Đã Hủy/Từ Chối; chính sách khôi phục lượt phải Minh/Lương chốt trước | void; chưa được dùng như implementation có sẵn |
| cùng NhanVienService | dangLamViec(string $employeeId): bool | bool, Trang_Thai='Đang Làm Việc' |
| cùng SanPhamService | skuTonTai(string $skuId): bool | bool |
| cùng DonHangService | duLieuLapHoaDon(string $orderId): ?array | {order:array,lines:array} theo DTO DonHang/chiTiet ở bảng chính, hoặc null |
| cùng DonHangService | trangThai(string $orderId): ?string | Giá trị enum SQL hoặc null |
ghiBienDong thuộc KhoService; tongPhuThu/tongGiamGia/duLieuInBill thuộc HoaDonService; theoRequestKey thuộc ThanhToanService; dungPhamVi/conHan/conLuot/tinhGiam/ghiNhanSuDung/xuLyHuy thuộc VoucherService. Đề xuất DomainException/InvalidArgumentException/LogicException và HTTP mapping chưa chốt. Input payment Minh cũ dùng Ma_TT/Ma_DH/Ma_DL/Ma_QG/Loai_GD/Phuong_Thuc_TT/So_Tien; review dùng sourceType/sourceId/loaiGiaoDich/phuongThuc/soTien. Không tự map và tuyên bố tương thích.
