# Tiếp tục tái tích hợp — 22/12/2026

Trạng thái: **PARTIAL — chưa nghiệm thu đủ 5 role hoặc POS tiền mặt trên DB 3307.**

## Nền và bảo toàn

- Worktree: `C:/Users/anhhi/AppData/Local/Temp/PawNest-my-reintegration`.
- Branch `fe/my-reintegration`, HEAD `191f124db9c3118491955fc1b81ba4ca3cc1875b`.
- Đã kiểm kê/đọc toàn bộ 93 file ứng dụng thay đổi, diff layout, manifest nhập FE, dependency và kết quả cũ. Không có conflict marker. Chi tiết checksum: `review-current.json`.
- 170 file Backend/API/router/cấu hình mẫu trong `team-protected-baseline.json` giữ nguyên checksum.
- Worktree gốc `PawNest-Integration`, branch `fe/my`, giữ HEAD `1200da8d7ecba5e4ad7c42c0b6ffe6db59ebd916`; 1.701 file trong `original-preservation.json` giữ nguyên checksum tại lần đối chiếu này.
- Không merge main, không checkout/reset/stash, không commit/push.
- Owner tham chiếu: Auth/nhân sự Lương; DB/kho/báo cáo Minh; POS FE Mỹ; layout FE Mỹ/Định. Editor của các sửa chữa local trong lượt này là Codex theo yêu cầu trực tiếp. Các hàng phân công liên quan: 4–12, 37–42, 48, 50–51, 56–61 và 62–73 theo reference team-ownership. Workbook Excel không có trong checkout, chưa xác minh trực tiếp deadline/tiến độ Excel.

## Đăng nhập 8013 — đã xử lý cấu hình

`Config/database.local.php` cũ trỏ `127.0.0.1:64559`, gây PDO 2002. Chỉ đổi port thành 3307 vẫn trả 1045 vì credential kết nối cũ không phù hợp server hiện tại. Đã kiểm SELECT bằng cấu hình kết nối sẵn có của máy tại worktree Integration, rồi cập nhật các trường kết nối trong file local của worktree này. File local được ignore bởi `.gitignore`; không ghi credential DB vào báo cáo.

Metadata đã xác thực qua PDO: **MySQL 8.4.13 / paw_nest / TCP 3307 / utf8mb4**. Asset `ReintegrationData.js` phục vụ tại 8013 có SHA256 khớp worktree này.

Không sửa Auth, mật khẩu tài khoản, vai trò, hồ sơ, schema hoặc dữ liệu nghiệp vụ. Không chạy script reset-five hoặc importer/seed.

Demo: <http://localhost:8013/index.php?trang=dang-nhap>.

## Kiểm thử thật tại 8013

Playwright/Edge headless, form đăng nhập thật, cookie/CSRF thật, không mock API hoặc giả phiên/preview role.

| Ca | Kết quả |
|---|---|
| `letan.demo@pawnest.local` đăng nhập | HTTP 200; GET thông tin cá nhân xác nhận VT02/CN01 |
| Guest bootstrap | 401 và có CSRF token |
| Login thiếu CSRF | 403 |
| Mật khẩu cố ý sai | 401 |
| Refresh | Vẫn đăng nhập |
| URL system-dashboard bằng VT02 | 403 |
| Logout / GET thông tin sau logout | 200 / 401 |
| 9 mục menu VT02 | Trang HTTP 200, một Header/Sidebar/Footer |
| 1440 và 390 px | Không tràn ngang; ảnh `current-VT02-*.png` |
| Lỗi JavaScript | Không ghi nhận |
| API vòng đời dịch vụ | FAILED: HTTP 500 do schema lệch, xem bên dưới |
| Tồn kho và catalog VT02 | HTTP 200, danh sách rỗng |
| POS tiền mặt đến bước hoàn tất | BLOCKED: không có sản phẩm/SKU/tồn; không tạo đơn thử |
| VT03–VT06 đăng nhập | NOT_TESTED: cần mật khẩu hiện tại của `test.vt03@pawnest.local` đến `test.vt06@pawnest.local` |

Đã gửi câu hỏi lấy mật khẩu hiện tại của nhóm test.vt02–test.vt06; không đoán hoặc thay mật khẩu. Tài khoản `@pawnest.test` trong runner cũ thuộc DB thử khác, không dùng cho database 3307 hiện tại. Mật khẩu demo VT02 đã được lấy từ runner thử hợp lệ có sẵn; không lưu vào báo cáo này.

Bằng chứng: `current-browser-results.json`, `current-business-results.json`, `service-current-errors.json`, `schema-current.json`. Kết quả POS thành công trong `pos-evidence.json` là lịch sử tại DB/port cũ; không dùng để báo PASS hiện tại.

## Lệch database và phần còn thiếu

Đối chiếu `information_schema` với `database/01_Tables.sql` của HEAD hiện tại thấy thiếu 3 bảng: `Bang_Gia_Luu_Tru`, `CT_Goi_Gia_Dat_Phong`, `PC_Luu_Tru`; thiếu ít nhất 13 cột, gồm `Dat_Lich.Giam_Gia`, `Dat_Lich.Ma_Voucher`, `Nhan_Vien.Luong_Co_Ban`, `CT_Don_Hang.Tien_Giam_Phan_Bo`. Đây là kiểm tra tồn tại bảng/cột, chưa phải xác nhận tương đương kiểu/ENUM/index/FK/procedure/trigger.

Chẩn đoán qua chính login và read handler hiện hữu trả lỗi 1054 ở `Dat_Lich.Giam_Gia` và 1146 ở `PC_Luu_Tru`. Không hạ Backend hoặc sửa query để bỏ nghiệp vụ nhằm che lỗi schema.

Các bảng `San_Pham`, `Phien_Ban_SP`, `Ton_Kho`, `Dat_Lich`, `Don_Hang`, `Phieu_NH`, `Phieu_Kiem_Ke` đều có 0 dòng. Vì vậy hiện chưa đủ dữ liệu để test POS, lifecycle, nhập/kiểm kho hoặc đối soát tài chính thực tế. Muốn chạy tiếp cần DB thử có schema tương thích và dữ liệu nghiệp vụ, hoặc một đợt migration/bổ sung dữ liệu được chuẩn bị và review riêng; không chạy 00/drop/reset/import lại database đang dùng.

Màn VT05/VT06 và adapter hiện có được bảo toàn. Báo cáo phân tích còn một số nguồn hiển thị chưa kết nối/PENDING; chưa tuyên bố các màn đó đã có nghiệp vụ đầy đủ. Giữ các policy PENDING của Backend; không bịa số liệu tài chính/dịch vụ để lấp UI.

## Frontend và kiểm tra tĩnh

Giữ thiết kế và assets FE tái tích hợp đã có. Phục hồi Footer cùng dòng thương hiệu `CARE & HOTEL` bị bỏ trong lần nhập trước; giữ Header/Sidebar/logo, thêm style footer trong namespace CSS tái tích hợp. Đặt dòng trạng thái API ở trên Calendar thay vì cạnh lịch để lỗi tải không ép lịch thành một cột hẹp trên mobile; trạng thái có `hidden` được ẩn đúng. Sửa script importer để không xóa Footer nếu xem lại quy trình; **không chạy lại importer**, vì sẽ ghi đè adapter đã nối sau lần nhập đầu.

`check.py`: 234 ca PHP View/JS lint PASS; 64 ca render route/asset PASS trong môi trường preview/CLI. Đây là kiểm tra tĩnh, không thay thế kiểm thử đăng nhập/nghiệp vụ của 5 role. PHP lint riêng các script chẩn đoán và layout/menu được sửa; Node syntax check các runner mới.

## Tiếp tục từ đây

1. Nhận credential hiện tại nhóm test.vt02–test.vt06 qua kênh local; đặt biến môi trường `PAWNEST_TEST_PASSWORD` rồi chạy `current-check.cjs`. Runner chỉ dùng credential này trong bộ nhớ, không ghi password/cookie/CSRF vào evidence. Nếu password mỗi role khác nhau, điều chỉnh cách cấp biến trước khi chạy; không đổi tài khoản.
2. Xác nhận schema/data thử tương thích trước test ghi. `schema-current.php` chỉ SELECT và lưu metadata; `diagnose.php` chỉ cập nhật cấu hình local khi truyền rõ `--apply` với file cấu hình sẵn có, không đổi DB/account.
3. Chạy lại POS trên UI với báo giá → thu tiền → replay cùng request key → tồn giảm đúng một lần → bill/ledger/report. `business-current.cjs` mặc định chỉ đọc/báo giá; chỉ hoàn tất khi môi trường ghi đã phù hợp và bật `PAWNEST_RUN_CASH=1`.
4. VT05: danh sách/chi tiết/lọc nhân viên, CN hiện tại, phòng/dịch vụ/hàng hóa, báo cáo, từ chối CN khác. VT06: overview/directory/chi tiết/lọc/phân trang, báo cáo toàn hệ thống, điều hướng. Sau đó chạy hồi quy VT02–VT04 và cập nhật evidence mới, giữ nguyên bằng chứng cũ.
