# PawNest · Phản hồi kỹ thuật phía Lương

## Phạm vi đối chiếu

Checkout đang ở `luong`, HEAD `344b13f`, với các thay đổi cục bộ chưa commit về Auth, Config, tài liệu, route và vị trí thư mục SQL. Báo cáo của Minh tại `docs/shared-skill-comparison.md` dùng snapshot ZIP của Lương. Bản trong repo và bản Downloads trùng SHA-256. ZIP bàn giao `BanGiao/PawNest-luong-2026-12-11.zip` có cùng hash SKILL với báo cáo của Minh. Working tree hiện dùng cùng nhãn Skill `0.1.0-draft`, nhưng một số reference đã cập nhật sau khi đổi reset và đường dẫn SQL. Nhãn phiên bản chưa định danh duy nhất nội dung.

Đã đọc AGENTS, SKILL, 16 reference, báo cáo Minh, README, API, phân quyền, nhật ký Minh, PHP/JS liên quan và SQL. Dữ liệu của phía Minh được trích theo báo cáo, chưa kiểm tra checkout trực tiếp của Minh. Bản Lương trong ZIP và hiện tại có cùng byte ở `Config/database.php`, `app/Core/Auth.php`, `public/api/auth.php`, `public/index.php`, `routes/web.php`, `Chung.js` và `XacThuc.js`. Controller, Model và tài liệu mô tả reset đã thay đổi. Script ALTER đề xuất trong ZIP đã được gỡ. Mười file SQL trong `database/` khớp byte với snapshot cũ và checksum công bố của Minh. Working tree của Lương dùng casing `database/`; casing `Database/` là của Minh theo báo cáo.

Các mức dưới đây là **ý kiến đề xuất của phía Lương**, chờ xác nhận của người phụ trách. IMPLEMENTED chỉ sự có mặt của code. TESTED chỉ các ca đã chạy thành công trong [kết quả thử](luong-test-results.md). PARTIAL chỉ luồng thiếu tầng tích hợp. PROPOSED chỉ thiết kế. BLOCKED chỉ hạng mục đang thiếu điều kiện chạy hoặc chốt.

## Phản hồi quyết định

### BE-DATABASE · AGREE

- **Minh đề xuất** giữ Database/ của Minh, 10 file nền và quyền quản lý schema của Minh. Mọi thay đổi sau baseline đi qua migration.
- **Lương đối chiếu** `database/01_Tables.sql` và metadata live có các bảng Auth nền. Mười hash file trùng báo cáo. Code hiện đọc Tai_Khoan, Vai_Tro, Khach_Hang, Nhan_Vien, Chi_Nhanh. Đăng ký chèn Tai_Khoan và Khach_Hang. Reset chỉ cập nhật Mat_Khau_Bam với điều kiện, hai cột reset cũ vắng mặt.
- **Đề xuất cuối** dùng bộ byte/hash của Minh làm baseline. Chốt casing thư mục một lần theo commit tích hợp. Auth hiện **không yêu cầu migration, bảng, cột hay index mới**. Kiểm tra live của Lương gồm kết nối, metadata chọn lọc và chạy năm bảng gốc trên DB tạm. Chưa chứng minh toàn bộ schema live trùng với DDL.
- **Sau khi thống nhất** chỉ đồng bộ đường dẫn trong README và tài liệu SQL/Skill. Nếu nghiệp vụ tương lai thật sự cần schema mới, Minh soạn migration có review và test riêng.

### BE-PDO · AGREE_WITH_CHANGES

- **Minh đề xuất** `config/` chữ thường chứa cấu hình, `app/Core/Database.php` giữ một hàm `database(): PDO`.
- **Lương đối chiếu** hàm thật ở `Config/database.php:4`, Model nạp qua `app/Models/TaiKhoan.php:3`. PHP dùng hàm global, không namespace. PDO kết nối utf8mb4, exception, native prepares và FETCH_ASSOC, một instance trong request. Auth/Controller gọi qua Model, router và API nạp cùng chuỗi require.
- **Đề xuất cuối** dùng cấu trúc Minh sau khi đối chiếu triển khai thực của Minh. Giữ nguyên signature, các tùy chọn, DSN mặc định `paw_nest` và biến môi trường đang dùng. Đổi đường dẫn ở cùng một lần tích hợp, dùng bước rename trung gian trong Git nếu Windows cần để ghi nhận casing. Cấu hình local giữ từng máy. Không nạp hai definition. Việc này chỉ cần đổi wire-up PDO, nghiệp vụ Auth vẫn dùng hợp đồng cũ.
- **File cần sửa sau duyệt** `app/Core/Database.php`, `config/database.php`, `config/database.example.php`, `app/Models/TaiKhoan.php`, README và .gitignore. Rule hiện ghi `/Cdonfig/database.local.php`, nên có nguy cơ đưa file riêng vào staged diff nếu chọn cả thư mục.

### BE-AUTH · AGREE

- **Minh đề xuất** giữ Auth Lương và credential_stamp, ghép đồng bộ Session/Model/Controller/API.
- **Lương đối chiếu** `Auth.php:45` đọc `accountById($id, $stamp)`, `TaiKhoan.php:5` đối chiếu SHA-256 của hash hiện tại, `AuthController.php:57` tạo stamp lúc login. Lấy Ma_TK, Ma_KH, Ma_NV, Ma_VT, Ma_CN từ hồ sơ `requireLogin()` hoặc `requireRole()`. Các ca session, role và scope đã chạy trên DB thử.
- **Đề xuất cuối** giữ cả nhóm Lương. Session từ bản trước stamp buộc login lại khi rollout. Minh dùng role guard trước scope guard và lọc SQL theo bản ghi thực. Scope không thay quyền thao tác, và hồ sơ thiếu Ma_CN phải được xử lý theo quyền từng API. Không tạo Auth/middleware song song.
- **File cần đồng bộ** `app/Core/Auth.php`, `app/Models/TaiKhoan.php`, `app/Controllers/AuthController.php`, `public/api/auth.php`, tài liệu API và phần guard HTML trong `public/index.php`. Xem [hợp đồng hàm](luong-auth-contract.md).

### BE-REGISTER · AGREE_WITH_CHANGES

- **Minh đề xuất** giữ `password_confirmation`, BE so sánh hai mật khẩu và FE gửi đủ trường.
- **Lương đối chiếu** `AuthController.php:26/38` yêu cầu confirm và kiểm định dạng. `TaiKhoan.php:46` ghi hai bảng trong cùng transaction; UNIQUE Email/SDT trả 409. `XacThuc.js:13–28` tạo JSON từ form thực tế thiếu confirm, API trả 400.
- **Đề xuất cuối** giữ confirm bắt buộc và triển khai UI cùng đợt hợp nhất đăng ký. Chỉ nghiệm thu luồng màn hình khi FE gửi đủ trường và chạy qua cả success, 400, 409. Backend API hợp lệ đã TESTED, đăng ký từ form hiện tại BLOCKED.
- **File cần đồng bộ** Controller, Model, endpoint và `docs/API_Auth.md`. FE phụ trách xác thực sửa `public/js/XacThuc.js` cùng view liên quan nếu cần, theo phân công Mỹ/Định. [Request/response](luong-integration-input.md).

### BE-PASSWORD-RESET · AGREE_WITH_CHANGES

- **Minh đề xuất** giữ reset Lương, migration riêng và chỉ bật khi đủ điều kiện. Migration trong báo cáo đúng với ZIP đã đối chiếu.
- **Lương đối chiếu** checkout hiện có `passwordResetSignature()`, `takePasswordResetQuota()`, `resetPassword()` trong Controller và `activeResetAccount()`, `updateResetPassword()` trong Model. Token HMAC-SHA256 hạn 900 giây ràng buộc email và hash hiện hành. UPDATE đối chiếu trạng thái, email, hash cũ và hạn. Dùng lại hoặc tranh chấp cùng token bị chặn. Check stamp thu hồi phiên cũ. DB live có 0 cột reset cũ. Hai action TESTED bằng SMTP giả lập và DB tạm. Luồng từ hộp thư thật và trang reset còn BLOCKED.
- **Đề xuất cuối** giữ HMAC hiện tại và loại yêu cầu Reset_Token_Hash, Reset_Expires_At cùng index khỏi kế hoạch. Trước bật cần khóa ngẫu nhiên 32 byte, relay, thư mục quota dùng chung, URL HTTPS và trang FE đọc fragment. Thống nhất giữ token cũ hết hiệu lực khi triển khai. Xác nhận cấu hình web server để quota thấy địa chỉ IP khách thật.
- **File cần đồng bộ** Controller, Model, Auth, auth endpoint, `docs/API_Auth.md`; FE owner bổ sung luồng request/token landing. Môi trường cấu hình bên ngoài repo.

### BE-ROUTER · AGREE_WITH_CHANGES

- **Minh đề xuất** `public/index.php` nạp `routes/web.php`, giữ `index.php?trang=...`.
- **Lương đối chiếu** index ở dòng 276 còn dùng bảng nội bộ. Hai bảng so sánh có 33/33 entry trùng và mọi view/JS đăng ký tồn tại. `public/index.php:314–329` xử lý Auth/role/redirect. API xác thực chạy riêng với `action`.
- **Đề xuất cuối** chuyển duy nhất bảng route HTML sang file được nạp, giữ khối guard, tham số, fallback 404, view, asset và API entry Lương. Test danh mục route bằng khách, VT01, staff và input query lỗi trước bỏ whitelist cũ. Không copy nguyên index từ nhánh kia nếu thay mất guard.
- **File cần sửa sau duyệt** `public/index.php`, `routes/web.php` và test route. API cần chạy hồi quy cùng đợt.

### BE-SERVICE · NEED_DISCUSSION

- **Minh đề xuất** constructor nhận PDO, một connection cho mọi Service con, method tên Việt không dấu và giữ Core.
- **Lương đối chiếu** checkout chỉ có Model TaiKhoan, Controller Auth và hàm Core. `app/Services/` chưa có. Proposal cũ của Lương truyền PDO vào từng method. Hai bên khác kiểu số lượng, actor, DTO hóa đơn/voucher và nguồn ID công nợ. Chuyển constructor không ảnh hưởng Auth hiện tại.
- **Đề xuất cuối** dùng constructor `__construct(PDO $pdo)` với một instance được cấp bởi caller, tên method Việt không dấu cho nghiệp vụ mới. Giữ tên Core hiện hành. Chốt tập tối thiểu, dữ liệu nullable, mã lỗi và side effects trước khi viết. POS, hoàn tiền và idempotency cần chốt kỹ hơn.
- **File dự kiến sau duyệt** các Service theo [ma trận yêu cầu](luong-service-requirements.md) và test cạnh nghiệp vụ. Tên file/class trong ma trận là proposal.

### BE-TRANSACTION · AGREE_WITH_CHANGES

- **Minh đề xuất** một Service cha sở hữu transaction, con dùng cùng PDO và không lặp write của SQL.
- **Lương đối chiếu** `database/04_Procedures.sql:2,57–305,333–485`. Procedure dùng row lock và SIGNAL, caller quản lý READ COMMITTED. Đăng ký là ngoại lệ có sẵn, Model tự mở transaction cho hai INSERT. Reset dùng một UPDATE có điều kiện.
- **Đề xuất cuối** cha sở hữu transaction theo use case. `DonHangService` điều phối tạo đơn và giữ tồn, `TraHangService` điều phối nhận hàng trả, bước callback/đối soát mở transaction sau khi xác minh giao dịch ngoài DB. Dùng lại side effects của SP trong bảng bên dưới. Chốt chính sách POS, rollback và replay trước wiring.
- **File cần sửa sau duyệt** các Service nghiệp vụ/Model, test tích hợp và quy ước transaction. Giữ SQL hiện hành cho phần đã khớp, nêu thay đổi SQL qua migration do Minh review khi cần.

| Luồng | Side effects SQL hiện có và rủi ro wiring |
|---|---|
| Tạo đơn và giữ | `sp_giu_cho_don_hang` áp cho online chờ thanh toán/xử lý, khóa đơn rồi tăng giữ qua ORDER_HOLD. Không gọi lặp sau khi đã giữ. Request_Key UNIQUE ở Don_Hang giúp nhận diện replay theo nguồn và payload. |
| Xuất và hủy | `sp_xuat_kho_don_hang` chốt giá vốn vào dòng đơn, giảm tồn/giữ và chuyển Đang Giao. `sp_huy_don_hang` giảm giữ và chuyển Đã Hủy. Caller xử lý lý do/quyền trước CALL. Không trừ kho hoặc chuyển trạng thái lần hai. |
| POS | ENUM POS_OUT tồn tại. Bộ SP xử lý order kho hiện lọc Trực Tuyến. Còn cần chốt thao tác bán tại quầy, giá vốn, trạng thái, thanh toán và khóa. |
| Trả hàng | `sp_xac_nhan_tra_hang` nhập đủ điều kiện và đánh dấu Đã Nhận Hàng. `sp_bien_dong_ton` đã dùng giá vốn bán để tính bình quân RETURN_IN. README SQL hướng dẫn BE tính trước, cần Minh đính chính để tránh tính hai lần. |
| Thanh toán và hoàn tiền | Thanh_Toan có Request_Key UNIQUE, cặp gateway/reference UNIQUE và ràng buộc một nguồn. Refund có Ma_TT_Goc. Chốt gateway, giới hạn hoàn và trạng thái trễ. Ghi bút toán với idempotency. Gọi gateway ngoài lock, đối soát riêng. |
| Quyên góp | `sp_xac_nhan_quyen_gop` đã INSERT Thanh_Toan, đổi Quyen_Gop và tăng tổng chiến dịch. Chỉ một đường xác nhận tài chính. |
| Đặt lịch/voucher/hóa đơn liên quan | `sp_kiem_tra_voucher` khóa và trả OUT discount, cần cùng transaction với ghi nguồn. `sp_lap_hoa_don_*` đã tạo Hoa_Don/CTHD và phát hành. Giữ snapshot, tránh INSERT lại. |

### INT-API · AGREE_WITH_CHANGES

- **Minh đề xuất** tái sử dụng `P.api()`, envelope hiện có, status và CSRF chung.
- **Lương đối chiếu** endpoint Auth giữ `success, message, data, csrf_token`. `Chung.js:67–89` gửi cùng origin, cập nhật token khi thành công. API bootstrap của khách trả CSRF ngay trong 401, helper hiện ném lỗi trước khi cập nhật token đó.
- **Đề xuất cuối** giữ JSON và HTTP status hiện tại. Với frontend đang nạp layout, dùng bootstrap server. Với client độc lập, chốt xử lý 401 bootstrap và token mới sau lỗi/phiên cũ. FormData, field errors, status 422 và quy ước lỗi mạng là việc cần Mỹ/Định xác nhận.
- **File sau duyệt** tài liệu Integration Skill và API, `public/js/Chung.js` nếu FE xác nhận bổ sung hành vi. Không thay đổi hợp đồng đang chạy bằng việc sửa naming hoặc status đơn phương.

### BE-OWNERSHIP · AGREE

- **Minh đề xuất** một editor cho mỗi shared file, Minh SQL/PDO, Lương Auth.
- **Lương đối chiếu** nhóm bằng chứng Auth ở Core/Model/Controller/API. `public/index.php`, route map, .gitignore, config relocation, `Chung.js`, layout và tài liệu API/Skill có consumer hai bên và FE.
- **Đề xuất cuối** Lương sở hữu logic `app/Core/Auth.php`, `app/Models/TaiKhoan.php`, `app/Controllers/AuthController.php`, `public/api/auth.php`, `docs/API_Auth.md`. Minh phụ trách SQL/PDO. Chốt integrator cho index/route và editor FE cho Chung/Views. Mỹ/Định tự xác nhận màn hình mình nhận.
- **File sau duyệt** quyền sở hữu trong tài liệu, .gitignore theo Config mới, editor sửa shared file đúng đợt. [Danh sách Shared Core](luong-shared-core-review.md).

### BE-SKILL · AGREE

- **Minh đề xuất** tách `pawnest-backend`, `pawnest-frontend`, `pawnest-integration` theo đối tượng sử dụng.
- **Lương đối chiếu** checkout đang có một Skill 0.1.0-draft. Hai bản ở báo cáo khác checksum. ID D03/D17 có nghĩa khác nhau ở mỗi bên.
- **Đề xuất cuối** khi bốn bên xác nhận, gom quy chuẩn BE, FE và giao tiếp vào ba phạm vi theo nhu cầu. Một nguồn duy nhất cho contract API/Service, dùng tên quyết định theo chủ đề và giữ alias cũ. Chọn commit/hash baseline trước phát hành.
- **File sau duyệt** AGENTS, các Skill và link reference/contract dưới docs. Bản review này chỉ cung cấp đầu vào.

## Các điểm cần Minh xác nhận

**4 AGREE, 6 AGREE_WITH_CHANGES, 0 DISAGREE, 1 NEED_DISCUSSION, 0 UNVERIFIED** ở cấp quyết định. Implementation trên máy Minh và một số hành vi môi trường đích vẫn chưa xác minh.

1. Casing SQL/Config, một nơi định nghĩa PDO, options và cho phép phiên cũ đăng nhập lại.
2. Giữ HMAC không migration cho reset, phối hợp FE chốt confirm và trang nhận fragment, chọn môi trường SMTP thật.
3. Constructor PDO, method tối thiểu, nullable Ma_CN/actor, DECIMAL-string, output hóa đơn/voucher, công nợ theo nguồn.
4. Chốt transaction và idempotency cho hold, cancel, ship, POS, RETURN_IN và đối soát thanh toán.
5. Chỉ định người sửa router, helper FE, tài liệu chung và commit baseline. Chờ cả hai Backend thống nhất trước khi cập nhật Shared Core hoặc Skill.
