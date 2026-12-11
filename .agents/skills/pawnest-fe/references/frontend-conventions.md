# Tra cứu FE trên nhánh PawNest

Đường dẫn code tính từ gốc repository. Bản gốc của Định khảo sát `fe/hoan-thien-giao-dien`, commit `344b13f1211327b5d11d0df0521a43308c634f42`. Bản này đối chiếu `origin/main` tại `839d2ca642497b05ffb2e4d381a5cf2a52b1353a`, trong worktree detached HEAD ngày 11/12/2026. Kiểm tra lại route và nơi gọi khi nhận task mới. “Đã triển khai” dưới đây chỉ xác nhận có code; không đồng nghĩa đã chạy kiểm thử trong đợt tài liệu.

## Bản đồ tra cứu

| Cần tìm | Điểm bắt đầu | Hiện trạng và cách dùng |
|---|---|---|
| Route và dữ liệu đầu trang | `public/index.php` | Query `trang` chọn một trong 33 route và module JS. Whitelist nằm ngay trong file; dữ liệu sản phẩm/chi nhánh/dịch vụ/phòng phần lớn là mock. Có `url()`, `h()`, `anh()`, `tien()`, `icon()`, `theSanPham()`. |
| Route bổ sung | `routes/web.php` | Có bảng 33 route nhưng chưa được `public/index.php` nạp. Không mô tả là router runtime hoặc chỉ sửa bảng này để mở màn. |
| Cửa hàng và tài khoản | `app/Views/layouts/KhungCuaHang.php`, `KhungTaiKhoan.php` | Khung cửa hàng ghép `Components/DauTrang.php`, `ChanTrang.php` và View. Khung tài khoản dùng lại khung này, bổ sung `MenuTaiKhoan.php`. Layout nhúng JSON `pawnest-data`, modal/toast, nạp JS theo route. |
| Form đặt lịch | `app/Views/CuaHang/DatLich/Forms.php`, `public/js/DatLich.js` | Route `dat-lich` cho Grooming/lưu trú/kết hợp. Bốn partial cạnh form: `ChonThuCungChiNhanh.php`, `ChonDichVu.php`, `ChonLuuTru.php`, `TongHopChiPhi.php`. JS dùng giờ/phòng giả lập, lưu lịch “Đã xác nhận (demo)”; sửa partial chung phải xét cả ba kiểu đặt. |
| Sổ lịch và menu nội bộ | `app/Views/VanHanh/LichDat/`, `layouts/KhungVanHanh.php`, `Components/MenuVanHanh.php`, `public/tainguyen/VanHanh.css` | Mới có sườn, router chưa mở sổ lịch lễ tân. `tai-khoan-lich-dat` và `LichDat.js` là lịch sử khách hàng. Quyền chi tiết và phạm vi chi nhánh còn cần nhóm xác nhận. |
| Sản phẩm và đơn | `CuaHang/SanPham/ChiTietSP.php`, `CuaHang/GioHang/DanhSach.php`, `CuaHang/DatHang/Forms.php` trong `app/Views/`; `SanPham.js`, `GioHang.js`, `DatHang.js`, `Chung.js` trong `public/js/` | Variant và giới hạn 20 là demo; chưa có chi nhánh cung cấp/tồn thật. Checkout tạo đơn local, không phải giao dịch BE. `CuaHang/ThanhToan/ThongTin.php` include lại form đặt hàng. |
| CSS và component dùng lại | `public/tainguyen/{Chung,ThanhPhan,CuaHang,TaiKhoan}.css` | Khung cửa hàng nạp ba file đầu theo thứ tự này, thêm `TaiKhoan.css` ở tài khoản. `.field/.notice/.error` ở CSS chung, `.btn/.btn.outline` ở CSS thành phần, `.table/.slots` ở CSS cửa hàng. Kiểm stylesheet thực sự được nạp trước khi dùng class. |
| JS và thông báo | `public/js/Chung.js`, `XacThuc.js` | Chung có `P.api/P.mount/P.url/P.img`, `modal/closeModal/notify`, `esc/empty`, state demo. Các PHP partial `LoiNhapLieu/ThongBao/NhanTrangThai/XacNhanThaoTac` chỉ có chú thích, không phải component hoàn chỉnh. |
| Xác thực | `public/api/auth.php`, `app/Core/Auth.php`, `app/Controllers/AuthController.php`, `app/Models/TaiKhoan.php` | Có PHP session/CSRF/guard và Auth API. XacThuc.js gọi P.api cho login/register/logout; register FE thiếu confirm, reset FE chưa nối. Router tài khoản yêu cầu VT01. Chưa kiểm DB/UI trong đợt này. |
| Cấu hình và schema | `Config/`, `database/` | Đã chuyển từ `app/Config/` và `PawNest_SQL_v3/` so với baseline. Chỉ đọc điểm phụ thuộc; không đưa cấu hình local/SQL/source vào ZIP FE hoặc sửa chúng trong task này. |
| Nguồn review | `docs/frontend/frontend-integration-input.md`, `docs/integration/pending-decisions.md` | Integration Input là kiểm kê FE; Backend 1.0.1 và [Integration 1.0.0-rc.1](../../pawnest-integration/SKILL.md) ghi riêng hợp đồng đã xác nhận và các điểm mở. Các bản HTML `docs/QuyChuanGiaoDien/khach-hang.html`, `noi-bo.html` được Định dẫn trước đây chưa có trong checkout này; không tạo link local giả. |

Thư mục View bám khu vực/nghiệp vụ như `CuaHang/DatLich`, `VanHanh/LichDat`; nhiều phân hệ dùng `DanhSach.php`, `ChiTiet.php`, `Forms.php`, một số dùng `ChiTietSP.php`. Giữ đúng tên thực tế của route. Tìm route, `require`, selector và hàm ở View lẫn JS trước khi sửa dependency chung.

## Tồn kho theo SKU và chi nhánh

Đây là quy chuẩn chính thức theo xác nhận của Mỹ/Minh, áp dụng cả online và phạm vi dữ liệu màn kho:

- Không có kho tổng. Mỗi chi nhánh có kho riêng; không điều chuyển hàng hóa giữa các kho.
- Mỗi tồn khả dụng gắn với đúng SKU và chi nhánh do BE trả. Không tự lấy tồn vật lý trừ giữ chỗ ở FE, không cộng các chi nhánh thành lượng có thể đặt.
- Khách mua online phải xác định chi nhánh cung cấp. Danh sách/chi tiết sản phẩm hiển thị đúng ngữ cảnh chi nhánh, SKU và số tồn khả dụng đã nhận; không dùng nhãn “có sẵn” hay giới hạn demo thay số tồn thật.
- Khi đổi SKU/chi nhánh, cập nhật tồn tương ứng và chỉ áp dụng response cho lựa chọn hiện tại. Trong lúc chờ hoặc lỗi, không dùng tồn cũ để cho xác nhận mua; trình bày loading/lỗi và cho thử lại. Đây là hướng dẫn cần triển khai khi nối API, chưa có trong luồng sản phẩm hiện tại.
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

Trước nối chức năng, FE/BE thống nhất ngắn gọn: endpoint, HTTP method, tên/kiểu trường, request/response body, mã lỗi, auth/role/branch và cập nhật UI. Ghi điều còn mở thay vì dựng endpoint. FE nhận thao tác/gửi request/render; BE xác thực dữ liệu/quyền/nghiệp vụ và quyết định kết quả. Client validation không thay kiểm server.

`P.api(path, {method = 'GET', body} = {})` dùng Fetch same-origin và cookie phiên; body object được JSON.stringify, đặt JSON Content-Type, gửi `X-CSRF-Token` cho method ghi. Helper nhận envelope `success/message/data/csrf_token`, trả result khi thành công, ném Error có status cho lỗi HTTP JSON; lỗi mạng và phản hồi không phải JSON đi qua catch. Helper cập nhật token chỉ khi response thành công; không khẳng định nó lấy được token từ response 401. Cần tải lại trang hoặc thống nhất cách lấy token sau hết phiên/CSRF sai. FormData upload chưa được helper hỗ trợ riêng. Chưa thấy XHR/jQuery AJAX trong source chạy.

Auth thực tế nằm ở `public/api/auth.php?action=...`: GET `me`; POST `register/login/logout/forgot-password/reset-password`. POST cần CSRF. Đọc `docs/API_Auth.md` trong checkout để biết trường/status, không áp dụng hợp đồng đề xuất cho API khác như đã chốt.

| Vấn đề | Source main và việc FE còn cần thống nhất |
|---|---|
| Đăng ký | BE cần string `name/email/phone/password/password_confirmation`; form trong `XacThuc.js` thiếu trường cuối nên chưa khớp. Validation theo BE: tên 1–100 ký tự sau trim, email tối đa 254 byte, phone 10 số bắt đầu 0, password tối thiểu 6 ký tự/tối đa 72 byte. Không tự sửa auth trong task tài liệu. |
| Đăng nhập | BE nhận `identifier` email/SĐT, vẫn tương thích `email`; FE đang dùng input email. Thống nhất thay input và request cho cả hai kiểu, không khẳng định FE đã hỗ trợ SĐT. |
| Quên/reset | BE có code nhận email và reset bằng token/password/confirm; FE vẫn thông báo chưa triển khai. Trang nhận fragment, cấu hình email/khóa và luồng thông báo còn cần Lương/FE xác nhận; không tạo endpoint mới hoặc gửi thư trong task tài liệu. |
| Session/quyền | PHP cookie phiên/CSRF/guard đã có; router account yêu cầu VT01. Không lấy `state.user` làm guard server. BE phải kiểm lại role, chi nhánh, chủ sở hữu mỗi nghiệp vụ. |

Đặt lỗi cạnh trường, nối `aria-describedby`/`aria-invalid` khi có lỗi và giữ giá trị hợp lệ. Auth hiện chỉ có vùng lỗi chung `auth-message`; lỗi theo field trong response còn cần BE xác nhận. Trong lúc gửi khóa nút, hiển thị loading, có catch/finally phục hồi khi lỗi phù hợp. Thành công chỉ sau BE trả thành công, không toast từ local như giao dịch thật. Với 401/403, lỗi CSRF, validation, mạng hoặc sai JSON, hiển thị đúng trạng thái và cho đăng nhập lại/thử lại phù hợp; không lặp request ghi mù quáng.

Modal dùng `modal()/closeModal()`, giữ focus Tab/Shift+Tab, Escape và trả focus về nút mở; gắn sự kiện sau khi dựng form. Empty state phân biệt chưa có dữ liệu và tải lỗi. Với lựa chọn đổi liên tục, bỏ response cũ hoặc hủy request khi phù hợp; cách `ChiNhanh.js` dùng `routeRequest` và `isConnected` chỉ đang có trong mock chỉ đường, không phải bảo đảm chung cho API thật. Chống double submit ở FE hỗ trợ UX; idempotency giao dịch phải được BE chốt.

## Phối hợp Mỹ và Định

Tra [phân công theo Excel](../../pawnest-integration/references/team-ownership.md) cho owner theo màn; editor của file chung xác nhận theo đợt. Trước sửa chung router/layout/Components/Chung.js/CSS, kiểm dependency và chốt một người ghi trong cùng đợt, người còn lại review phần ảnh hưởng. Mỗi task ghi file sẽ chạm và điểm giao BE; tách các phần độc lập để tránh hai người cùng ghi cùng file. Không tự reset/stash/checkout đè thay đổi, không tự gửi tin ra ngoài. Handoff gồm diff, route, dependency, ca đã chạy và điểm chưa xác minh. Chỉ cập nhật owner/contract khi có bằng chứng nhóm xác nhận.

## Kiểm thử trước khi bàn giao

- Chạy luồng chính qua route runtime; đối chiếu View/CSS/JS thực sự nạp. Nội bộ cần kiểm role, chi nhánh và BE từ chối quyền; sườn không có route chưa thể coi là đã test UI.
- Form: thiếu trường, sai kiểu, confirm lệch, email/SĐT, giữ dữ liệu sau lỗi, gửi lặp, 401/403/CSRF/mạng/sai JSON. Reset phải có môi trường và xác nhận trước khi chạy gửi thư/giao dịch.
- Tồn: chọn SKU/chi nhánh, tải lỗi, 0 tồn, vượt tồn, số lượng thay đổi, response sai thứ tự, thiếu tồn ngay lúc đặt. Thử ví dụ chi nhánh 02 có 3, cả COD; không áp giới hạn 20 như chính sách thật.
- Booking: Grooming/lưu trú/kết hợp, đổi chi nhánh/ngày/thú cưng, phòng/slot vừa hết, trạng thái server và lỗi validation. Chưa chốt nghiệp vụ thì ghi điểm chặn thay vì suy đoán.
- Kiểm desktop/mobile, hai phía breakpoint, console, bàn phím/focus modal; CSS chung cần xem cả cửa hàng và tài khoản. Phân biệt loading, empty, success và error.
- Ghi ca thật đã chạy, môi trường, source commit và mock/BE thật. Kết quả cũ trong tài liệu Auth chỉ là lịch sử; đợt cập nhật skill này chỉ kiểm tài liệu/ZIP/bảo toàn file, chưa kiểm UI/DB/API.
