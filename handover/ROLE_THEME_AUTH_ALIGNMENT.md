# PawNest · Màu sắc và Auth VT02–VT06

Ngày 14/12/2026 · `feature/my-vt02-vt06` tại `7b16000`. Mốc so sánh gồm cả thay đổi cục bộ và file chưa được Git theo dõi trước khi làm. Không commit, push hoặc merge.

## 1. Nguồn đối chiếu

Đã fetch `origin/fe/dinh` tại `534134d932d7d05bc0b50989640dfff9624ac57e`.

| File trên nhánh Định | Kết quả |
|---|---|
| `public/tainguyen/Chung.css`, `ThanhPhan.css`, `CuaHang.css`, `KhachHang.css`, `VanHanh.css` | Chung còn bảng màu cũ. Dùng bảng màu vận hành trùng yêu cầu và các màu tương ứng của khách hàng. |
| `app/Core/Auth.php` | Trùng cơ chế phiên và guard |
| `app/Controllers/AuthController.php` | Trùng xác thực và đổi ID phiên |
| `app/Models/TaiKhoan.php` | Trùng truy vấn tài khoản, trạng thái, nhân viên và chi nhánh |
| `public/api/auth.php`, `docs/API_Auth.md` | Trùng API và hợp đồng |
| `public/js/XacThuc.js` | Định có form và luồng khôi phục khác. Giữ nguyên form email hiện có trên branch này để tránh thay UI khách hàng. Chỉ chỉnh điều hướng. |
| `public/index.php` | Kế thừa cách kiểm tra đích quay lại bằng danh sách route cho phép |
| `app/Core/DieuHuongVanHanh.php` | Chỉ có trên nhánh tham chiếu. Dùng cấu hình role sẵn có của 44 route bên này. |
| `app/Views/layouts/KhungVanHanh.php` | Khác menu, preview và module. Giữ nguyên layout cục bộ. |
| `.agents/skills/pawnest-development/references/authentication.md` | Đối chiếu định danh và phạm vi từng bản ghi |

Không tìm thấy workbook trong workspace. Theo `team-ownership.md`, hàng 2–3 và 4–12 liên quan Mỹ và Định phụ trách FE, Lương phụ trách Auth, Minh review phạm vi. Hàng 62–73 và 90–92 dành cho tích hợp và nghiệm thu nhóm. Editor chung còn PENDING theo tài liệu. Phạm vi đợt này theo yêu cầu trực tiếp.

## 2. Bảng màu

| Mục | Trước, ví dụ | Sau |
|---|---|---|
| Nội dung chính và nút chính | #252925, #5D6B60 | #27364B |
| Nền trang | #F7F8F6, #F4F5F2 | #FAF7F0 |
| Vùng chọn và nút phụ | #DCE5DC, #EAF0EA | #E5EEF7 |
| Chữ trên nền đậm | #FFFFFF | #FFF8EB |
| Chữ phụ | #5E695F, #626C63 | #526176 |
| Viền | #E4E8E3, #E0E5DF | #D6DCE1 |
| Lỗi | #884A45, #A04335 | #A12634 |

Giữ trắng cho thẻ thông thường, xanh lá cho thành công, vàng cho cảnh báo. Giữ sắc độ riêng cho hover, biểu đồ và bóng.

## 3. CSS thay đổi

Trong `public/tainguyen/` gồm `VanHanhBase.css`, `VanHanh.css`, `AdminConsole.css`, `StaffOpsTheme.css`, `Management.css`, `ThuNgan.css`, `Stocktake.css`. Chỉ thay giá trị màu hiện có. Giữ `MenuTaiKhoan.css` vì dùng chung với cửa hàng, nên dropdown còn một số màu cũ. Giữ màu trạng thái phòng và các selector chăm sóc dùng biến.

## 4. Xác thực và phiên

Form gọi P.api POST login kèm X-CSRF-Token. Backend dùng password_verify, đổi ID phiên, lưu account_id và credential_stamp phía server. Cookie pawnest_session dùng HttpOnly, SameSite=Lax, strict mode và Secure khi HTTPS. currentUser đọc lại DB, xóa phiên và đổi ID khi tài khoản không còn hợp lệ. POST logout hủy cookie và phiên. Không thêm timeout.

## 5. Định danh

Ma_TK nhận diện tài khoản. Ma_VT lấy từ Vai_Tro nối với Tai_Khoan. Ma_KH là chủ hồ sơ khách, Ma_NV là nhân viên, Ma_CN là chi nhánh. JavaScript dùng Ma_VT từ phản hồi để chọn trang mặc định. Router kiểm tra lại phiên.

## 6. Quyền vận hành

| Role | Route | Trang mặc định và phạm vi |
|---|---|---|
| VT02 | le-tan-* (8) | le-tan-tong-quan, lễ tân tại Ma_CN |
| VT03 | care-* (7) | care-dashboard mở lịch phân công, yêu cầu Ma_CN và Ma_NV |
| VT04 | warehouse-* (9) | warehouse-dashboard chuyển tới warehouse-inventory, kho tại Ma_CN |
| VT05 | branch-* (10) | branch-dashboard, quản lý tại Ma_CN |
| VT06 | system-* (10) | system-dashboard, toàn hệ thống trong các trang được cấp |

## 7. Điều hướng

VT01 mặc định về tai-khoan. Khách mở trang được bảo vệ chuyển đến dang-nhap kèm next và tham số hiển thị được lọc. Sau đăng nhập có next, router tra tên route trong danh sách và kiểm tra đúng role. VT01 được quay lại trang tài khoản hoặc dat-lich. Đích không hợp lệ hoặc khác role về trang mặc định. Đăng xuất về trang chủ.

## 8. Guard và preview

requireRole gọi requireLogin. Sai vai trò hoặc thiếu phạm vi bắt buộc trả 403. Preview chỉ mở trên loopback ở development khi chưa đăng nhập, không ghi danh tính vào phiên. Giữ khóa lưu demo cũ cho preview. Phiên đăng nhập dùng khóa demo riêng theo chi nhánh nên không hiện lại bản nháp cũ ở khóa dùng chung. Dữ liệu trình duyệt chỉ phục vụ mô phỏng.

## 9. Kiểm thử

Chạy PHP và Chrome headless trên bản sao tạm, dùng PDO SQLite trong bộ nhớ với dữ liệu giả lập qua CTE và hàm SHA2 tương thích. Giữ nguyên controller, model, Auth và API. Không tạo bảng hoặc tài khoản thật.

- Đăng nhập VT01–VT06, tải lại, kiểm tra HttpOnly và SameSite, đăng xuất từ menu về trang chủ và me trả 401. POST logout thiếu CSRF trả 403. Khóa tài khoản hoặc đổi hash trong fixture khiến phiên cũ bị thu hồi kể cả sau khi phục hồi fixture.
- 6 vai trò × 44 route với role và previewRole trong URL. Đúng vai trò mở được trang sau điều hướng, preview vẫn false. Sai vai trò trả 403. VT02 quay lại tab rooms. VT03 yêu cầu next của VT06 về đúng lịch chăm sóc. Thiếu Ma_NV VT03 hoặc Ma_CN VT05 trả 403.
- Gọi requireDataScope độc lập với CN01 và CN02. VT02–VT05 chỉ qua CN01 của fixture. VT06 qua cả hai. VT03 trên UI chỉ hiện một trong ba công việc thử, loại công việc khác nhân viên và khác chi nhánh.
- 15 cặp ảnh full page trước và sau ở 1440×900, 768×1024, 390×844 trên năm trang mặc định preview. Kích thước ảnh và tọa độ, chiều rộng, chiều cao của từng phần tử DOM trùng khớp. Nền nội dung cả 15 ca là #FAF7F0. Chưa chụp từng modal và mọi trang con. Ảnh tạm ở `%TEMP%/pn-align534`, hậu tố 18741 trước và 18742 sau.
- PHP lint, node --check, git diff --check và đối chiếu CSS sau khi loại giá trị màu đều đạt.

## 10. Dependency Backend

Branch chỉ có API Auth. Chưa thể nghiệm thu MySQL thực, dữ liệu phân công, kho, lễ tân và báo cáo thật. Khi có endpoint, cần lọc danh sách tại server, kiểm tra requireRole rồi requireDataScope với mã trên bản ghi DB, kiểm tra thêm Ma_NV của phân công VT03 và trạng thái trước ghi. Quyền liên chi nhánh theo từng action còn PENDING trong BE-AUTH-SCOPE. Không thêm API, schema, enum hoặc thay logic nghiệp vụ.

## 11. File thay đổi trong đợt này

Ngoài 7 CSS ở mục 3 và báo cáo này, có `public/index.php` cho guard và next, `public/js/XacThuc.js` cho điều hướng, `public/js/LeTan.js` và `public/js/AdminConsole.js` cho đăng xuất, `public/js/StaffDemo.js` và `public/js/Management.js` để tách dữ liệu preview. Các thay đổi có sẵn trong Git được giữ lại.
