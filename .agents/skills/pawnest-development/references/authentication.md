# Session, Auth và phân quyền

[app/Core/Auth.php](../../../../app/Core/Auth.php) khai báo hàm toàn cục và `AuthError` kế thừa RuntimeException. [AuthController.php](../../../../app/Controllers/AuthController.php) đổi ID phiên khi login và lưu `account_id`, `credential_stamp`. `csrfToken()` cấp thêm `csrf`. Cookie `pawnest_session` dùng HttpOnly, SameSite=Lax, Secure khi HTTPS, cookie-only và strict mode. [TaiKhoan.php](../../../../app/Models/TaiKhoan.php) đối chiếu dấu hash mật khẩu và trạng thái mỗi lượt đọc. PHP session quyết định thời gian tồn tại phiên, chưa có TTL riêng trong Core.

| Hàm toàn cục | Input → output | Khi thiếu đăng nhập hoặc quyền |
|---|---|---|
| `currentUser(): ?array` | Không tham số. Ma_TK, Email, Ho_Ten, SDT, Ma_VT, Ten_VT, Ma_KH, Ma_NV, Ma_CN | null khi khách, tài khoản khóa hoặc dấu phiên sai. Mã hồ sơ/chi nhánh không áp dụng có thể null. PDOException khi lỗi DB. |
| `requireLogin(): array` | Trả cùng hồ sơ như currentUser | AuthError 401 |
| `requireRole(array $roles): array` | Danh sách mã vai trò → hồ sơ | AuthError 401 hoặc 403 |
| `requireDataScope(?string $customerId, ?string $branchId): void` | Mã từ bản ghi DB | AuthError 401 hoặc 403 |
| `csrfToken(): string`, `checkCsrf(): void` | Token session / đối chiếu X-CSRF-Token | 403 khi thiếu hoặc sai token |
| `startAuthSession(): void`, `endAuthSession(): void` | Khởi tạo hoặc hủy session | RuntimeException khi mở session thất bại |

Ví dụ: `$user = requireRole(['VT05']);` rồi bind `$user['Ma_CN']` vào WHERE. Với bản ghi đã đọc, gọi `requireDataScope($row['Ma_KH'] ?? null, $row['Ma_CN'] ?? null)` sau kiểm quyền chức năng. Với tài nguyên thú cưng, kiểm Ma_KH của bản ghi thật. Ma_TK, Ma_KH, Ma_NV, Ma_CN và Ma_VT lấy từ hồ sơ trả về. Auth::check/user/id/customerId/employeeId/branchId/role và các class middleware chỉ là đề xuất. [Vai trò VT01–VT06](../../../../docs/PhanQuyen.md).

Login dùng password_verify, đăng ký/reset dùng password_hash. Bảo vệ thao tác ghi bằng CSRF, giữ danh tính ở server. Phiên cũ mất quyền khi đổi hash mật khẩu. Reset chạy trên schema V3 với khóa HMAC và SMTP relay. Không dùng LocalStorage để quyết định danh tính.
