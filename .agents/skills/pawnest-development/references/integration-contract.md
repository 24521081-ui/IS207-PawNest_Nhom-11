# Hợp đồng nền đang chạy

Skill 1.0.1 · source chuẩn main@839d2ca. Quyết định chọn kiến trúc: **CONFIRMED bởi Minh ngày 11/12/2026 theo yêu cầu trong phiên**. Đây không phải biên bản hai Backend ký toàn bộ contract nghiệp vụ.

Mọi symbol PHP dưới đây là global, nạp qua require_once; AuthError extends RuntimeException. Không có Database/Auth/Router/Response class hoặc DI container.

| Thành phần | File và giao diện đang có | Điều kiện, kết quả, lỗi, transaction |
| --- | --- | --- |
| PDO | Config/database.php, `database(): PDO` | Cache một instance/request; paw_nest, utf8mb4, exception, native prepares, FETCH_ASSOC. PDOException; không tự transaction. [Môi trường](environment.md). |
| Session/danh tính | app/Core/Auth.php, `startAuthSession(): void`, `endAuthSession(): void`, `currentUser(): ?array`, `requireLogin(): array` | User/null; requireLogin ném AuthError 401; RuntimeException nếu session lỗi, PDOException từ DB. Không transaction ghi. |
| Quyền/CSRF | Cùng file, `requireRole(array $roles): array`, `requireDataScope(?string $customerId, ?string $branchId): void`, `csrfToken(): string`, `checkCsrf(): void` | Quyền chức năng trước scope từ bản ghi thật. AuthError 401/403, X-CSRF-Token. [Auth](authentication.md). |
| Model tài khoản | app/Models/TaiKhoan.php, `accountById(string $id, string $credentialStamp): ?array`, `credentialsByIdentifier(string $identifier, bool $isEmail): ?array` | Stamp bắt buộc. Credentials trả Ma_TK/Mat_Khau_Bam hoặc null, chỉ nội bộ. PDOException, truy vấn đọc. |
| Đăng ký | Cùng Model, `createCustomerAccount(string $name, string $email, string $phone, string $hash): array` | Ma_TK/Ma_KH/Ma_VT, tự begin/commit/rollback hai INSERT; không gọi lồng transaction. |
| Reset Model | Cùng Model, `activeResetAccount(string $identifier, bool $byEmail): ?array`, `updateResetPassword(array $account, string $newHash, int $expiresAt): bool` | Conditional UPDATE email/hash/trạng thái/hạn. HMAC hiện tại dùng cột gốc, không cần hai cột reset cũ. |
| Controller | app/Controllers/AuthController.php, `authField(array $body, string $key): string`, `confirmedPassword(array $body): string`, `registerAccount(array $body): array`, `loginAccount(array $body): array`, `requestPasswordReset(array $body): void`, `resetPassword(array $body): void` | Hàm global dù tên file Controller. Validate, AuthError theo HTTP, lỗi DB lên adapter. Payload ở [API](api-contract.md). |
| HTML | public/index.php, allowlist nội bộ theo query trang | Guard tài khoản VT01, khách redirect login. routes/web.php chưa nạp. Helper h/url/thamSo/tien/anh/icon ở index. |
| JSON | public/api/auth.php, map action/method và switch | JSON object; CSRF trước POST; AuthError trước Throwable; lỗi ngoài dự kiến 500 chung. Chưa Request/Response helper. |
| AJAX | public/js/Chung.js, `P.api(path, {method = 'GET', body} = {})` | Promise envelope/Error; cùng origin, JSON, token chỉ cập nhật khi thành công; [AJAX](ajax-conventions.md). |

Các dòng trên IMPLEMENTED theo code. Smoke local ghi nhận ở đợt trước chỉ gồm kết nối đọc, trang chủ/CSS 200, khách me 401; xem [checklist](handover-checklist.md). Minh báo cáo ngày 11/12/2026 đã thử đăng nhập/đăng ký localhost nhưng chưa đủ ca và bằng chứng chi tiết; không gán PASSED cho ca chưa xác minh, xem [testing](testing.md). Không chạy test ứng dụng trong đợt tài liệu 1.0.1; lịch sử Auth phía Lương không chứng minh E2E đã chạy lại.

Chữ ký Service, biến thể cũ, DTO và khác biệt chỉ duy trì tại [service-contract](service-contract.md): **PROPOSED / NOT_IMPLEMENTED / NOT_TESTED**. Quyết định theo chủ đề ở [pending-decisions](pending-decisions.md); không dùng Dxx đứng riêng vì hai bản cũ trùng ID khác nghĩa.
