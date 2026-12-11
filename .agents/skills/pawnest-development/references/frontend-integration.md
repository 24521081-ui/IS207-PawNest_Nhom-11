# Tích hợp Frontend

1. Xác định màn hình, module trong `public/js/` và dữ liệu đang nhúng hoặc lưu local. `app/Views/layouts/KhungCuaHang.php` nạp `pawnest-data` và module chung. `public/index.php` có dữ liệu demo, `public/js/Chung.js` duy trì localStorage và sessionStorage. `DatLich.js` lưu bản nháp và `SanPham.js` lưu mua ngay trong sessionStorage.
2. Chốt trường, lỗi, quyền và nguồn dữ liệu theo [API](api-contract.md). Backend kiểm thử API độc lập, sau đó Frontend kết nối `P.api` và thay phần demo liên quan. Giữ view/layout/component, CSS và ảnh đang dùng trừ khi task giao thay đổi.
3. Kiểm tra thành công, lỗi validation, lỗi mạng, dữ liệu trống, quyền bị từ chối và hai request cùng lúc. Bàn giao đường dẫn màn hình, API, branch/commit và phần còn demo.

Backend tính lại giá bán, tồn khả dụng và giá vốn, phòng và slot Grooming, điều kiện thú cưng, giá gói/dịch vụ, voucher, cọc, phụ thu, hóa đơn và thanh toán khi ghi. Frontend hiển thị ước tính. Đăng ký hiện thiếu `password_confirmation`. Đăng nhập email legacy còn tương thích. Hai route reset dùng HMAC và cần trang nhận fragment, khóa ký cùng cấu hình email. Xem [bàn giao xác thực](../../../../docs/API_Auth.md).
