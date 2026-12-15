# Tra cứu FE trên nhánh PawNest

Đường dẫn code tính từ gốc repository. Bảng dưới đây bám source sau merge fullstack và refactor Backend. Phân biệt dữ liệu thật đọc qua PHP, lời gọi HTTP từ JS và state demo. [Bản đồ FE–BE](../../pawnest-integration/references/feature-map.md) · [Hồi quy refactor](../../../../docs/integration/luong-review/backend-vietnamese-naming-post-merge.md)

## Bản đồ tra cứu

| Cần tìm | Điểm bắt đầu | Hiện trạng và cách dùng |
|---|---|---|
| Route và dữ liệu đầu trang | `public/index.php` | Query `trang` chọn route/layout/module từ allowlist. Tái sử dụng `url()`, `h()`, `anh()`, `tien()`, `icon()`, `theSanPham()`. |
| Route tham chiếu | `routes/web.php` | Bảng tham chiếu. Cấu hình đang chạy nằm trong `public/index.php` và `app/Core/DieuHuongVanHanh.php`. |
| Cửa hàng và tài khoản | `app/Views/layouts/KhungCuaHang.php`, `KhungTaiKhoan.php` | Khung cửa hàng ghép `Components/DauTrang.php`, `ChanTrang.php` và View. Khung tài khoản dùng lại khung này, bổ sung `MenuTaiKhoan.php`. Layout nhúng JSON `pawnest-data`, modal/toast, nạp JS theo route. |
| Form đặt lịch | `app/Views/CuaHang/DatLich/Forms.php`, `public/js/DatLich.js` | Route `dat-lich` dùng các partial trong `CuaHang/DatLich/Components/`. JS gọi GET `thong-tin-ca-nhan` tại `api/xac-thuc.php` để kiểm phiên. Chọn slot/phòng và “Đã gửi yêu cầu (demo)” vẫn dùng fixture và lưu trình duyệt. |
| Sổ lịch và menu nội bộ | `app/Views/layouts/KhungVanHanh.php`, `app/Views/Components/MenuVanHanh.php` | Có route theo role và bảng đọc MySQL trong nhóm `van-hanh-*`. Portal khác còn fixture theo phân hệ. Quyền route và quyền bản ghi tra theo [ma trận](../../../../docs/PhanQuyen.md). |
| Sản phẩm, SKU và đơn | `CuaHang/SanPham/ChiTietDanhMuc.php`, `SanPham.js`, `GioHang.js`, `DatHang.js` | Danh mục/chi tiết nhận SKU, giá và tồn theo CN từ Model PHP. Giỏ và Mua ngay dùng API. Checkout đọc giỏ và địa chỉ thật, ghi đơn chờ định vị và phí giao đã duyệt. `CuaHang/ThanhToan/ThongTin.php` dùng lại form đặt hàng. |
| CSS và component dùng lại | `public/tainguyen/{Chung,ThanhPhan,CuaHang,TaiKhoan}.css` | Khung cửa hàng nạp ba file đầu theo thứ tự này, thêm `TaiKhoan.css` ở tài khoản. `.field/.notice/.error` ở CSS chung, `.btn/.btn.outline` ở CSS thành phần, `.table/.slots` ở CSS cửa hàng. Kiểm stylesheet thực sự được nạp trước khi dùng class. |
| JS và thông báo | `public/js/Chung.js`, `XacThuc.js` | Chung có `P.api/P.mount/P.url/P.img`, `modal/closeModal/notify`, `esc/empty`, state demo. Các PHP partial `LoiNhapLieu/ThongBao/NhanTrangThai/XacNhanThaoTac` chỉ có chú thích, không phải component hoàn chỉnh. |
| Xác thực | `public/api/xac-thuc.php`, `app/Core/XacThuc.php`, `app/Controllers/XacThucController.php`, `app/Models/TaiKhoan.php` | `XacThuc.js` gọi POST `dang-ky`, `dang-nhap`, `dang-xuat`. Form gửi xác nhận mật khẩu. UI login gửi email hoặc SĐT qua `identifier`. Router tài khoản yêu cầu VT01. Màn reset giữ token trong bộ nhớ và xóa fragment trước khi gọi API. |
| Cấu hình và schema | `Config/database.php` và `database/` | Dùng chung PDO với Backend. Khi đóng gói FE, giữ cấu hình local, SQL và source ngoài gói tài liệu. |
| Nguồn review | [Bản đồ tích hợp](../../pawnest-integration/references/feature-map.md) và [review fullstack](../../../../docs/integration/luong-review/fullstack-post-merge-review.md) | Tra điểm gọi, trạng thái dữ liệu và lỗi còn mở theo từng màn. |

Thư mục View bám khu vực/nghiệp vụ như `CuaHang/DatLich`, `VanHanh/LichDat`; nhiều phân hệ dùng `DanhSach.php`, `ChiTiet.php`, `Forms.php`, một số dùng `ChiTietSP.php`. Giữ đúng tên thực tế của route. Tìm route, `require`, selector và hàm ở View lẫn JS trước khi sửa dependency chung.

## Tồn kho theo SKU và chi nhánh

Áp dụng [BE-STOCK-BRANCH](../../pawnest-development/references/business-rules.md#be-stock-branch--chính-sách-kho-chính-thức). Hiển thị số khả dụng BE cấp theo đúng SKU và chi nhánh. Các bước dưới đây mô tả hành vi UI:

- Khách mua online phải xác định chi nhánh cung cấp. Danh sách/chi tiết sản phẩm hiển thị đúng ngữ cảnh chi nhánh, SKU và số tồn khả dụng đã nhận; không dùng nhãn “có sẵn” hay giới hạn demo thay số tồn thật.
- Khi đổi SKU/chi nhánh, cập nhật tồn tương ứng và chỉ áp dụng response cho lựa chọn hiện tại. Trong lúc chờ hoặc lỗi, không dùng tồn cũ để cho xác nhận mua; trình bày loading/lỗi và cho thử lại. Luồng đọc hiện có nhận tồn qua PHP. Khi nối HTTP, dùng [API tồn](../../../../docs/backend/F14.md) và kiểm lệch dữ liệu giữa HTML/API.
- Khi đổi số lượng, kiểm giới hạn theo dữ liệu BE gần nhất. Khi giỏ/checkout dùng lại dữ liệu cũ, yêu cầu xác minh lại khả dụng theo quy trình đã thống nhất với BE. Không tự chốt thời gian giữ chỗ, TTL hay cấu trúc giỏ đa chi nhánh.
- BE luôn kiểm lại tồn tại thời điểm đặt hàng. Khi thiếu tồn, hiển thị lỗi dễ hiểu, giữ dữ liệu còn hợp lệ và cho giảm số lượng hoặc chọn chi nhánh khác; không tự chuyển chi nhánh hay báo tạo đơn thành công.
- Ví dụ BE trả 30/3/0/15 ở bốn chi nhánh: chọn chi nhánh 02 chỉ có 3, không hiển thị 48 là lượng có thể đặt ở đó. Thử hết tồn, vượt 3 và tồn thay đổi ngay trước submit; COD cũng phải kiểm.
- Màn kho/nhân viên kho chỉ hiển thị dữ liệu trong phạm vi BE cho phép. Những sườn/comment nghiệp vụ cũ trong main phải được ghi vị trí trong báo cáo, không tự xóa/sửa source khi chỉ được giao tài liệu.

## HTML CSS JavaScript và component

Giữ PHP View, HTML/CSS/JS thuần của dự án; không tự thêm framework hoặc bộ component mới. Tái sử dụng `h()` phía PHP và `esc()` phía JS theo ngữ cảnh xuất; `P.mount()` chuyển URL và gán HTML, không phải sanitizer. Dữ liệu nhập của người dùng không được chèn HTML thô. Dùng label gắn input, nút đúng type, mô tả ảnh và aria cho trạng thái cần công bố. Khi cần confirmation thao tác quan trọng, dùng modal hiện có đúng hành vi.

Tên hàm/class/file mới theo phân hệ hiện tại, hạn chế selector riêng vào vùng màn. Trước sửa một partial/hàm/class chung, tìm toàn bộ consumer gồm HTML JS dựng lại, ghi màn bị ảnh hưởng và kiểm hồi quy. Không dùng một file “có tên giống” khi nội dung còn sườn.

Trong layout cửa hàng, CSS là `Chung.css` → `ThanhPhan.css` → `CuaHang.css` → `TaiKhoan.css` khi cần. Đọc media query và override ở cuối file, không chữa cascade bằng rule global lan rộng. Token hiện có: xanh `#003459`, kem `#fff8eb`, vàng `#f7dba7`, Be Vietnam Pro/Arial. Breakpoint đã thấy: 580, 850, 1100 và 1600 px. Đây là ghi nhận implementation, không phải bằng chứng Mỹ/Định đã duyệt mọi thông số; chọn breakpoint theo selector/màn, không tự đặt Design System mới.

Khi danh sách dựng lại bằng `P.mount()`, gắn listener một lần lên container ổn định, dùng `closest()` để nhận dòng/nút; kiểm inline handler để tránh chạy đôi. Hàm `render()` gọi `P.pageRender`; `save()` giữ demo trong localStorage, `P.draft()` giữ bản nháp lịch trong sessionStorage. Không dùng dữ liệu local làm nguồn giá, tồn, quyền hoặc kết quả nghiệp vụ thật; không lưu mật khẩu, reset token hay bí mật vào kho demo.

## Form Auth và kết nối Backend

Gọi `P.api()` với URL tiếng Việt trong [hợp đồng Auth](../../../../docs/API_Auth.md). `XacThuc.js` gửi `password_confirmation` khi đăng ký. Giữ key request/response theo DTO công bố. Tích hợp HTTP theo [giao tiếp FE–BE](../../pawnest-integration/references/transport-auth.md). Client validation hỗ trợ người dùng nhập đúng dữ liệu; kiểm lại kết quả ở BE khi test luồng.

Đặt lỗi cạnh trường, nối `aria-describedby`/`aria-invalid` khi có lỗi và giữ giá trị hợp lệ. Auth có validation từng trường ở client và vùng lỗi chung `auth-message` cho lỗi từ API. Hợp đồng field errors của server còn chờ xác nhận. Trong lúc gửi khóa nút, hiển thị loading, có catch/finally phục hồi khi lỗi phù hợp. Thành công chỉ sau BE trả thành công, không toast từ local như giao dịch thật. Với 401/403, lỗi CSRF, validation, mạng hoặc sai JSON, hiển thị đúng trạng thái và cho đăng nhập lại/thử lại phù hợp; không lặp request ghi mù quáng.

Modal dùng `modal()/closeModal()`, giữ focus Tab/Shift+Tab, Escape và trả focus về nút mở; gắn sự kiện sau khi dựng form. Empty state phân biệt chưa có dữ liệu và tải lỗi. Với lựa chọn đổi liên tục, bỏ response cũ hoặc hủy request khi phù hợp; cách `ChiNhanh.js` dùng `routeRequest` và `isConnected` chỉ đang có trong mock chỉ đường, không phải bảo đảm chung cho API thật. Chống double submit ở FE hỗ trợ UX; idempotency giao dịch phải được BE chốt.

## Phối hợp Mỹ và Định

Tra [phân công và editor](../../pawnest-integration/references/team-ownership.md) theo màn và áp dụng [Git/bàn giao chung](../../pawnest-integration/references/handover.md). Xác định mọi consumer của router/layout/component/CSS trước khi đổi file chung.

## Kiểm thử trước khi bàn giao

- Chạy luồng chính qua route runtime; đối chiếu View/CSS/JS thực sự nạp. Nội bộ cần kiểm role, chi nhánh và BE từ chối quyền; sườn không có route chưa thể coi là đã test UI.
- Form: thiếu trường, sai kiểu, confirm lệch, email/SĐT, giữ dữ liệu sau lỗi, gửi lặp, 401/403/CSRF/mạng/sai JSON. Reset phải có môi trường và xác nhận trước khi chạy gửi thư/giao dịch.
- Tồn: chọn SKU/chi nhánh, tải lỗi, 0 tồn, vượt tồn, số lượng thay đổi, response sai thứ tự, thiếu tồn ngay lúc đặt. Thử ví dụ chi nhánh 02 có 3, cả COD; không áp giới hạn 20 như chính sách thật.
- Booking: Grooming/lưu trú/kết hợp, đổi chi nhánh/ngày/thú cưng, phòng/slot vừa hết, trạng thái server và lỗi validation. Chưa chốt nghiệp vụ thì ghi điểm chặn thay vì suy đoán.
- Kiểm desktop/mobile, hai phía breakpoint, console, bàn phím/focus modal; CSS chung cần xem cả cửa hàng và tài khoản. Phân biệt loading, empty, success và error.
- Ghi ca thật đã chạy, môi trường, source commit và mock/BE thật. Kết quả trong báo cáo chỉ áp dụng cho môi trường và mốc đã ghi. Tách smoke UI, API độc lập và thao tác ghi E2E.


## Tài liệu thiết kế kế thừa

[Fix activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b) và [Đặc tả Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) là nguồn Định từng cung cấp, chưa kiểm nội dung ngoài repo trong đợt này. Tra [nghiệp vụ hiện hành](../../pawnest-development/references/business-rules.md) và [quyết định mở](../../pawnest-development/references/pending-decisions.md) trước khi áp dụng.

Các màn Auth, hồ sơ, địa chỉ, thú cưng, Catalog, giỏ và quản trị Lương dùng dữ liệu SSR/API thật. Form đăng nhập gửi `identifier`. Upload truyền FormData qua `P.api()`. Phiên hết hạn đưa khách về đăng nhập. Thao tác ghi không tự gửi lại. Checkout hiển thị địa chỉ gợi ý và dữ liệu giỏ thật. Ghi đơn chờ BE có định vị và phí giao đã duyệt. [Hợp đồng hiện hành](../../../../docs/API.md)
