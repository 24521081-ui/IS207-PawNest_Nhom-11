## Bổ sung cho đợt khôi phục UI

- Ảnh catalog vuông 1:1, nền trắng và giữ nguyên tỷ lệ nội dung. Nhãn Ảnh minh họa dùng khi thiếu ảnh đúng sản phẩm hoặc phân loại. Xem ảnh thu nhỏ và hover chỉ thay ảnh đang xem. Đổi phân loại cập nhật ảnh, giá và tồn từ nguồn hiện hành.
- Chọn phân loại, chọn chi nhánh rồi số lượng. Dùng select cho chi nhánh mua hàng với tồn từng nơi, thông báo đang tải, lỗi hoặc hết hàng ngay cạnh trường. Khu tìm chi nhánh dùng select và bản đồ minh họa riêng.
- Banner dịch vụ có ảnh và CTA rõ. Khối bảng giá, quy trình và phần hỏi đáp nhìn được độc lập trên màn 320 px. Giữ họa tiết chân trang nguyên bản và dùng màu navy cho tương tác chính.

# PawNest · Design System VT01

Nền triển khai: merge/test@2c1a862. Layout nạp Storefront.css chỉ ở KhungCuaHang.php. Dùng lớp storefront trên body. Admin có layout và stylesheet riêng. Khung UI giữ Be Vietnam Pro, Arial rồi sans-serif, thân bài 15px với line-height 1.55.

| Token | Giá trị | Dùng cho |
|---|---|---|
| store-primary | #003459 | Nút chính, viền focus và điều hướng |
| store-ink | #27364B | Chữ và tiêu đề |
| store-surface | #FFFFFF | Nền, form và modal |
| store-soft | #F4F6F8 | Nhóm phụ, banner gọn, footer |
| store-tint | #E5EEF7 | Trạng thái chọn và nền phụ |
| store-border | #DCE3E9 | Viền khung, bảng và bộ lọc |
| store-muted | #5E6C7B | Ghi chú trên nền sáng |
| store-good / store-danger | #17613E / #A12634 | Trạng thái đã được xác định, có nhãn đi kèm |
| store-radius | 12px | Khung và ảnh. Nút và ô nhập 8px |
| store-gap | clamp(16px, 3vw, 32px) | Khoảng giữa các mục |
| store-shadow | 0 8px 24px rgb(39 54 75 / .08) | Khung auth |

- Container tối đa 1320 px, form xác thực tối đa 32rem. Nút thường và nút biểu tượng ưu tiên vùng bấm 44px. Dùng focus-visible. Tooltip và nhãn đọc được bằng bàn phím.
- CTA đặt lịch nằm trong menu mobile 760px trở xuống. Hero homepage giữ CTA riêng. Hai thẻ dịch vụ dùng một liên kết mỗi thẻ. Có thể bật lời chúc cuối năm bằng PAWNEST_HOLIDAY_UI=1 trên máy chạy demo.
- Catalog có bốn cột desktop rộng, ba cột ở desktop thấp hơn, hai cột mobile. Ảnh chính/ảnh phụ cùng sản phẩm nằm trong khung 1:1. Ảnh phụ ở danh mục chỉ dùng đường dẫn SKU đã có trong BE. Chi tiết có nút ảnh phụ nếu đủ dữ liệu. Các hành vi xem ảnh không đổi lựa chọn mua. Thiếu ảnh hợp lệ dùng trạng thái trống, không dùng ảnh thú bất kỳ thay bao bì.
- Lịch tháng có ngày chọn, trạng thái chỗ và nhãn. Request khả dụng phát sinh khi chọn ngày. Dữ liệu trống, lỗi hoặc chưa kiểm chứng giữ trạng thái trung tính. Màu và ký hiệu không tự quyết số chỗ. Thẻ phòng lấy số từ payload cho cả kỳ, không suy tổng nếu BE chưa trả.
- Auth một cột. Modal Quên mật khẩu quay về modal gốc, còn URL gửi email tiếp tục dùng flow riêng. Đăng xuất VT01 có xác nhận. Luồng upload ảnh thú giữ input file và thêm nút cùng preview.
- QR quyên góp chỉ phục vụ bản demo. Tiến độ quyên góp trên browser được ghi là số liệu minh họa. Không có định danh ngân hàng.
- Giữ các hook id/data, CSRF, chính sách giá, tồn, cọc và quyền của BE. Khi sửa chung, thử ít nhất homepage, danh mục, đặt lịch và một màn nội bộ.
