# PawNest — Bản tích hợp khách hàng đến quản lý

Mở **http://127.0.0.1:60940/demo.html**. Tài khoản sáu vai trò và các bước demo nằm trên trang này. Mật khẩu tài khoản demo cô lập: `[REDACTED — cấp riêng ngoài Git]`. Đây là API + session + database thật trên loopback, thanh toán mô phỏng; khác bản presentation :60938.

## Nguồn Git và bảo toàn công việc

- Đã `git fetch origin '+refs/heads/*:refs/remotes/origin/*'` trong phiên, nhận BE/luong mới, fe/my-2, fe/merge-20/12 và merge/test mới.
- Nền chạy: `origin/merge/test@1f00e3e`, hậu duệ `fe/merge-20/12@d7b49ba`. Commit d7b49ba có thông điệp “Ghep role khach hang cua Dinh va van hanh cua My”; giữ phần khách hàng từ bản đó cùng các sửa checkout mới hơn trên merge/test.
- Working tree gốc vẫn `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`, giữ 24 tracked edits và các file chưa commit. Không pull/merge đè working tree, không reset/stash/commit/push. Source mới được export vào `handover/fullstack-demo/runtime/` có ignore riêng.
- Đối chiếu ownership: Định phần khách hàng/booking, Mỹ kho/dashboard CN, Minh dịch vụ/kho/tài chính, Lương Auth/đơn/trả/báo cáo. Workbook không có để đối chiếu deadline. Codex làm editor tích hợp theo yêu cầu Minh trong phiên.
- `source-verification.json`: **110 file Core/Controller/Model/Service/API/SQL giữ nguyên nền backend; 55 file khách hàng được kiểm tra giữ nguyên nền Git**. Không thay contract hoặc schema. App/public gốc không bị overlay bởi task này.

## Giao diện đã ghép

| Khu vực | Giao diện / dữ liệu |
|---|---|
| VT01 | Website, tài khoản, đặt lịch, checkout của Định từ nhánh đã ghép; giữ sửa thanh toán/giao hàng mới trên merge/test |
| VT02 | Calendar/phòng/phân công/Tổng quan refined từ workspace hiện tại + ReceptionLive; API/session thật. Chi tiết dịch vụ dùng workflow backend. POS/thanh toán/đơn giữ form backend đã nối ghi |
| VT03 | Calendar công việc và workflow chăm sóc từ bản Git mới, giữ API phân công/nhật ký đúng quyền |
| VT04 | Shell và Overview/Inventory/Receipt/Count mới từ workspace, adapter đọc kho/phieu thật. Không dùng fixture/StaffDemo. Nút “Lập, sửa và xử lý chứng từ” mở backend form; chưa thay toàn bộ editor mới thành live mutation |
| VT05 | Shell/Tổng quan V1.4 mới; số đơn hoàn thành từ báo cáo, cảnh báo tồn từ API kho, occupancy từ actual room snapshot. Giữ — cho metric thiếu contract; link mở báo cáo/nghiệp vụ hiện có |
| VT06 | Báo cáo và công cụ quản trị từ nhánh Git mới, data scope hệ thống |

Module refined giữ riêng `KhungNoiBoMoi.php`, `KhungLeTanRefined.php` và `VanHanhRefined.css` để không ghi đè theme/workflow consumer khác. `backend=1` là lựa chọn presentation dùng form backend cùng role guard, không cấp thêm quyền. Menu/route mới từ backend vẫn dùng whitelist và session hiện có.

## Kiểm thử thực tế

- **6 vai trò đăng nhập / browser smoke PASS**, không JS exception ở màn chính: `smoke-results.json` và ảnh kh01/lt01/cs01/k01/ql01/admin.png.
- **11 nhóm hồi quy dịch vụ PASS**: Calendar, room snapshot/diary, overview, assignment; khách khác CN bị 404; VT03 ghi nhật ký thật và VT02 đọc lại: `live-results.json`, `service-e2e.cjs` và ảnh `live-*.png`.
- **Khách → lễ tân → kho → quản lý PASS qua HTTP API**: khách mua ngay, báo giá, tạo đơn `DH10db4158af9665ecd2`; lễ tân xác nhận demo và tiếp nhận; kho bàn giao tại cửa hàng; khách và quản lý đọc cùng đơn. Xem `order-e2e.json`. API test không thay thế một lượt bấm toàn UI checkout.
- **Booking khách → cọc → lễ tân xác nhận → khách/quản lý đọc lại PASS**: `DL39ca19fd748bcc9ecf`; `booking-results.json`. Ngày hẹn tương lai: không check-in/hoàn thành trước giờ để tránh sai nghiệp vụ.
- **Kho → duyệt → tồn PASS**: phiếu `PNdemomxx1mfqr`, SKU011 tăng từ30 lên31 qua routine thật; có ledger RECEIPT. `api-readback.json` và `api-results.json`.
- **2 nhóm giao diện refined PASS**: 44 SKU và 3 phiếu nhập live, mở được editor backend; VT05 số đơn thật/occupancy2/18 và profit unknown đúng trạng thái. `refined-results.json`.
- Cài đúng dependencies composer.lock: Bacon QR3.1.1, dasprid/enum1.0.7, PHPMailer7.5.0. Không chạy script package. Mail/định vị ngoài chưa có cấu hình kiểm thử thực tế; không gửi mail hoặc thanh toán ngân hàng thật.

## Database và giới hạn

Dùng lại instance demo đã được cho phép từ phiên trước: localhost **64559**, config private chỉ trong runtime; không reset/seed/import database. Test ghi đúng instance demo đó qua API; không truy cập instance3306/3307. Chưa tính checksum toàn dữ liệu DB trước/sau hoặc chứng minh không có actor khác thay đổi DB đồng thời.

**Chưa phải full VERIFIED / chưa hoàn thành toàn bộ FE mới + mọi E2E.** Các điểm còn thiếu:

- VT05 net revenue toàn nguồn, giá vốn dịch vụ/lợi nhuận gộp, revenue composition theo SP/Grooming/lưu trú, cutoff so sánh cùng giờ và ca/thời lượng nhân viên còn thiếu contract đủ căn cứ. Chỉ số backend “doanh thu” ở báo cáo cũ theo chính định nghĩa của backend đó, không nâng thành net revenue V1.4.
- Refined Receipt/Count/Payment editor chưa nối đủ mutation; chuyển tới form backend để demo nghiệp vụ thật. Supplier assignment và đơn vị SKU chưa có đủ trong API, không tự suy nguồn. Ca/swap/cleaning assignment thiếu nguồn vẫn unknown.
- Chưa chạy toàn bộ đăng ký/mail/reset, hoàn trả/refund, delivery địa chỉ qua provider, race conditions, accessibility/zoom và security matrix mọi endpoint. Không công bố toàn bộ E2E đã PASS.
- Luồng mua hàng đã hoàn thành qua API; booking mới chỉ tới xác nhận vì còn trước giờ. Chăm sóc/nhật ký đã thử bằng lượt đang hoạt động có sẵn, không gán hai booking khác nhau thành một luồng E2E duy nhất.

## Chạy lại và file bàn giao

Runtime có sẵn, chạy:

```powershell
& 'C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' handover/fullstack-demo/run.cjs
```

Script tạo secret thanh toán demo ngẫu nhiên trong bộ nhớ, không in ra. Session ở runtime/sessions. Để dựng lại từ đầu cần archive đúng commit backend.zip, config của instance demo còn hoạt động, chạy prepare.py rồi connect-new-ui.py, sau đó composer install theo lock. prepare.py từ chối ghi đè runtime đang có. Không dựng/seed DB hoặc trỏ DB máy thật để vượt lỗi môi trường.

Các file task mới trong handover/fullstack-demo: prepare.py, connect-new-ui.py, IntegratedOverview.js, run.cjs, demo.html, probe.php, smoke.cjs, refined-check.cjs, api-check.cjs, order-e2e.cjs, booking-check.cjs, service-e2e.cjs, verify.py, JSON kết quả/manifest và ảnh. Runtime/base.zip/backend.zip/composer.local.phar không được đưa lên Git. Source khách hàng và backend giữ nguyên; thay đổi tích hợp có thể dựng lại và review qua hai script overlay. Không commit/push trong phiên.

Trạng thái: **DEMO_CONNECTED_PARTIAL_UI** — các luồng nêu trên có evidence; phần contract/editor còn thiếu được ghi riêng để Minh quyết định.


## VT05 V1.4 — runtime refinement, 21/12/2026

[Checkpoint VT05 V1.4](vt05-v1.4/VT05_TongQuan_V1.4_Checkpoint.md) và [gallery kiểm tra giao diện](vt05-v1.4/preview.html). Runtime `merge/test@1f00e3e` có API mới hơn checkout baseline; kết luận thiếu API cũ cần đọc đúng môi trường. Projection server read-only bổ sung không tạo endpoint HTTP. Renderer chart chỉ thử trong harness tách riêng; không đưa fixture vào vận hành. DB demo dừng và metadata datadir bị Access Denied, nên trạng thái **IMPLEMENTED_NOT_VERIFIED**; không dùng kết quả live đợt trước thay kiểm tra đợt này.
