# Danh tính, Session và phân quyền

Nguồn hiện hành app/Core/Auth.php, AuthController.php, TaiKhoan.php; chữ ký chuẩn ở [integration-contract](integration-contract.md). Giữ nguyên nhóm code Lương, không ghép Model cũ chỉ nhận một tham số accountById.

User công khai: Ma_TK, Email, Ho_Ten, Ma_VT, Ten_VT là string; SDT/Ma_KH/Ma_NV/Ma_CN là string|null. Ma_TK là tài khoản, Ma_KH là chủ hồ sơ/thú, Ma_NV là actor nhân viên, Ma_CN là phạm vi chi nhánh. Không thay thế các mã cho nhau. Không đưa hash/password/credential_stamp ra JSON hoặc JS.

Cookie pawnest_session dùng cookie-only, strict mode, HttpOnly, SameSite=Lax, Secure khi HTTPS. Login đổi session ID, lưu account_id và credential_stamp (SHA-256 của hash mật khẩu), cấp CSRF mới. currentUser đọc lại trạng thái DB và dấu hash: thiếu/sai stamp hoặc tài khoản không đủ điều kiện thì xóa phiên, regenerate ID và trả null. Không có idle TTL nghiệp vụ riêng; gc_maxlifetime không chứng minh đã triển khai timeout. Cookie sau reverse proxy/HTTPS phải thử trên môi trường đích.

| Mã | Vai trò theo Vai_Tro | Scope của requireDataScope |
| --- | --- | --- |
| VT01 | Khách hàng | Ma_KH bản ghi khớp hồ sơ, mã phải khác null |
| VT02 | Nhân viên lễ tân | Ma_CN khớp hồ sơ, mã phải khác null |
| VT03 | Nhân viên chăm sóc | Như VT02 |
| VT04 | Nhân viên kho | Như VT02 |
| VT05 | Quản lý chi nhánh | Như VT02 |
| VT06 | Tổng quản lý | Qua scope; vẫn phải được requireRole cho phép chức năng |

Gọi requireRole trước requireDataScope, mã scope lấy từ bản ghi DB. Danh sách phải lọc WHERE theo Ma_KH/Ma_CN server; thao tác ghi kiểm quyền và trạng thái dưới khóa khi cần, tránh kiểm bản ghi A rồi ghi B theo ID client. Ma_CN nullable không tự cấp quyền mọi chi nhánh. Bản ghi cần nhân viên phải kiểm riêng Ma_NV, không suy chỉ từ đăng nhập.

Router hiện chỉ cho VT01 vào nhóm TaiKhoan, khách redirect, staff bị 403. Chưa có ma trận CRUD vận hành đầy đủ; menu không cấp quyền. Việc ai được duyệt/hủy/hoàn tiền/thay giá còn BE-AUTH-SCOPE. Không triển khai điều chuyển kho theo BE-STOCK-BRANCH tại [quyết định](pending-decisions.md).

Password dùng password_hash/password_verify. CSRF phiên tách token reset: mọi POST Auth kiểm X-CSRF-Token. GET me khách trả 401 nhưng có token bootstrap. Không tin localStorage hoặc role client. Đổi hash thu hồi stamp và token reset cũ; reset không tự login. Request/response ở [API](api-contract.md), cấu hình HMAC/quota/mail ở [auth-operations](auth-operations.md).
