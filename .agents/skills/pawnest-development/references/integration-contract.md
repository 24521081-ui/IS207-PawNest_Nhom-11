# Hợp đồng PHP hiện hành

Hợp đồng dưới đây mô tả source sau refactor tên Backend. Quyết định chọn nền kiến trúc do Minh xác nhận ngày 11/12/2026. Các đề xuất nghiệp vụ và Service còn theo [quyết định mở](pending-decisions.md).

## PDO và Core xác thực

Các hàm là global và nạp qua `require_once`. `LoiXacThuc` kế thừa `RuntimeException`. Giữ đúng tên tham số đã công bố cho PHP named arguments.

| File | Chữ ký | Hành vi |
| --- | --- | --- |
| [Config/database.php](../../../../Config/database.php) | `database(): PDO` | Một instance mỗi request, schema `paw_nest`, utf8mb4, exception, native prepares, FETCH_ASSOC. Caller quyết định transaction. |
| [app/Core/XacThuc.php](../../../../app/Core/XacThuc.php) | `batDauPhienXacThuc(): void`, `ketThucPhienXacThuc(): void` | Mở phiên cookie-only hoặc xóa dữ liệu phiên và cookie. |
| Cùng file | `nguoiDungHienTai(): ?array`, `yeuCauDangNhap(): array` | Đọc lại danh tính theo mã tài khoản/stamp. Guard ném `LoiXacThuc` 401 khi thiếu phiên hợp lệ. |
| Cùng file | `yeuCauVaiTro(array $roles): array`, `yeuCauVaiTroNhanVien(array $roles): array` | Kiểm quyền action. Guard nhân viên kiểm thêm `Ma_NV`. Thiếu vai trò hoặc hồ sơ nhân viên nhận 403. Caller vẫn kiểm phạm vi theo action. |
| Cùng file | `kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void` | So mã chủ hoặc chi nhánh của bản ghi DB theo vai trò. Gọi sau guard action. Ngoài phạm vi trả 403. |
| Cùng file | `layCsrfToken(): string`, `kiemTraCsrf(): void` | Lấy token hoặc sinh token cho phiên. Kiểm header `X-CSRF-Token`, sai hoặc thiếu trả 403. |

## Model, Controller và Service mail

| File | Chữ ký tiêu biểu | Hành vi |
| --- | --- | --- |
| [TaiKhoan.php](../../../../app/Models/TaiKhoan.php) | `timTaiKhoanTheoMa(string $id, string $credentialStamp, bool $lock = false): ?array`, `timThongTinDangNhap(string $identifier, bool $isEmail): ?array` | Lookup phiên yêu cầu stamp. Khi khóa, dùng transaction của caller. Credential nội bộ có hash và stamp. DTO phiên công khai chỉ có các field đã công bố. |
| Cùng file | `taoTaiKhoanKhachHang(string $name, string $email, string $phone, string $hash): array` | Tạo tài khoản và hồ sơ VT01 trong transaction sở hữu bởi hàm, trả `Ma_TK/Ma_KH/Ma_VT`. |
| Cùng file | `timTaiKhoanDuDieuKienDatLaiMatKhau(string $identifier, bool $byEmail): ?array`, `capNhatMatKhauKhiDatLai(array $account, string $newHash, int $expiresAt): bool` | Đọc tài khoản đủ điều kiện và ghi có điều kiện theo email/hash/trạng thái/hạn. Tài khoản nội bộ còn ràng buộc stamp. |
| [XacThucController.php](../../../../app/Controllers/XacThucController.php) | `layTruongXacThuc(array $body, string $key): string`, `xacNhanMatKhau(array $body): string`, `dangKyTaiKhoan(array $body): array`, `dangNhapTaiKhoan(array $body): array` | Kiểm input, hash/verify, quản lý phiên và điều phối Model. |
| Cùng file | `capNhatHoSoCaNhan(array $body): array`, `doiMatKhauCaNhan(array $body): void`, `yeuCauDatLaiMatKhau(array $body, ?string $expectedAccountId = null): bool`, `datLaiMatKhauBangToken(array $body): void` | Hồ sơ chính chủ, đổi hoặc đặt lại mật khẩu, quota và gửi link HMAC. Adapter chịu trách nhiệm phản hồi HTTP. |
| [GuiMailDatLaiMatKhau.php](../../../../app/Services/GuiMailDatLaiMatKhau.php) | `taoMailerDatLaiMatKhau(): PHPMailer`, `ketNoiSmtpDatLaiMatKhau(PHPMailer $mailer): void`, `guiEmailDatLaiMatKhau(PHPMailer $mailer, string $recipient, string $link): void` | PHPMailer xác thực SMTP qua STARTTLS, lỗi dịch vụ trả 503 qua `LoiXacThuc`. |

Lookup dùng chung cho Minh/Lương xem mục [Service Contract](service-contract.md#helper-php-đang-chạy). Với HTML, `public/index.php` có allowlist và guard cho cả khu khách và vận hành. Với JSON, dùng [danh mục endpoint](../../../../docs/API.md) và [hợp đồng xác thực](../../../../docs/API_Auth.md). FE dùng [P.api](../../pawnest-integration/references/transport-auth.md#papi-session-và-csrf). Kết quả kiểm chữ ký và hồi quy thuộc [bản refactor đã thử](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md#hồi-quy).
