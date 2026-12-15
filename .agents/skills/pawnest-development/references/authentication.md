# Danh tính, Session và phân quyền

Nguồn là [Core xác thực](../../../../app/Core/XacThuc.php), `XacThucController.php` và `TaiKhoan.php`. Tra [chữ ký PHP](integration-contract.md) cho tên hàm và [ma trận quyền](../../../../docs/PhanQuyen.md) cho từng route/action.

DTO phiên có `Ma_TK`, `Email`, `Ho_Ten`, `Ma_VT`, `Ten_VT` dạng string. `SDT/Ma_KH/Ma_NV/Ma_CN` có thể null. `Ma_TK` là mã tài khoản, `Ma_KH` là chủ hồ sơ/thú, `Ma_NV` là nhân viên, `Ma_CN` là chi nhánh. Giữ hash, mật khẩu và credential stamp trong backend.

Cookie `pawnest_session` dùng cookie-only, strict mode, HttpOnly, SameSite=Lax và Secure khi HTTPS. Login đổi session ID, lưu `account_id` và `credential_stamp`, cấp CSRF mới. Stamp VT01 dùng SHA-256 của hash mật khẩu và phiên bản tài khoản. Khóa/mở tăng phiên bản để thu hồi phiên và link reset cũ. Phiên/link VT01 phát hành trước thay đổi cần lấy lại. Stamp nội bộ thêm vai trò, trạng thái, phiên bản tài khoản, mã nhân viên, chi nhánh và trạng thái làm việc. `nguoiDungHienTai()` gọi `timTaiKhoanTheoMa()` để đọc lại bản ghi. Thiếu/sai stamp hoặc tài khoản mất điều kiện làm phiên bị xóa, đổi session ID và trả null. Idle TTL nghiệp vụ và cách xử lý reverse proxy vẫn theo [quyết định mở](pending-decisions.md).

| Mã | Vai trò theo `Vai_Tro` | Phạm vi của `kiemTraPhamViDuLieu()` |
| --- | --- | --- |
| VT01 | Khách hàng | `Ma_KH` bản ghi khớp hồ sơ và khác null. |
| VT02 | Nhân viên lễ tân | `Ma_CN` khớp hồ sơ và khác null. |
| VT03 | Nhân viên chăm sóc | Như VT02. |
| VT04 | Nhân viên kho | Như VT02. |
| VT05 | Quản lý chi nhánh | Như VT02. |
| VT06 | Tổng quản lý | Qua bước scope sau khi đã được cấp quyền action. |

Gọi `yeuCauVaiTro()` trước `kiemTraPhamViDuLieu()`. Dùng `yeuCauVaiTroNhanVien()` cho luồng cần hồ sơ nhân viên. Phạm vi lấy từ bản ghi DB. Danh sách lọc theo `Ma_KH/Ma_CN` do server xác định, thao tác ghi kiểm trạng thái và phạm vi dưới khóa khi hợp đồng yêu cầu. Kiểm quyền nhân viên, quyền truy cập CN và quyền action theo ma trận của API. Null ở `Ma_CN` không cấp quyền mọi chi nhánh.

Route tài khoản dùng VT01. Route vận hành kiểm phiên, vai trò và hồ sơ theo cấu hình runtime. Khách chưa đăng nhập chuyển về login, sai vai trò trả 403. FE dùng menu để điều hướng và guard Backend để thực thi quyền. Quyền cụ thể cho các luồng duyệt, hủy, hoàn tiền và các nghiệp vụ chưa chốt thuộc BE-AUTH-SCOPE.

Dùng `password_hash()` và `password_verify()`. POST Auth kiểm `X-CSRF-Token`; kiểm method/action theo adapter. GET `/api/xac-thuc.php?action=thong-tin-ca-nhan` khi chưa login trả 401 kèm token bootstrap. CSRF của phiên khác token reset HMAC. Đổi hoặc reset hash thu hồi stamp cũ và token reset còn gắn hash cũ. Reset xong cần login lại. [API Auth](api-contract.md) · [Vận hành reset](auth-operations.md)
