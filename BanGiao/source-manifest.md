# PawNest · Auth Source Latest

## Nguồn xuất

- Branch: luong
- HEAD: 344b13f1211327b5d11d0df0521a43308c634f42
- Bản xuất từ working tree, đối chiếu với review phía Lương ngày 11/12/2026.
- Mã nguồn trong repository được sao chép nguyên byte. Mẫu Password Reset và manifest chỉ là tài liệu của gói xuất.
- ZIP này tập trung vào Auth và dependency của router hiện tại. Mã CSS/JS/view demo đã có trong router đi kèm để giữ đúng route khi chạy độc lập.

### Thay đổi chưa commit

Đây là kết quả git status trước khi tạo gói, lọc thông tin cấu hình cá nhân. D và ?? của thư mục SQL phản ánh việc nội dung nền chuyển sang database/. Dùng bảng SHA-256 ở cuối để xác định file nào thực sự nằm trong bản xuất.

```text
M .gitignore
 D PawNest_SQL_v3/00_Drop_Objects.sql
 D PawNest_SQL_v3/01_Tables.sql
 D PawNest_SQL_v3/02_Functions.sql
 D PawNest_SQL_v3/03_Triggers.sql
 D PawNest_SQL_v3/04_Procedures.sql
 D PawNest_SQL_v3/05_Views.sql
 D PawNest_SQL_v3/06_Events.sql
 D PawNest_SQL_v3/08_Sample_Data_v3.sql
 D PawNest_SQL_v3/09_Test_Cases.sql
 D PawNest_SQL_v3/README.txt
 M README.md
 D app/Config/database.example.php
 D app/Config/database.php
 M app/Controllers/AuthController.php
 M app/Core/Auth.php
 M app/Models/TaiKhoan.php
 M docs/API.md
 M docs/PhanQuyen.md
 M public/api/auth.php
?? .agents/skills/pawnest-development/SKILL.md
?? .agents/skills/pawnest-development/references/ajax-conventions.md
?? .agents/skills/pawnest-development/references/api-contract.md
?? .agents/skills/pawnest-development/references/architecture.md
?? .agents/skills/pawnest-development/references/authentication.md
?? .agents/skills/pawnest-development/references/business-rules.md
?? .agents/skills/pawnest-development/references/coding-conventions.md
?? .agents/skills/pawnest-development/references/database.md
?? .agents/skills/pawnest-development/references/dependency-matrix.md
?? .agents/skills/pawnest-development/references/environment.md
?? .agents/skills/pawnest-development/references/file-ownership.md
?? .agents/skills/pawnest-development/references/frontend-integration.md
?? .agents/skills/pawnest-development/references/git-workflow.md
?? .agents/skills/pawnest-development/references/integration-contract.md
?? .agents/skills/pawnest-development/references/responsibilities.md
?? .agents/skills/pawnest-development/references/testing.md
?? .agents/skills/pawnest-development/references/transaction.md
?? AGENTS.md
?? BanGiao/PawNest-luong-2026-12-11.zip
?? BanGiao/PawNest_Luong_Backend_Review.zip
?? Config/database.example.php
?? Config/database.php
?? database/00_Drop_Objects.sql
?? database/01_Tables.sql
?? database/02_Functions.sql
?? database/03_Triggers.sql
?? database/04_Procedures.sql
?? database/05_Views.sql
?? database/06_Events.sql
?? database/08_Sample_Data_v3.sql
?? database/09_Test_Cases.sql
?? database/README.txt
?? docs/API_Auth.md
?? docs/integration/handover-checklist.md
?? docs/integration/luong-review/luong-auth-contract.md
?? docs/integration/luong-review/luong-backend-review.md
?? docs/integration/luong-review/luong-integration-input.md
?? docs/integration/luong-review/luong-service-requirements.md
?? docs/integration/luong-review/luong-shared-core-review.md
?? docs/integration/luong-review/luong-test-results.md
?? docs/integration/minh-contract-review.md
?? docs/integration/parallel-development-plan.md
?? docs/integration/pending-decisions.md
?? docs/shared-skill-comparison.md
?? routes/web.php
```

### So với ZIP Lương đã gửi Minh

- Bản đối chiếu là BanGiao/PawNest-luong-2026-12-11.zip. Cột So với ZIP cũ kiểm tra raw SHA-256 theo từng đường dẫn hoặc theo đường dẫn trước khi di chuyển DDL.
- AuthController.php và TaiKhoan.php chuyển từ mã reset có trạng thái trong MySQL sang HMAC-SHA256. Token chứa mã tài khoản, mục đích, phát hành, hạn 900 giây và nonce. Chữ ký ràng với email và hash mật khẩu hiện hành. Hash mật khẩu đổi làm token và credential stamp cũ mất hiệu lực.
- Không cần migration Reset_Token_Hash, Reset_Expires_At hoặc index liên quan. File 10_Proposed_Password_Reset.sql chỉ có trong ZIP cũ. Bản xuất dùng bản DDL 01 tại database/ với byte trùng bản cũ và seed sáu vai trò.
- Core Auth, endpoint, router và các module gọi API được đối chiếu riêng ở bảng dưới. UI đăng ký hiện thiếu password_confirmation. UI forgot/reset vẫn cần Frontend tích hợp.

## Dependency và cấu hình cần thiết trên máy Minh

1. PHP 8.2.12 và MySQL 8.4.11 là phiên bản kiểm thử. Cần PDO, pdo_mysql, session và mbstring. Web root là public/ và thư mục session của PHP cần cho phép ghi.
2. Chuỗi PHP là public/api/auth.php → app/Controllers/AuthController.php → app/Core/Auth.php → app/Models/TaiKhoan.php → Config/database.php. Entry HTML là public/index.php; whitelist nội bộ đang dùng, routes/web.php được bàn giao cùng snapshot. Layout nạp Chung.js và XacThuc.js. Gói có đủ 33 view được router trỏ tới, các include, JS theo route, CSS và hình ảnh liên quan.
3. Sử dụng schema paw_nest đã import ở máy Minh. Trên MySQL thử mới tạo, tạo schema paw_nest trống, chạy database/01_Tables.sql với quyền tạo bảng và seed role. Các luồng Auth dùng Tai_Khoan, Khach_Hang, Vai_Tro, Nhan_Vien và Chi_Nhanh. Gói không có database dump, sample data nghiệp vụ, session hoặc bản ghi khách hàng từ DB.
4. Sao chép Config/database.example.php sang Config/database.local.php trên máy Minh và cấu hình kết nối riêng. Có thể dùng PAWNEST_DB_HOST, PAWNEST_DB_PORT, PAWNEST_DB_USER, PAWNEST_DB_PASSWORD. Giữ hàm database(): PDO duy nhất khi ghép với cấu trúc config của Minh. Kiểm tra git check-ignore cho cấu hình local ở repo đích trước khi stage.
5. Xem Config/password-reset.example.ps1. Cấp PAWNEST_RESET_SECRET ngẫu nhiên 32 byte dạng 64 ký tự hex qua biến môi trường riêng, cùng giá trị cho mọi worker. Đặt PAWNEST_RESET_URL tới màn đọc fragment; dùng HTTPS ở môi trường thật. Cấp PAWNEST_MAIL_FROM và SMTP relay. Nếu dùng PAWNEST_RESET_RATE_DIR, đặt ngoài public/ và dùng thư mục có quyền ghi, dùng chung giữa các worker.
6. Chạy php -S localhost:8000 -t public. Đăng ký bằng API với password_confirmation. Phần reset cần SMTP giả lập hoặc relay cấu hình đúng khi thử, client giữ session/CSRF theo docs/API_Auth.md.

## Phạm vi kiểm thử và xác minh bản xuất

- Đã chạy lại PHP lint trên 53 file PHP và regression HTTP từ bản giải nén của payload, dùng MySQL tạm với 5 bảng Auth nguyên bản và SMTP giả lập trên loopback.
- Trang chủ, màn login/register/forgot và asset chung phản hồi 200. Đã thử đăng ký đúng/sai/trùng, email/SĐT login, me, logout, CSRF, khóa, quyền vai trò/chi nhánh/chủ sở hữu.
- Đã thử gửi và giới hạn thư, token hỏng/sửa/hết hạn/sai mục đích, đổi email, xác nhận sai, reset song song đúng một 200 và một 400, mật khẩu/phiên cũ bị chặn. Người dùng đăng nhập được bằng mật khẩu mới.
- Chưa xác nhận relay email thật, UX qua trình duyệt cho form confirm/landing reset, hay nghiệp vụ ngoài Auth. 33 route và dependency được đối chiếu tĩnh; các route khác ngoài nhóm thử chưa chạy regression.
- Gói chỉ dùng dữ liệu minh họa tĩnh có sẵn của UI. Cấu hình local, file biến môi trường, log, bí mật, session, token thật, sample SQL chứa tài khoản và các gói ZIP cũ nằm ngoài payload.

## Danh sách payload và SHA-256

Bảng có 108 file. source-manifest.md tự mô tả nên SHA-256 của chính nó được đặt ở ZIP comment và được kiểm lại khi xuất.

| Đường dẫn tương đối | SHA-256 | So với ZIP cũ |
|---|---|---|
| `.agents/skills/pawnest-development/references/ajax-conventions.md` | d22f04dfc90ba27cbe0c81df473cabb0cfee4ee5f6eff8d4dfd6cbee698e76a6 | Cùng byte |
| `.agents/skills/pawnest-development/references/api-contract.md` | 3abf794caab4d9d768008c10665ba860793d0c72f4098c8a84717a693e356895 | Đổi nội dung |
| `.agents/skills/pawnest-development/references/authentication.md` | 04f0f9ffacb5317d125e34742a0297524f894f2062475520f418dac80ea802e0 | Đổi nội dung |
| `.agents/skills/pawnest-development/references/dependency-matrix.md` | ccc895e4f135d9701e34ee369299b3f68073f4ff3776290a7089649f6bfdde0e | Đổi nội dung |
| `.agents/skills/pawnest-development/references/file-ownership.md` | 294f5aae8d0941dbd87fac5bfbff0a5210f3e3c7c27cf44ffc901e597f1419e9 | Đổi nội dung |
| `.agents/skills/pawnest-development/references/integration-contract.md` | 05b3e5606f51ec6a04feb7061a943f8e0944bc9314258b1e1bbf6987fa01a71c | Cùng byte |
| `.agents/skills/pawnest-development/references/transaction.md` | e382cd81b3cbbb343e33c31dda87f111925eb22f6566df841c5a9f99feff6305 | Đổi nội dung |
| `Config/database.example.php` | 9330720c6222f581a112a7f450abd50488514a15e48ea78631b95861c516212f | Cùng byte |
| `Config/database.php` | f6adca5214290a9532530ccce2a31e2349b03241114bcd79a2de464f0ef9141a | Cùng byte |
| `Config/password-reset.example.ps1` | 1d3e3d922095ced58e1edb2a248964a78f752736e46bd14fd60c3a39c24ef00c | Mới trong gói |
| `app/Controllers/AuthController.php` | cb890287714abc286a131cb416a87bb0b79a5475fe0f31452da578960870e67c | Đổi nội dung |
| `app/Core/Auth.php` | b360c82460e22808bb53dee11332f20cba1138b4e971175c82df46866ac974a1 | Cùng byte |
| `app/Models/TaiKhoan.php` | bbd5b6bad414191afca6c48354db93a6885bf686d1e911377af81126ee03fb17 | Đổi nội dung |
| `app/Views/Components/ChanTrang.php` | a02f83179585418b5a8094dcacfa3a6e592906130a757c438ef22dc9b159d05c | Cùng byte |
| `app/Views/Components/DauTrang.php` | 5417c7fa5fcd052887050544af0dd7e463912c12dc9c516d21549c336f5b68d6 | Cùng byte |
| `app/Views/Components/MenuTaiKhoan.php` | 6d01dfe7cbd41ff4ba2d6222727a0dac8ae5889376283fb54938f438d904cbf1 | Cùng byte |
| `app/Views/CuaHang/ChiNhanh/ChiTiet.php` | d73be9e5a4a0886b7510bb424cb711284f6c4b457da2f5d6bec06a205e2f630a | Cùng byte |
| `app/Views/CuaHang/ChiNhanh/DanhSach.php` | ae77528b392f525eb698a9183ffce7dfa5f6444c7ec6d9ce3128edf4f1de6a34 | Cùng byte |
| `app/Views/CuaHang/DatHang/Forms.php` | a83c74c2fcc7e1ef70922918c7de893e465ee87884cf91300e0ceeca53944090 | Cùng byte |
| `app/Views/CuaHang/DatHang/KetQua.php` | c5106f58944415da3d54b13259c96949edd6a60cb76d5aaddf670d1199ee0995 | Cùng byte |
| `app/Views/CuaHang/DatLich/Components/ChonDichVu.php` | 3455bc933d73b2c64a2aed74151ef5193d125b9309710b70715d14793d69d8db | Cùng byte |
| `app/Views/CuaHang/DatLich/Components/ChonLuuTru.php` | 8367b5998666aed069639afc6ea4f11bb70bdf2b5d9f7b10ca420f5c6da53314 | Cùng byte |
| `app/Views/CuaHang/DatLich/Components/ChonThuCungChiNhanh.php` | 29350bf101a06f498ad15e9f6049ce413b9bf3fc10107521650011f7ad5431ca | Cùng byte |
| `app/Views/CuaHang/DatLich/Components/TongHopChiPhi.php` | f24477ee714f9ff4c2097088ab85345c2444c3c1fa172c8f5bb5d3067a1388ca | Cùng byte |
| `app/Views/CuaHang/DatLich/Forms.php` | 7e4f570cf75fb1b6dd8c7c4ce005df30be5173d7cbedb1ced3e85ad1f3fdfc34 | Cùng byte |
| `app/Views/CuaHang/DatLich/KetQua.php` | c5106f58944415da3d54b13259c96949edd6a60cb76d5aaddf670d1199ee0995 | Cùng byte |
| `app/Views/CuaHang/DichVu/ChiTietDV.php` | caa9fb59e1ca0f7c629971a33e725cd47ce39d09b14a3324f97104e942e3321b | Cùng byte |
| `app/Views/CuaHang/DichVu/DanhSach.php` | f7f967599eb0f799b6ecd0e52b3c56bb0cc5bd19b3cbed4d72206da22611e08f | Cùng byte |
| `app/Views/CuaHang/GioHang/DanhSach.php` | beed9df1edf78ed64a0ff3ca2e0f8d709ae4b19873e12bbe0ae8096ae6a8541c | Cùng byte |
| `app/Views/CuaHang/LuuTru/ChiTietLT.php` | adca340355a53e27368e241b40b672604924417c05553422f6dba423fa5d6846 | Cùng byte |
| `app/Views/CuaHang/LuuTru/DanhSach.php` | 3c800ac8df1fee49a9c466e3d8db3ea3d8ed89431fc4a80ab8a84ab97e98a1aa | Cùng byte |
| `app/Views/CuaHang/QuyenGop/Forms.php` | 4db081b70accd8043061fcdbe4ce1bcee253cf94f89063dc45f51bb2b97152c8 | Cùng byte |
| `app/Views/CuaHang/QuyenGop/KetQua.php` | c5106f58944415da3d54b13259c96949edd6a60cb76d5aaddf670d1199ee0995 | Cùng byte |
| `app/Views/CuaHang/QuyenGop/ThongTin.php` | 2074f6231827edd143168e897b8062789dfa6eda5c57699fd0653197daaf0936 | Cùng byte |
| `app/Views/CuaHang/SanPham/ChiTietSP.php` | 36ceefc26b90e25f040d17a693224b9dfc9a2de3fc51f06f0ceb86bcd57643f9 | Cùng byte |
| `app/Views/CuaHang/SanPham/DanhSach.php` | aa848e59325ee6394690d2beaa352badd9be1ae5eef54f94d7444690081d6b08 | Cùng byte |
| `app/Views/CuaHang/ThanhToan/KetQua.php` | c5106f58944415da3d54b13259c96949edd6a60cb76d5aaddf670d1199ee0995 | Cùng byte |
| `app/Views/CuaHang/ThanhToan/ThongTin.php` | da0cda6db39ba4edf532550d49eaf2ea4d8e255bf3281eeee4e19ef5c9c87291 | Cùng byte |
| `app/Views/CuaHang/TrangChu.php` | b499f9c6867c3450c4fceae3a81d9c61603e09bb3395ae20f5f16edf809705d8 | Cùng byte |
| `app/Views/Errors/KhongCoQuyen.php` | 285506923c257b21553a20a1a0bc79898f5cc65fb3261bc4c3e21790b58bc6d0 | Cùng byte |
| `app/Views/Errors/KhongTimThay.php` | 569771c3de039523a264b8971ff2b27836ddbfaded5e1a3d3c2f5852871a9f3b | Cùng byte |
| `app/Views/Errors/LoiServer.php` | 8fc1d7a401ae8402bda5099da874d0e4af1f301a3dc026ef18a3684e4107e705 | Cùng byte |
| `app/Views/TaiKhoan/DonHang/ChiTiet.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/DonHang/DanhSach.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/HoSo/ChiTiet.php` | ccef5da5d2fd9791f8abd9e7485abed78237b0fd0ae2ddce281fe3cf4c90d423 | Cùng byte |
| `app/Views/TaiKhoan/HoSo/Sua.php` | f20584da9ebfba75a8cf89947f103a184caf6ea8bacbf30aa5bd5cd68e5cf394 | Cùng byte |
| `app/Views/TaiKhoan/LichDat/ChiTiet.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/LichDat/DanhSach.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/QuyenGop/ChiTiet.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/QuyenGop/DanhSach.php` | 00c91236bf6b918aae8ac8249d65ed0c75a4ae642fdeea110d80da30dd4ba5d8 | Cùng byte |
| `app/Views/TaiKhoan/ThuCung/DanhSach.php` | 72f7ca44e8ff005cd3adcc40291eeaf0ddeeee5f801753b95b36b62d93042be1 | Cùng byte |
| `app/Views/TaiKhoan/ThuCung/Sua.php` | f230179ff079cc4ec7c98218b8127661e393a23c6515cb321b1b28459e84d3c2 | Cùng byte |
| `app/Views/TaiKhoan/ThuCung/Them.php` | f230179ff079cc4ec7c98218b8127661e393a23c6515cb321b1b28459e84d3c2 | Cùng byte |
| `app/Views/XacThuc/DangKy.php` | d141569655468c952279c72a608af97bd69e8037b7ee58bb35d535deabdedd2f | Cùng byte |
| `app/Views/XacThuc/DangNhap.php` | 45bdceba057ce4bd79cbb01c051169c78d5d0dbb0cb5d2d3eb0da2e08a5d551c | Cùng byte |
| `app/Views/XacThuc/DoiMatKhau.php` | 857fa5734432aafad22be4a8ab6d6ba8889a983e6d23558c2187b62c21679337 | Cùng byte |
| `app/Views/layouts/KhungCuaHang.php` | e557a7fec67e5a90aa91d487cff0aa9a7d578b0fb5fabb5c02c95d0531a3c36c | Cùng byte |
| `app/Views/layouts/KhungTaiKhoan.php` | d6c75d7a2cfdc8237fd7a81e4fbb1627009576a5673bb195b0b3972fc883acdb | Cùng byte |
| `database/01_Tables.sql` | b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f | Chuyển đường dẫn, cùng byte |
| `docs/API.md` | 8db7d7bdc24a9fcf5ba0a14fcf6dcfdb9b589dbc3f92f50872c78d2e73a2dbfd | Cùng byte |
| `docs/API_Auth.md` | 7ab810f234c91924683533c72df00157aeacc8b4ce587bd52633a0195fb8043c | Đổi nội dung |
| `docs/PhanQuyen.md` | 08efa8740d83d2f565269e185c64e111304339dbdb77e784ac930b98c4bb15c0 | Đổi nội dung |
| `docs/integration/luong-review/luong-auth-contract.md` | f5d0cd447efa63e3c4773b14512d9bccb3ea9c7aacc4b3861459f9bd062a09e1 | Mới trong gói |
| `docs/integration/luong-review/luong-backend-review.md` | dcf30dd5d7c811a25c65d09159358ab67484fb756599f91f1ea612d1efa908fd | Mới trong gói |
| `docs/integration/luong-review/luong-integration-input.md` | 348bce52560a93a62418d7ddad33b42a026aae5bae47ea53e964f12abdf9d025 | Mới trong gói |
| `docs/integration/luong-review/luong-service-requirements.md` | 12ad2f96d0eebc12e5b999b5d55259e97687342c05207e7d46928227d5990d1b | Mới trong gói |
| `docs/integration/luong-review/luong-shared-core-review.md` | 4fa652ba3017f1a23963fd0c8f0a36b62745e124901f57c13fd5c5bb58fbd2dd | Mới trong gói |
| `docs/integration/luong-review/luong-test-results.md` | a8d8087d3370cdd582339780ef3069ab7967ee9e3db78824c454e50efa60ef5b | Mới trong gói |
| `docs/integration/pending-decisions.md` | 13d963d40f29d0fbc0f85b3790214e4069ff9e07f79167a6bff5b1a9fbf88cb5 | Đổi nội dung |
| `public/api/auth.php` | f567f6f51c8c3626abbf608161ce8f880e5ac23835cbaf4223664103915d1f53 | Cùng byte |
| `public/index.php` | 42038467c79a1f478f93ca9f1a4092d44f8c7c1d472dfd73ea572620408a10cb | Cùng byte |
| `public/js/ChiNhanh.js` | a8ab674f28a362a00c033755b250d43429c94acdb791d6c7c7ed996228f0b8c2 | Cùng byte |
| `public/js/Chung.js` | 9a766f6a6d5197bc051196f19679541e3f4d01760f98eb14987e809025643bc7 | Cùng byte |
| `public/js/DatHang.js` | eaedc60dbe6d804afdf3aa81bfdfe9d4bd7fff6f6f8428740e9961d908766b40 | Cùng byte |
| `public/js/DatLich.js` | ad5ed568fee9494ab1758f5261bbcc495a33b328d6805c636a8ef9da0fd4eb60 | Cùng byte |
| `public/js/DonHang.js` | d203a7d3860ba852943d450accef9257418c71d4b56b30e4942c7ddada1ca50a | Cùng byte |
| `public/js/GioHang.js` | 4bb1ff3e9675d0725fa47338f04d115d1fbda07553efd82cd0b0c08714b8284f | Cùng byte |
| `public/js/LichDat.js` | 6aa22fc492107251a5acafc0db2918689dcb7fface38fb4b69ad1911d9ab0b70 | Cùng byte |
| `public/js/QuyenGop.js` | 62941ef7fdea573b5c565db9d9398a4061e6d34439b6b49209a55d2ef4138bcd | Cùng byte |
| `public/js/SanPham.js` | e9010147dd79dcaae241c1749bccdf7fa03f104d6a97ec15b992de097b6b901b | Cùng byte |
| `public/js/TaiKhoan.js` | 93e263f7d787f146c0e124e3804cee7e3770892f549580df5055a55599c960a5 | Cùng byte |
| `public/js/ThanhToan.js` | dc8f7616449c04e986d8191eb4293046b1cf5523c5c382f55b77b9417225e84c | Cùng byte |
| `public/js/XacThuc.js` | bce648dfb4fb57b33a68f5de86590ad892fa5e5afb89a7755eda906897ac4ff0 | Cùng byte |
| `public/tainguyen/Chung.css` | 6a07c4b2685c13f2dd38e9436e6af6ec16cf693ed0ec99f305825bfeb9cf0ebf | Cùng byte |
| `public/tainguyen/CuaHang.css` | 283e7b7bd3039ac5b289aaca7de9e3b1759b0e97b313c9ac8f5ce1f7c410de5d | Cùng byte |
| `public/tainguyen/TaiKhoan.css` | 33921f7ba7ab4ad63f7d4932764508b3f4af921e169801ad71af437c0cf91163 | Cùng byte |
| `public/tainguyen/ThanhPhan.css` | 5fd3ee83449b592eb990b4a952c2f6d427781a90e967976c9e7be4d019184d98 | Cùng byte |
| `public/tainguyen/images/banners/cat.jpg` | a4d3ecfe83d7069f456f2211d12d19953e320ba604416286d7e510527c01217b | Cùng byte |
| `public/tainguyen/images/banners/dog.jpg` | 73e1b3b9fc55f076f55ceba430014e539a468bcadb15a33cd559d39afefb27fa | Cùng byte |
| `public/tainguyen/images/banners/rescue.jpg` | 5128bbfb89a1abd862ea511839d210c8521f6d5b00f2d69259fda1b5026d0779 | Cùng byte |
| `public/tainguyen/images/logo/cat.svg` | 9cfb50b6d5c8055441e2831a9c5c6382211f99d7194363d60440d1bd1c3fa44e | Cùng byte |
| `public/tainguyen/images/logo/dog.svg` | dcc78eb452bde0fac49a202c0594e2ccfddc9422f882c0001cb0eb84979d70c6 | Cùng byte |
| `public/tainguyen/images/logo/doodles.svg` | 184e7e9d339ad354bceae60c6d58dd19a1157ee89037849f094e22643770c79f | Cùng byte |
| `public/tainguyen/images/products/bed.jpg` | 19c6ec585be87e76e0bd601b814518a8ef04711e0c25ea83bb1c8d22aa3b3e87 | Cùng byte |
| `public/tainguyen/images/products/bowl.jpg` | a2edf4c10f47bcbbb8285bce56778d0a98b986223ee222357f5b6ff9c893526b | Cùng byte |
| `public/tainguyen/images/products/brush.jpg` | b4b6046dee76340c554f754e307fa1e428967b48dd1efcf57367e3b756102fda | Cùng byte |
| `public/tainguyen/images/products/cat-toy.jpg` | be719c8a5c96be22b073dd8dea132c9baad5b25aa3ce26d1b3bd0cfeb63e31f1 | Cùng byte |
| `public/tainguyen/images/products/collar.jpg` | 7f5885e634d1a2bfcc1628ba5819706ff3a840cb7f8a932a6db1ac44c22fcb14 | Cùng byte |
| `public/tainguyen/images/products/food-cat.jpg` | e41b979853d5096522c3977373e760a137149a5fc8bc15b05de71a49eca60126 | Cùng byte |
| `public/tainguyen/images/products/food-dog.jpg` | 2fdf5b6836aed7b0da305bcfb076795a964ccc4b81c6c88633511b8d5d2c183c | Cùng byte |
| `public/tainguyen/images/products/leash.jpg` | c5f827df333c0932a080df286fb82e65d9c4c380fc68d339f9e93f1ad6c5a3d2 | Cùng byte |
| `public/tainguyen/images/products/litter.jpg` | 787c2defa616a78960c8cd0b3d3b35298cb48055b057992b0109cbf1fa15639d | Cùng byte |
| `public/tainguyen/images/products/pate-dog.jpg` | aef7a6c3a0d7bd2e1436abab62aaa9828625346716ffbb4f5236d98773673a50 | Cùng byte |
| `public/tainguyen/images/products/pate.jpg` | aef7a6c3a0d7bd2e1436abab62aaa9828625346716ffbb4f5236d98773673a50 | Cùng byte |
| `public/tainguyen/images/products/toy.jpg` | 08ee6b5188896d2853329f9920098dd5620728e27f8b7a6ff84ea554ba2071a2 | Cùng byte |
| `public/tainguyen/images/rooms/room.jpg` | c8a3300f88e7e3a0bd1adf84c48152bc37231f5a93e506967f33f4d1665b8bdb | Cùng byte |
| `public/tainguyen/images/services/spa.jpg` | e2862f2047c1c2c5a82057bb0adf3d9351d23a95c4d7ebb1a09343fdaca00fc0 | Cùng byte |
| `routes/web.php` | 850439b845bf8cb77db6758918854b9658a87a5a5e05dd65bb876f17fdfe3555 | Cùng byte |
