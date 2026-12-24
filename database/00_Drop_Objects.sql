-- Chỉ xóa schema demo dùng một lần. Bỏ qua file này khi cài sạch.
-- Chọn schema pn_demo_* đã sao lưu trong phiên MySQL riêng.
-- Đặt @xac_nhan_xoa bằng đúng tên schema đó trong cùng phiên trước khi chạy.
-- Từ chối paw_nest, pn_s2, mọi schema khác hoặc chưa chọn schema.
SET @ten_demo = DATABASE();
SET @co_the_xoa = REGEXP_LIKE(@ten_demo, '^pn_demo_[a-z0-9_]{1,35}$', 'c')
    AND BINARY @xac_nhan_xoa = BINARY @ten_demo;
SET @xac_nhan_xoa = NULL;
SET @lenh_demo = IF(@co_the_xoa, CONCAT('DROP DATABASE `',@ten_demo,'`'),
    'SELECT ''Không có xác nhận xóa schema demo hợp lệ. Giữ nguyên dữ liệu.'' AS Canh_Bao');
PREPARE reset_demo FROM @lenh_demo;
EXECUTE reset_demo;
DEALLOCATE PREPARE reset_demo;
