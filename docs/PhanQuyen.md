# Phân quyền PawNest

Các mã và tên dưới đây lấy từ bảng Vai_Tro trong [DDL của dự án](../database/01_Tables.sql). Cột phạm vi mô tả cách requireDataScope đang kiểm tra một bản ghi sau bước kiểm tra quyền chức năng.

| Mã | Vai trò | Phạm vi dữ liệu |
|---|---|---|
| VT01 | Khách hàng | Ma_KH của bản ghi phải khớp Ma_KH của người dùng |
| VT02 | Nhân viên lễ tân | Ma_CN phải khớp chi nhánh trong hồ sơ nhân viên |
| VT03 | Nhân viên chăm sóc | Ma_CN phải khớp chi nhánh trong hồ sơ nhân viên |
| VT04 | Nhân viên kho | Ma_CN phải khớp chi nhánh trong hồ sơ nhân viên |
| VT05 | Quản lý chi nhánh | Ma_CN phải khớp chi nhánh trong hồ sơ nhân viên |
| VT06 | Tổng quản lý | Qua bước kiểm tra phạm vi trên các chi nhánh khi chức năng cho phép VT06 |

## Quyền đang áp dụng

- Khách được đăng ký và đăng nhập với CSRF của phiên. Đăng ký luôn tạo tài khoản VT01. Khi đăng nhập, server kiểm tra mật khẩu, trạng thái tài khoản và trạng thái làm việc nếu có hồ sơ nhân viên.
- Mọi vai trò đã xác thực dùng me và logout cho chính phiên của mình. Router cho VT01 mở khu vực TaiKhoan/. Khách được chuyển sang đăng nhập; người đã đăng nhập sai vai trò nhận HTTP 403.
- currentUser() lấy danh tính từ session và đọc lại thông tin DB. requireLogin() yêu cầu đăng nhập. requireRole([...]) yêu cầu một mã trong danh sách được phép. requireDataScope($maKH, $maCN) kiểm tra chủ sở hữu hoặc chi nhánh của bản ghi đã đọc từ DB. Mã phạm vi bị thiếu sẽ bị từ chối khi vai trò cần mã đó.
- Với danh sách và thao tác ghi, ràng buộc Ma_KH hoặc Ma_CN thích hợp ngay trong WHERE bằng tham số lấy từ người dùng đã xác thực. Không nhận quyền hoặc mã phạm vi do client tự khai. Khi thêm route hoặc API mới, kiểm tra cả quyền chức năng và phạm vi bản ghi.

## Nhóm cần thống nhất

Chưa có ma trận thao tác chi tiết cho các phân hệ vận hành. Nhóm cần xác nhận ai được xem, tạo, sửa, duyệt hoặc hủy theo từng nghiệp vụ, đặc biệt với phân quyền nhân viên, điều chuyển kho liên chi nhánh, thay đổi giá và hoàn tiền. Các menu và sườn view hiện có là tài liệu giao diện. Khi nhóm chốt một quyền, ghi vai trò, thao tác, phạm vi, endpoint thực thi và ca kiểm thử tương ứng tại đây.
