# Đối chiếu Shared Skill Minh và Lương — 11/12/2026

## 1. Phạm vi và nguồn

Chỉ khảo sát, đối chiếu và đề xuất; **chưa cập nhật Shared Skill chính thức**. Chỉ tạo báo cáo này; không sửa source/Skill/SQL/bản Lương, không import DB, gửi email, commit/push/merge.

Quy ước đường dẫn:

- **M**: workspace Minh, gốc repository Code.
- **L**: `PawNest-luong-2026-12-11/IS207-PawNest_Nhom-11/` bên trong M. Người dùng đã xác nhận dùng bản này vì đường dẫn SharedSkill_Luong trong brief không tồn tại.
- **DB chính thức**: `M:Database/`, đã được người dùng xác nhận trong phiên. Casing hiện tại Database, không phải database; chưa đổi tên.
- **R**: `.agents/skills/pawnest-development/references/` của từng bên; **I**: `docs/integration/` của từng bên.

Đã đọc AGENTS, SKILL, toàn bộ 16 references và 4 tài liệu integration mỗi bên; README, API, PhanQuyen và nhật ký hiện có; L có thêm docs/API_Auth.md. Đã đối chiếu code PDO/Auth/Controller/Model/API/entry/JS và nội dung SQL. Không tìm thấy nhật ký riêng Lương/Mỹ/Định hoặc luong-contract-review.md trong gói. L có minh-contract-review.md nhưng nội dung mô tả checkout Lương, không phải xác nhận hai bên.

| Mục | Minh | Lương | Kết luận |
| --- | --- | --- | --- |
| Skill version | 0.1.0-draft | 0.1.0-draft | Cùng nhãn nhưng cả 16 reference khác byte |
| SKILL.md SHA-256 | ae73cf52fba9ea27fdc008946df03da5de0a184ee564487d5993767bcd2dac4c | 759cfcd33ce7f918476a14479bf0373f8294a2fbea33c65d35093cb1fc54de99 | Không coi cùng version là cùng nội dung |
| Branch/HEAD | Git thực tế minh/backend, 344b13f1211327b5d11d0df0521a43308c634f42 | Tài liệu khai luong, 344b13f + working tree; không có .git trong archive | UNVERIFIED metadata máy L; không dùng Git repository cha để suy branch L |
| Working tree | Chuẩn hóa/Skill/tests chưa commit; SQL cũ bị xóa, Database và gói L untracked, đã có trước đợt này | Không xác minh được staged/untracked/history từ archive | Chưa có commit nền tái tạo đủ hai bên |
| Remote | origin đúng repository IS207-PawNest_Nhom-11 theo git remote -v | Không có Git metadata trong gói | Không fetch hoặc khẳng định GitHub hiện thời |
| Môi trường | PHP 8.2.12; server MySQL local chưa xác minh; lượt trước PDO 1045 | Docs báo PHP 8.2.12/MySQL 8.4.11 và test thành công | UNVERIFIED runtime máy L; báo cáo lịch sử không phải test mới |

Phân loại: IDENTICAL = giống trong phạm vi kiểm tra; COMPATIBLE = khác nhưng tương thích; CONFLICT = không thay thế trực tiếp; MISSING = thiếu code/contract phía cần dùng; UNVERIFIED = chưa đủ bằng chứng. Các nhãn độc lập với trạng thái thống nhất/triển khai/kiểm thử.

## 2. Các xung đột cần chốt trước tích hợp

1. **Auth phải ghép đồng bộ.** L thêm credential_stamp và accountById cần hai tham số. Ghép Model L với Auth/Controller M có thể thiếu đối số; ghép chiều ngược có thể mất kiểm tra dấu phiên. Cần cùng nhóm Auth.php, TaiKhoan.php, AuthController.php, API và contract.
2. **Register API L không khớp UI cả hai bên.** Backend yêu cầu password_confirmation, nhưng XacThuc.js giống nhau và chưa gửi trường này. Thiếu confirm trả 400 trước DB; API hợp lệ không chứng minh UI hợp lệ.
3. **Reset có code nhưng thiếu schema chính thức.** L có script ALTER đề xuất, chưa có trong Database của Minh; còn phụ thuộc SMTP và trang nhận fragment. Không tự chạy migration hoặc bật luồng.
4. **PDO cùng tên nhưng khác nơi định nghĩa.** M tách config/Core; L đặt kết nối trong Config/database.php. Nạp cả hai gây trùng database(); casing và relocation gây rủi ro Git/Windows/Linux.
5. **Service chỉ là proposal và khác chữ ký.** M dùng constructor PDO + tên Việt không dấu, L dùng PDO từng method + tên tiếng Anh; khác quantity, nullable employee, output invoice/voucher và ID công nợ.
6. **Trùng ID quyết định khác nội dung.** M:D03 là timezone/môi trường, L:D03 là ignore; M:D17 là actor kho, L:D17 là confirm/reset. Không merge theo số ID.

## 3. Ma trận quy chuẩn với bằng chứng source

| Nội dung / phân loại | Minh | Lương | Bằng chứng và ảnh hưởng/rủi ro | Đề xuất / người xác nhận |
| --- | --- | --- | --- | --- |
| MVC — COMPATIBLE | Core/config tách, routes nạp | MVC hàm tương tự | app/Controllers chỉ XacThucController; Models chỉ TaiKhoan; chưa Services/Middleware/Helpers hoặc autoload/namespace cả hai | Tái sử dụng code; thêm Service đúng nhu cầu / Minh+Lương |
| Config path — CONFLICT | config/database.php trả array; Core/Database.php khai báo database | Config/database.php khai báo database và đọc local | M:TaiKhoan.php:3 require Core; L:TaiKhoan.php:3 require ../../Config; nạp hai nơi trùng hàm | Đề xuất config chữ thường theo cấu trúc mục tiêu, Core quản lý PDO; sửa require/ignore đồng bộ sau duyệt / cả hai |
| PDO API — COMPATIBLE | database():PDO, static/utf8mb4/exception/native/FETCH_ASSOC; có DB_NAME | Cùng signature/options, schema paw_nest cố định | M:Core/Database.php, config/database.php; L:Config/database.php | Một nơi định nghĩa database(), không tạo Database class thứ hai / cả hai |
| Session — CONFLICT | account_id/csrf | Thêm credential_stamp | Core/Auth.php:45, Controller M:35 L:54/78; phiên trước nâng cấp thiếu stamp phải login lại | Chốt thu hồi phiên/rollout đủ nhóm file / Lương+Minh |
| currentUser — CONFLICT semantics | accountById($id), bỏ account_id/csrf khi không hợp lệ | accountById($id,$stamp), xóa cả session khi không hợp lệ | Cùng currentUser():?array nhưng không thể ghép rời với Model | Ưu tiên tái sử dụng qua wrapper; không suy giống implementation từ cùng tên / cả hai |
| Guards — IDENTICAL phạm vi hàm | requireLogin/requireRole/requireDataScope | Cùng code và role map | Core/Auth.php:59/64/74; Vai_Tro SQL, PhanQuyen; VT01 chủ khách, VT02–05 branch, VT06 qua scope | Giữ role trước scope, lọc WHERE từng endpoint; chưa ma trận CRUD vận hành / Lương+Minh |
| Cookie/CSRF — IDENTICAL thân hàm | pawnest_session, strict/cookie-only, HttpOnly/Lax/Secure HTTPS | Cùng | Core/Auth.php:7/22/28/35; không middleware class hoặc idle TTL nghiệp vụ | Tái sử dụng, không dùng localStorage cấp quyền / Lương |
| Login — COMPATIBLE caller email cũ | email/password, credentialsByEmail | identifier email/SĐT, fallback email, credentialsByIdentifier | Controller M:35 L:54, Model:19; L còn chặn bcrypt input >72 byte | Chốt API/internal symbol đồng bộ; không khẳng định mọi input giữ nguyên hành vi / Lương+FE |
| Register — CONFLICT payload | 4 trường bắt buộc | Thêm password_confirmation | Controller M:13 L:23/35; JS XacThuc:13/27 không confirm | Chốt validation/BE/FE/API cùng đợt; không âm thầm bỏ validation / Lương+FE Auth |
| Reset — MISSING M, CONFLICT schema khi gọi | Chưa action/model reset | 2 action và code Model/Controller thật | L:api/auth.php:13/32/36; TaiKhoan:27/44; script10 chưa trong DB chính thức | Migration+SMTP+UI phải duyệt trước; thiếu mail config503, đi tới SQL thiếu cột có thể500 / Minh+Lương+FE |
| Router — COMPATIBLE URL, CONFLICT nguồn đăng ký | index:276 require routes/web.php | index:276 array nội bộ, routes chưa nạp | Hai web.php cùng 33 entries, chỉ khác newline cuối | Một nguồn route thực sự được nạp; không merge entry L đè relocation M / integrator+Lương |
| API/status — COMPATIBLE chung, MISSING mở rộng | 4 action | 6 action, thêm503 | public/api/auth.php; M API.md, L API_Auth.md | Giữ chung, ghi dependency hai action mới; không đổi422 khi chưa chốt / Lương+FE |
| JSON/Request — COMPATIBLE | success/message/data/csrf_token, object JSON, authField | Cùng envelope, request mở rộng | api/auth.php/Controller; chưa Request/Response class | Giữ csrf_token nếu thêm errors; errors/422 vẫn PROPOSED / BE+FE |
| AJAX — IDENTICAL code | P.api JSON same-origin | Cùng byte Chung.js/XacThuc.js | Chung.js:67–89; token chỉ cập nhật sau thành công | Chưa FormData/signal; Error.status chỉ nhánh HTTP JSON, client độc lập phải giữ token từ401 / FE editor+BE |
| Transaction — COMPATIBLE | Register tự tx; Service cha dự kiến điều phối | Cùng register, reset conditional UPDATE | Model M:26 L:62; 13 SQL SP giống nhau cần caller tx | Cùng PDO, tránh nested register, không Service con commit, CALL READ COMMITTED / Minh+Lương |
| Naming — COMPATIBLE code cũ, CONFLICT proposal | Global functions/strict_types, Service method Việt không dấu | Global functions tương tự, method tiếng Anh/PDO mỗi call | R/coding-conventions và integration-contract | Chốt một interface/namespace; không đổi hàng loạt FE/DB / cả hai |
| Ownership — COMPATIBLE nghiệp vụ, UNVERIFIED editor | Minh vận hành/DB/tài chính, Lương tài khoản/thương mại | Cùng phân công, shared editor chưa chốt | R/responsibilities/file-ownership; user xác nhận Mỹ/Định là FE | Chốt ai màn khách/admin, một editor/file, không đoán theo thứ tự tên / cả4 |
| Dependency — COMPATIBLE | Independent/contract/implementation/integration | Cùng4 nhóm | R/dependency-matrix | Fixture độc lập không thay Auth/Service production, E2E cần đủ consumer / cả nhóm |
| Git ignore — CONFLICT L | /config/database.local.php đúng cho M | /Cdonfig/database.local.php gõ sai | .gitignore; gói L không thấy file local | Chốt path rồi sửa rule trước stage/đóng gói; không khẳng định đã lộ secret / editor Git |
| Tests — COMPATIBLE quy trình, UNVERIFIED lịch sử xa | Có tests/check-structure, check-database | Không tests/, có API_Auth báo HTTP/DB tạm/SMTP mock | R/testing, I/handover-checklist, API_Auth | Giữ nguồn/phiên bản test; dựng bộ tái chạy DB thử sau duyệt / cả nhóm |
| Docs hiện trạng — CONFLICT một phần | AGENTS/R/I còn nói SQL chưa chốt/PawNest_SQL_v3 | Mô tả đúng Auth mới L, chưa biết source M | M:AGENTS,R/database,I/pending; L:I/minh-contract-review | Cập nhật nguồn Database/signatures/IDs sau duyệt; giữ nhật ký cũ là lịch sử / Minh+Lương |

## 4. Database chính thức và Password Reset

**10/10 file chung giống nguyên byte**, không chỉ sau đổi CRLF/LF. Vì vậy 01–06 có cùng bảng/cột, kiểu/ENUM/PK/FK/CHECK/generated, thân function/trigger/procedure/view/event và tham số IN/OUT. Sample và test cases cũng giống. Không suy từ tên v3/v4.

Đếm CREATE thực tế ở mỗi bộ nền: **46 Tables, 6 Functions, 20 Triggers, 13 Procedures, 8 Views, 2 Events**. Đây là kiểm file, không xác minh schema live đã import đúng. Script ALTER reset không tự làm số bảng thành47.

L chỉ có thêm `PawNest_SQL_v3/10_Proposed_Password_Reset.sql`: ALTER Tai_Khoan thêm Reset_Token_Hash BINARY(32) NULL, Reset_Expires_At DATETIME NULL và UNIQUE uq_tai_khoan_reset_token. Hai cột không có trong M:Database/01_Tables.sql. Phân loại **MISSING schema chính thức, PROPOSED migration**; chưa được duyệt chạy.

Reset code L có thật: digest binary32, hạn UTC15 phút, UPDATE conditional giới hạn cấp và tiêu thụ một lần, password_hash mới và stamp thu hồi phiên cũ. Phụ thuộc PAWNEST_RESET_URL/MAIL_FROM, relay mail() và trang FE đọc fragment; CSRF phiên độc lập token reset. Docs/API_Auth.md báo test trên DB tạm/SMTP mock, chưa tái chạy và chưa phải UI/mail thật/DB chính thức.

Các ràng buộc chung cần đưa vào hợp đồng cuối:

- Nhan_Vien.Ma_CN nullable (Database/01_Tables.sql phần Nhan_Vien). Proposal M B5 ghi Ma_CN:string cần sửa thành string|null; L đã ghi nullable. Guard từ chối branch thiếu khi role yêu cầu; không đổi schema để khớp DTO.
- Bien_Dong_TK.Ma_NV_Ghi_Nhan nullable; SP giữ hàng không cấm NULL. M hold đề xuất ?string employee, L string: khác PHP contract/audit, không phải DB bắt khách có Ma_NV.
- README chung yêu cầu BE tính vốn RETURN_IN trước CALL, nhưng SP chính thức04:83 đã tính trong sp_bien_dong_ton. Rủi ro tính hai lần có ở cả hai; đề xuất một nơi theo thân SQL, Minh xác nhận trước triển khai hàng trả.
- 13 SP không tự START TRANSACTION/COMMIT/ROLLBACK/EXIT HANDLER; caller mở READ COMMITTED. Cursor CONTINUE HANDLER không phải rollback handler.
- sp_huy_don_hang giải phóng tồn và đổi trạng thái; sp_xac_nhan_tra_hang có side effects phiếu trả; consumer không lặp UPDATE/cộng trừ kho. SP đơn kho lọc Trực Tuyến, POS cần riêng.
- sp_xac_nhan_quyen_gop đã tạo Thanh_Toan và tăng Tong_Da_Nhan, Service không ghi thêm lần nữa.

### Checksum chung M:Database/ = L:PawNest_SQL_v3/

| File | SHA-256 chung (raw bytes) | Phân loại |
| --- | --- | --- |
| 00_Drop_Objects.sql | 7e1e60b8b06b63ff19abbe0b8c45cd1b8a5c4aef4dd79147bdfa536e3994c08c | IDENTICAL |
| 01_Tables.sql | b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f | IDENTICAL |
| 02_Functions.sql | baef78d41fbb2e5a26bc3ab58c3852bbc0d943b8c9624a8054cd6c9785adb3b5 | IDENTICAL |
| 03_Triggers.sql | a1e9b8684aafb28e6d1b1ac110491b16276f6c314ba5640b9f494b3382c82cb9 | IDENTICAL |
| 04_Procedures.sql | 64296708cf672992baa239bcbe12805c32ccc2f60255228b2c7e3d81945d6ee4 | IDENTICAL |
| 05_Views.sql | 224e88dace5b94e287e28f6a7719bda4697a9fa1bccd4bcc869e876ef0ad92c7 | IDENTICAL |
| 06_Events.sql | 01ce65b289e7827a6f62850ed13e237a51f816347a34e333fa759fb5c647fd85 | IDENTICAL |
| 08_Sample_Data_v3.sql | 7a23c9a2163b4b5a2bca2680aed4cd3875b1de426086fb2ee9e7870b3256fb5f | IDENTICAL |
| 09_Test_Cases.sql | 80a4dfec47429f1e3cc3fc53e674dae9cd70fa01634a90dbc639ee266740c72f | IDENTICAL |
| README.txt | 106dd9c90f2f5b93a62a3a4350300c6162e6879db7299aa443e84fc69ce89ee4 | IDENTICAL |

## 5. Shared Core: hàm thực tế và compatibility

PHP hiện tại dùng global functions, không namespace/static/instance; AuthError extends RuntimeException trong app/Core/Auth.php. Auth/Model/Controller/API owner đề xuất Lương, PDO Minh điều phối; consumer Minh/BE/FE. Cùng signature wrapper chưa chứng minh cùng semantics khi dependency khác.

| Hàm/file | Minh | Lương | Dữ liệu/lỗi/điều kiện/transaction | Phân loại |
| --- | --- | --- | --- | --- |
| database; M Core/Database.php, L Config/database.php | (): PDO | Cùng | PDO cache request, không null; PDOException, không tự tx | COMPATIBLE API, CONFLICT vị trí |
| startAuthSession; Core/Auth.php:7 | (): void | Cùng | Trước output, save_path ghi được; RuntimeException mở phiên; không tx | IDENTICAL thân hàm |
| csrfToken; Auth.php:22 | (): string | Cùng | Tự mở phiên/cấp token; lỗi session truyền lên | IDENTICAL |
| checkCsrf; Auth.php:28 | (): void | Cùng | Header X-CSRF-Token; AuthError403 | IDENTICAL |
| endAuthSession; Auth.php:35 | (): void | Cùng | Hủy cookie/session, không tx | IDENTICAL |
| currentUser; Auth.php:45 | (): ?array | Cùng signature, thêm stamp | User/null; PDO/session errors; khác thu hồi phiên, không tx ghi | CONFLICT semantics |
| requireLogin; Auth.php:59 | (): array | Cùng | User hoặc AuthError401; phụ thuộc currentUser đồng bộ | IDENTICAL thân hàm |
| requireRole; Auth.php:64 | (array $roles): array | Cùng | Role strings; User hoặc AuthError401/403 | IDENTICAL thân hàm |
| requireDataScope; Auth.php:74 | (?string $customerId,?string $branchId): void | Cùng | Mã từ DB, role trước scope, AuthError401/403 | IDENTICAL thân hàm |
| accountById; Models/TaiKhoan.php:5 | (string $id): ?array | (string $id,string $credentialStamp): ?array | User/null; L thêm SHA2(hash mật khẩu)=stamp; PDOException; read | CONFLICT signature |
| Credentials; Model:19 | credentialsByEmail(string $email): ?array | credentialsByIdentifier(string $identifier,bool $isEmail): ?array | {Ma_TK,Mat_Khau_Bam}/null, chỉ nội bộ; PDOException/read | CONFLICT name/args |
| createCustomerAccount; Model M:26 L:62 | (string $name,string $email,string $phone,string $hash): array | Cùng code | {Ma_TK,Ma_KH,Ma_VT}; 2 INSERT tự begin/commit/rollback, Throwable lên caller | IDENTICAL nghiệp vụ, không gọi nested tx |
| authField; Controller:5 | (array $body,string $key): string | Cùng | Thiếu/sai string → AuthError400; không tx | IDENTICAL |
| registerAccount; Controller M:13 L:35 | (array $body): array | Cùng signature, thêm confirm | Trả mã; input khác, lỗi400/409/PDO; tx ở Model | CONFLICT payload |
| loginAccount; Controller M:35 L:54 | (array $body): array | Cùng signature, identifier/stamp | User; lỗi400/401/403/session/PDO; session regenerate, không tx ghi | COMPATIBLE email legacy, đổi dependency |
| validEmail/validPhone; Controller L:13/18 | Không có | (string $value): bool | Validation thuần, không tx | MISSING M |
| confirmedPassword; Controller L:23 | Không có | (array $body): string | Confirm/range/NUL; AuthError400 | MISSING M |
| issueResetToken; Model L:27 | Không có | (string $email,string $digest): ?string | Digest binary32; recipient/null; UPDATE+SELECT; PDOException thiếu cột, không tự tx nhiều bước | MISSING M |
| replacePasswordWithToken; Model L:44 | Không có | (string $digest,string $password): bool | Token/expiry/account; cuối UPDATE đổi hash+consume atomic; PDOException | MISSING M |
| requestPasswordReset; Controller L:82 | Không có | (array $body): void | Email;400/503/PDO; Model+mail, không tx bao email | MISSING M |
| resetPassword; Controller L:107 | Không có | (array $body): void | token/password/confirm;400/PDO; không tự login | MISSING M |

User public chung: Ma_TK, Email, Ho_Ten, SDT, Ma_VT, Ten_VT, Ma_KH, Ma_NV, Ma_CN; SDT/hồ sơ/branch nullable theo DDL/join. Consumer dùng currentUser/requireLogin; credentials/stamp không đưa JSON/JS. Không lấy Ma_TK thay Ma_KH/Ma_NV.

Request/Response là code trong public/api/auth.php, không helper class. P.api(path,{method='GET',body}={}) là async function thật trong public/js/Chung.js, Promise envelope hoặc Error. Các ví dụ Auth::user(), Database::getConnection(), Api.get() chưa có implementation hai bên.

## 6. Service liên phân hệ: proposal chưa có PHP implementation

**Cả hai không có app/Services.** KhachHang/NhanVien/ThuCung/SanPham/PhienBanSanPham/DonHang chưa có Model hoặc Service thực tế; chỉ TaiKhoan là Model hàm. SQL có procedure không có nghĩa Service đã triển khai.

Nguồn chữ ký: M:R/integration-contract.md B1–B5; L:R/integration-contract.md bảng Giao diện nghiệp vụ. M đề xuất class global, instance method, __construct(PDO $pdo). L chưa chốt class/namespace/static-instance, đưa PDO vào từng method. Không biến tên file Service trong bảng thành class đã có.

Quy ước input: ID string, tiền DECIMAL-string, nullable đúng signature. M đề xuất DomainException/InvalidArgumentException/LogicException/PDOException; L chưa chốt taxonomy lỗi nghiệp vụ. Các method ghi của cả hai dùng PDO/transaction caller, không tự commit; lookup read không tx ghi. Role/scope/ownership vẫn kiểm phía server. DTO và exception phải chốt trước wiring; toàn bộ mục này **PROPOSED / NOT_IMPLEMENTED / NOT_TESTED** cho PHP Service.

### 6.1. Minh cung cấp, Lương sử dụng

| Chức năng/file dự kiến | Proposal Minh | Proposal Lương | Output/điều kiện/khác biệt cần chốt |
| --- | --- | --- | --- |
| Tồn, app/Services/KhoService.php | tonKho(string $branchId,string $skuId): ?array | getStock(PDO $pdo,string $branchId,string $sku): ?array | Row Kho/Ton_Kho hoặc null; tên và cách truyền PDO khác |
| Đủ tồn, cùng file | duTon(string $branchId,string $skuId,string $quantity): bool | hasAvailability(PDO $pdo,string $branchId,string $sku,int $quantity): bool | string decimal vs int; Ton_Kho DECIMAL16,3. Chốt SKU bán nguyên/vật tư lẻ; recheck under lock |
| Giữ đơn, cùng file | giuDonHang(string $orderId,?string $employeeId): void | hold(PDO $pdo,string $orderId,string $employeeId): void | Nullable actor khác; DB cho NV ghi kho null. Chốt audit khách checkout, không dùng Ma_KH/TK làm NV |
| Release, cùng file | giaiPhongDonHang(string $orderId,string $employeeId): void | release(...): void; docs nói args như hold | L chưa literal full signature; sp_huy_don_hang đổi trạng thái lẫn kho, phải công bố side effects |
| Xuất đơn, cùng file | xuatDonHang(string $orderId,string $employeeId): void | ship(...): void; args như hold | SP online không tự áp POS; snapshot giá vốn, caller tx |
| Nhập trả, cùng file | nhapTraHang(string $returnId,string $employeeId): void | receiveReturn(PDO $pdo,string $returnId,string $employeeId): void | Cùng ý nghĩa; side effects phiếu trả/cost phải rõ; RETURN_IN tính một lần |
| Biến động, cùng file | ghiBienDong(string $warehouseId,string $skuId,string $physicalDelta,string $heldDelta,string $kind,string $documentId,string $employeeId): void | Chưa method riêng | MISSING L; map7 args sp_bien_dong_ton, whitelist kind/chứng từ, không expose ghi kho tùy ý |
| Giá vốn, cùng file | giaVon(string $branchId,string $skuId): ?string | getCost(PDO $pdo,string $branchId,string $sku): ?string | DECIMAL-string/null, không thay cost snapshot đơn cũ |
| Invoice đơn, app/Services/HoaDonService.php | lapDonHang(string $invoiceId,string $orderId): array | createForOrder(PDO $pdo,string $invoiceId,string $orderId): void | Invoice array vs void; SP cần order Hoàn Thành; caller tx |
| Invoice lịch, cùng file | lapDatLich(string $invoiceId,string $bookingId): array | createForBooking(PDO $pdo,string $invoiceId,string $bookingId): void | Array vs void; chi tiết hoàn tất/phụ thu đã xử lý |
| Đọc invoice, cùng file | layHoaDon(string $invoiceId): ?array | getInvoice(PDO $pdo,string $invoiceId): ?array | Invoice/null; chốt nguồn/Tong_Tien/Giam_Gia/Trang_Thai/scope |
| Dòng invoice, cùng file | chiTiet(string $invoiceId): array | getInvoiceLines(PDO $pdo,string $invoiceId): array | list CTHD; phân biệt [] và invoice không tồn tại/quyền |
| Phụ thu, cùng file | tongPhuThu(string $bookingId): string | Chưa method riêng | MISSING L; chỉ Đã Xác Nhận |
| Giảm, cùng file | tongGiamGia(string $sourceType,string $sourceId): string | Chưa method riêng | MISSING L; whitelist nguồn, không nội suy table từ request |
| Bill DTO, cùng file | duLieuInBill(string $invoiceId): ?array | Chưa method riêng, đọc invoice/lines | MISSING signature L; {invoice,lines}/null cần chốt có cần facade |
| Yêu cầu TT, app/Services/ThanhToanService.php | taoYeuCau(array $payment,string $requestKey): array | createRequest(PDO $pdo,array $input,string $requestKey): array | Chốt DTO/ENUM/amount/key và đúng một nguồn DH/DL/QG; không tự Thành Công |
| Kết quả TT, cùng file | ghiNhan(string $paymentId,string $gateway,string $reference,string $paidAmount,?string $employeeId): array | recordResult(PDO $pdo,string $paymentId,string $reference,string $status): void | Amount/gateway/actor khác, array vs void; không tin status client thay xác minh thanh toán |
| Cọc, cùng file | datCoc(string $bookingId,string $amount,string $method,string $requestKey): array | recordDeposit(PDO $pdo,string $bookingId,string $amount,string $reference): void | Key/method vs reference; tạo yêu cầu hay ghi đã trả khác nhau, cần idempotency |
| Đọc TT, cùng file | kiemTra(string $paymentId): ?array | getTransaction(PDO $pdo,string $paymentId): ?array | Payment/null, scope nguồn |
| Công nợ, cùng file | conLai(string $sourceType,string $sourceId): string | getBalance(PDO $pdo,string $invoiceId): string | Source ID vs invoice ID; không chỉ khác tên method; SQL payment gắn DH/DL/QG |
| Hoàn tiền, cùng file | hoanTien(string $originalPaymentId,?string $returnId,string $amount,string $requestKey): array | recordRefund(PDO $pdo,string $paymentId,string $amount,string $reference): void | Thiếu mapping return/gốc/idempotency/output chung; rollback DB không hoàn tiền thật |
| Tra key, cùng file | theoRequestKey(string $requestKey): ?array | Chưa method riêng | MISSING L; so actor/source/payload trước replay |
| Voucher check, app/Services/VoucherService.php | kiemTra(string $code,?string $customerId,string $scope,string $channel,string $subtotal,string $shipping): array | quote(PDO $pdo,string $code,?string $customerId,string $scope,string $channel,string $subtotal,string $shipping): string | Array mã/phạm vi/giảm vs scalar; cùng SP6 IN+OUT giam, lock check trước ghi source |
| Voucher scope, cùng file | dungPhamVi(string $code,string $scope): bool | Chưa riêng | MISSING signature L; query tư vấn không thay check under lock |
| Voucher hạn, cùng file | conHan(string $code,string $at): bool | Chưa riêng | MISSING L; chốt timezone |
| Voucher lượt, cùng file | conLuot(string $code,?string $customerId): bool | Chưa riêng | MISSING L; guest limit theo SQL |
| Voucher tính, cùng file | tinhGiam(string $subtotal,string $value,bool $percent,?string $maximum): string | Chưa riêng | MISSING L; map fn_tinh_tien_giam |
| Voucher ghi, cùng file | ghiNhanSuDung(string $sourceType,string $sourceId,string $code): void | Chưa riêng | SQL đếm Ma_Voucher trên Don_Hang/Dat_Lich, không bịa bảng usage để INSERT |
| Voucher hủy, cùng file | xuLyHuy(string $sourceType,string $sourceId): void | Chưa riêng | Chốt chính sách trạng thái/hoàn lượt; không tự quyết nghiệp vụ |

### 6.2. Lương cung cấp, Minh sử dụng

File/class M chỉ dự kiến dưới app/Services; L chưa chốt file/class/namespace lookup. Owner Lương, consumer Minh; lookup null/list/bool, lỗi PDO truyền caller, không tự begin/commit. Auth/TaiKhoan thực tế ở mục5.

| Dữ liệu / file-class M đề xuất | Proposal Minh | Proposal Lương | Output/điều kiện và thiếu sót |
| --- | --- | --- | --- |
| Khách, KhachHangService.php | lay(string $customerId): ?array | getCustomer(PDO $pdo,string $customerId): ?array | Ma_KH/Ma_TK/họ tên/email/phone, nullable đúng SQL |
| Thú, ThuCungService.php | lay(string $petId): ?array | getPet(PDO $pdo,string $petId): ?array | Ma_TC/Ma_KH/tên/cân nặng/trạng thái; decimal-string |
| Chủ thú, cùng file | thuocKhach(string $petId,string $customerId): bool | ownsPet(PDO $pdo,string $petId,string $customerId): bool | Kiểm hoạt động/chủ từ DB |
| NV, NhanVienService.php | lay(string $employeeId): ?array | getEmployee(PDO $pdo,string $employeeId): ?array | Ma_NV/Ma_TK/Ma_CN nullable/Trang_Thai; sửa DTO M cho đúng schema |
| Branch NV, cùng file | thuocChiNhanh(string $employeeId,string $branchId): bool | worksAt(PDO $pdo,string $employeeId,string $branchId): bool | Chốt branch nullable và trạng thái làm việc |
| NV đang làm, cùng file | dangLamViec(string $employeeId): bool | Không riêng, docs nói lọc trạng thái | MISSING signature L; có thể dùng lookup nếu đủ |
| SP, SanPhamService.php | lay(string $productId): ?array | getProduct(PDO $pdo,string $productId): ?array | Mã/tên/trạng thái/mô tả/đơn vị cần cho kho |
| SKU, cùng file | laySku(string $skuId): ?array | getSku(PDO $pdo,string $sku): ?array | Phien_Ban_SP.Ma_SKU/Ma_SP/Gia_Ban/Trang_Thai; chưa class PhienBanSanPham thật |
| SKU tồn tại, cùng file | skuTonTai(string $skuId): bool | Chưa riêng | Có thể dựa lookup null, tránh query dư |
| SKU hoạt động, cùng file | skuHoatDong(string $skuId): bool | isActiveSku(PDO $pdo,string $sku): bool | Chốt trạng thái cả SP/SKU theo nghiệp vụ |
| Đơn, DonHangService.php | lay(string $orderId): ?array | getOrder(PDO $pdo,string $orderId): ?array | Khách nullable/branch/trạng thái/tiền/giảm/phí/nguồn |
| Dòng đơn, cùng file | chiTiet(string $orderId): array | getOrderLines(PDO $pdo,string $orderId): array | Snapshot SKU/lượng/giá/cost/giảm phân bổ, không giá catalog mới |
| Data invoice, cùng file | duLieuLapHoaDon(string $orderId): ?array | Chưa riêng, order+lines | MISSING signature L; chốt cần facade hay không |
| Trạng thái đơn, cùng file | trangThai(string $orderId): ?string | getOrderStatus(PDO $pdo,string $orderId): ?string | ENUM SQL/null; lookup không thay authorization |

Khuyến nghị chốt method tối thiểu có consumer và một kiểu PDO/tên/DTO trước. Không buộc tạo mọi method hỗ trợ của một proposal. Constructor PDO là phương án hợp lý để thấy cùng connection nhưng vẫn cần cả hai duyệt, không coi proposal Minh tự động tốt hơn. Không tạo implementation kho/tài chính/Auth thứ hai.

## 7. ID quyết định trùng số nhưng khác nội dung

| Nội dung | ID Minh | ID Lương |
| --- | --- | --- |
| SQL baseline | D01 | D01 |
| Stash demo/Auth server | D02 | Chưa riêng |
| Môi trường/timezone | D03,D18 | D18; server ở environment |
| PDO/path | D04 | D02 |
| Session/Auth/guards | D05 | D04,D05 |
| Router | D06 | D06 |
| Request/Response/JSON | D07 | D07,D08 |
| AJAX | D08 | D09 |
| Transaction | D09 | D10 |
| Kho/cost | D10 | D11 |
| Invoice | D11 | D12 |
| Payment/refund | D12 | D13 |
| Voucher | D13 | D14 |
| File editor | D14 | D16 |
| User/Pet/Employee/Product/Order | D15 | D15 |
| Commit nền | D16 | Git workflow/checklist, chưa riêng |
| Actor kho nullable | D17 | Kho hold signature, chưa riêng |
| Ignore config | Một phần D04/D14 | D03 |
| Confirm/reset rollout | Chưa riêng | D17 |

Đề xuất sau duyệt dùng ID theo chủ đề DB-BASELINE, CORE-PDO, AUTH-SESSION, AUTH-REGISTER, AUTH-RESET, ROUTE-SOURCE, TX-OWNER, STOCK-RETURN, API-JSON, FE-AJAX, FILE-OWNER, ENV-TIMEZONE, GIT-BASELINE; giữ alias ID cũ để không mất lịch sử. Chưa sửa pending-decisions hiện có.

## 8. Đề xuất Shared Skill chính thức và phát triển song song

### Giữ, thay và bổ sung sau phê duyệt

Giữ phần tương thích: PHP thuần MVC+Service khi cần; database():PDO; prepared/native/utf8mb4; guard role→scope/CSRF; URL ?trang=; envelope success/message/data/csrf_token; P.api same-origin; một chủ transaction/cùng PDO; một editor/shared file; ba trục trạng thái; không fake production và không coi lint là E2E.

Cần cập nhật: nguồn Database/ và checksum; casing config/nơi khai báo PDO; nguồn route thực nạp; Auth stamp/signature/phiên cũ; confirm/register; reset migration/UTC/SMTP/UI; NhanVien.Ma_CN nullable; ID decision; method/DTO/exception/transaction của Service; FE owners; bằng chứng tests và commit nền. Đề xuất hợp nhất thành **0.1.1-draft** trước; chỉ phát hành bản chính thức sau xác nhận owner/consumer và commit/hash bất biến. Chưa nâng version ở đợt này.

### Shared file cần một editor

| File/nhóm | Editor đề xuất | Người review/consumer |
| --- | --- | --- |
| Database/**, config mẫu, Core/Database.php | Minh | Lương compatibility; reset schema cần cả hai |
| Core/Auth.php, Models/TaiKhoan.php, Controllers/AuthController.php, public/api/auth.php, docs/API_Auth.md | Lương | Minh DB/contract, FE payload |
| public/index.php, routes/web.php | Minh integrator từng đợt | Lương + FE route/Auth |
| public/js/Chung.js, layout/components/CSS chung | Mỹ hoặc Định, chưa chốt ai | FE còn lại + BE cả hai |
| XacThuc.js và Views/XacThuc | FE được giao Auth UI | Lương confirm/identifier/reset |
| AGENTS/Skill/docs integration, .gitignore và metadata baseline | Minh điều phối từng đợt | Cả4 review phần liên quan |

Phân công này PROPOSED, chưa cấp quyền sửa source. User xác nhận Mỹ/Định là Frontend, chưa xác nhận ai phụ trách khách hàng và ai quản trị. Không suy từ thứ tự tên; editor phải ghi phạm vi/base commit/thời điểm bàn giao khi bắt đầu sửa shared file.

### Việc có thể làm độc lập và phần cần chờ

- **Minh**, khi được giao triển khai: Model/mapping SQL chi nhánh-kho/dịch vụ/phòng; logic giá/phụ thu/availability/báo cáo và fixture/tests dựa DB chính thức. Không phải đợi mọi CRUD Lương. Endpoint thật vẫn cần Auth/guards và contract chốt.
- **Lương**, khi được giao: validation/auth tests, khách/NV/thú/catalog/SKU/giỏ và hợp đồng dữ liệu tối thiểu. Không cần đợi toàn bộ kho/tài chính Minh; không tự áp migration reset hoặc sửa FE chưa được giao.
- **Mỹ/Định**, khi được giao: API requirements theo màn hình, mapping dữ liệu/loading/error/empty, tài liệu UI. Giữ demo/UI khi API chưa sẵn; không báo lưu DB/thu tiền trước response thật.
- **Chờ thống nhất trước wiring**: config/PDO; Auth stamp/nhóm file; confirm; reset migration+email+trang đích; Service signatures/DTO/nullability/errors; transaction/actor/release side effects; POS, RETURN_IN cost, invoice/payment/voucher/replay; editor shared.
- **Nghiệm thu chung**: checkout→hold/cancel/out; return→stock/refund; invoice/cọc/payment; booking→Auth/Pet/Employee/room lock; quyên góp→finance; FE success/error/auth/network. Fixture/lint độc lập không đủ chứng minh các luồng này.

### Quy định tài liệu bắt buộc đề xuất cho cả4 thành viên

Các đường dẫn mới bên dưới là đề xuất, chưa tạo trong đợt khảo sát. Chỉ thêm quy định vào Skill sau phê duyệt.

| Hồ sơ | Người chịu trách nhiệm | Nội dung tối thiểu trước merge |
| --- | --- | --- |
| Nhật ký mỗi thành viên | Minh, Lương, Mỹ, Định mỗi người một nhật ký | Ngày/branch/HEAD, phạm vi/file đổi, quyết định/consumer, test/evidence, giới hạn, việc tiếp. Giữ NhatKyThucHien-Minh.md; đề xuất thêm Luong/My/Dinh, không ghi thay người khác |
| Mô tả chức năng Backend | BE owner, có thể docs/features/<module>.md | Use case/input/output, quyền/scope, schema/routine, trạng thái/side effects, transaction/lock/replay, lỗi/ca nghiệm thu |
| Mô tả giao diện | FE owner, có thể docs/ui/<screen>.md | Route/View/JS/CSS, demo/thật, hành vi/loading/error/empty/responsive, mapping/API dependency, bằng chứng hiển thị |
| API Contract | BE owner, FE consumer ký nhận | ID/method/endpoint/query/body/types/nullable/format, response/status/errors/CSRF, quyền/handler/signature, side effects/idempotency, version/test; docs/API.md làm index đến nguồn chi tiết duy nhất |
| API Requirements | FE owner gửi BE | Field/dữ liệu, lọc/phân trang/sort, action, validation/lỗi UI, loading/trống, ngày/tiền, ưu tiên; BE phản hồi khả năng/dependency |
| Kết quả kiểm thử | Người thực chạy | Test ID, code/SQL hash, env/fixture, steps/expected/actual, trạng thái, evidence không secret; không dùng test lịch sử ký phiên bản mới |
| Bàn giao trước mỗi merge | Chủ branch → integrator + consumers | Commit nền/đích, file/ownership, thay đổi schema/API/UI/contract, compatibility/migration duyệt, test/lỗi/dependency, rollback/revert an toàn, người nhận review |

Ghi nhật ký không thay test; cùng version không chứng minh cùng nội dung; không ghi password/token/cookie/secret vào hồ sơ.

### Đồng bộ cho cả nhóm sau khi được phép

1. Minh/Lương duyệt quyết định ở mục9; Mỹ/Định xác nhận màn hình/API/file shared mình phụ trách.
2. Integrator tạo một bộ Skill hợp nhất theo review, kèm DB hash và các thay đổi runtime/API/FE được giao; không giữ hai bộ quy chuẩn chính thức.
3. Chọn commit nền đủ runtime+docs, review diff/secret/ignore. Commit/push theo ủy quyền riêng, không tự làm lần này.
4. Cả4 lấy đúng commit/version/SQL hash khi working tree an toàn, không ghi đè local. Cấu hình cá nhân không đồng bộ Git.
5. Mỗi người đọc AGENTS/Skill/contract/owner/dependency, xác nhận nhận bản và chạy checks liên quan; tích hợp trên branch thử được phép rồi xét merge main theo nghiệm thu.

## 9. Quyết định cần phê duyệt

| Quyết định | Phương án đề xuất | Người xác nhận |
| --- | --- | --- |
| Nguồn SQL | Database/ của M đã được user chọn; giữ checksum chung; không import lại | Minh nguồn đã xác nhận, Lương kiểm schema thực tương ứng |
| PDO/path/case | config chữ thường, cấu hình tách Core, giữ database():PDO, cập nhật require/ignore đồng bộ | Minh+Lương |
| Auth rollout | Giữ cơ chế stamp L nếu chấp nhận thu hồi phiên cũ, ghép đủ nhóm file/tests; stamp không cần cột DB mới | Lương+Minh |
| Register | Giữ confirm theo nhu cầu mới và FE cập nhật cùng đợt trước bật, hoặc chốt chuyển tiếp rõ | Lương+Minh+FE Auth |
| Reset | Có duyệt2 cột+UNIQUE? URL/trang FE, SMTP, UTC, test trước bật? | Minh(schema)+Lương+FE |
| Service conventions | Constructor PDO hay mỗi method; một bộ tên/namespace; output invoice/voucher, amount/quantity/nullability/errors | Minh+Lương |
| Transaction/side effects | Owner checkout/booking/return; release/cancel/return; cost một lần; payment/replay/lock/POS | Minh+Lương |
| Route source | routes/web.php được index nạp, không duy trì2 whitelist | Minh+Lương |
| Ownership FE/shared | Mỹ/Định màn nào, editor theo đợt, API/FE requirements một nguồn | Cả4 |
| Version/IDs/tài liệu | Hợp nhất theo chủ đề, draft/hash, nhật ký/spec/API requirements/tests/handover trước merge | Cả4 |

Các phương án là **PROPOSED**, không phê duyệt ngầm. Chỉ nguồn tham chiếu L và DB M đã được user xác nhận trong chat. **Dừng ở báo cáo, chờ phê duyệt trước cập nhật Shared Skill chính thức.**

## 10. Kiểm tra thực tế và giới hạn

| Kiểm tra | Kết quả | Giới hạn |
| --- | --- | --- |
| PHP lint M | 119 file,0 lỗi | app/config/public/routes/tests; không chứng minh nghiệp vụ chạy |
| PHP lint L | 116 file,0 lỗi | app/Config/public/routes archive; chỉ parse, không thực thi app |
| M tests/check-structure.php | 67 checks,0 failures,33 routes | Cấu trúc/dependency, không HTTP hoặc DB ghi/auth success |
| SQL checksum | 10/10 chung bằng raw SHA-256 | Không import hoặc xác minh schema live |
| Skill/code compare | Skill hash khác,16 references khác byte; Chung.js/XacThuc.js giống byte; web.php cùng dòng khác newline cuối | Khác biệt View/JS/CSS sườn phần lớn chỉ line endings, không format lại |
| Link tài liệu | Không thấy link nội bộ hỏng trong22 docs lõi mỗi bên | Plain-text đường dẫn lịch sử vẫn có thể lỗi thời, như PawNest_SQL_v3 của M |
| Lịch sử Auth L | Đọc API_Auth.md/checklist | Pass MySQL/SMTP mock do tài liệu L báo, chưa tái chạy; chưa UI/mail thật hoặc DB chính thức |
| Git | Kiểm đầu/cuối, diff --check | Giữ mọi thay đổi cũ, báo cáo untracked; không commit/push/merge/hook/telemetry |

Không đọc cấu hình secret cá nhân hoặc xuất password/hash mật khẩu/token. Không gửi mail hoặc ghi DB. Không khẳng định MySQL live phía L từ archive, không khẳng định toàn hệ thống hoạt động. Không có Use Case/Activity/Sequence/ERD riêng được cung cấp để đối chiếu ngoài code/SQL và tài liệu hiện có; chưa khảo sát nội dung ZIP bàn giao cũ.

Kiểm chứng phạm vi cuối: SHA-256 của **549 file có sẵn không đổi**; chỉ thêm docs/integration/shared-skill-comparison.md. Báo cáo đã kiểm UTF-8 không BOM, whitespace và số cột bảng; không có lỗi định dạng. git diff --check đạt (cảnh báo LF/CRLF ở nhật ký cũ không phải thay đổi của đợt này).
