# Tiến độ tiếp nối Frontend PawNest

Cập nhật: 13/12/2026. Workspace: `PawNest-New-LeTan-Work` (bản sao không có `.git`). Repository gốc `PawNest-New` vẫn nguyên trạng; không commit, push, merge hoặc publish.

## Mốc đã chốt: nghiệm thu UI/UX 5 role

- 54/54 nhóm browser check PASS; 46 route trên VT02–VT06 tại 1440/768/390; 114 lượt preview route và 24 lượt VT02 route/viewport ở lượt nghiệm thu.
- Dashboard 15 ảnh giữ tại `screenshots/final/`; VT02 mobile sau sửa wrapping được cập nhật ở `dashboard-vt02-390-final.png`.
- Patch `pawnest-admin-ui.patch` gồm 19 file runtime; `git apply --check` PASS trực tiếp trên source gốc và snapshot cô lập, chỉ đọc. Không áp dụng patch, không đổi `safe.directory`.
- VT02: login/session/logout qua Auth hiện hữu trên local 8012 PASS; dữ liệu lịch/đơn/khách/thú/POS vẫn mock.
- VT03: 7 màn preview; chưa có tài khoản thật, dữ liệu chăm sóc/phòng mock.
- VT04: 8 màn sau thay đổi; chưa có tài khoản thật, dữ liệu kho/phiếu/đơn mock. Route/menu/form điều chuyển đã gỡ; direct route cũ trả 404 trên localhost:8012.
- VT05: 10 màn preview; giữ nguyên source/chức năng trong giai đoạn tiếp theo.
- VT06: 12 màn preview; giữ nguyên source/chức năng trong giai đoạn tiếp theo.
- Giới hạn chung: ngoài API Auth không tìm thấy endpoint nghiệp vụ hoặc Service dùng được trong checkout. Không được gọi/mock endpoint giả như API thật. Các luồng nghiệp vụ vận hành chưa nối API; login thật VT03–VT06 chưa được cung cấp.

## Phạm vi đang tiếp tục

Chỉ VT02, VT03, VT04. Ưu tiên chức năng và phối hợp Backend. Đồng bộ token navy `#003459`, kem `#fff8eb`, vàng nhấn `#f7dba7`, font Be Vietnam Pro với fallback Arial trên đúng ba role; VT05/VT06 và storefront giữ nguyên. Gỡ mọi lối vào điều chuyển kho khỏi UI VT04, không sửa backend/API/Auth/database.

## Dependency Backend cần chốt trước khi nối

- VT02: list/detail lịch và chuyển trạng thái duyệt/từ chối/tiếp nhận/bàn giao; list/detail đơn và điều kiện hủy; tra cứu khách/thú; quote, thanh toán, bill POS.
- VT03: lịch phân công, cập nhật bước chăm sóc, nhật ký, dữ liệu lưu trú/phòng.
- VT04: tồn theo SKU + chi nhánh, phiếu nhập/xuất/kiểm kê, xử lý đơn và chuyển trạng thái.
- Mỗi endpoint cần contract về method/DTO/trạng thái/lỗi/CSRF/idempotency và phân quyền. `Ma_CN` phải lấy từ session/DB ở backend; client không được tự chọn chi nhánh để mở rộng phạm vi. Chính sách kho: một kho mỗi chi nhánh, không kho tổng, không điều chuyển.

## Trạng thái công việc

| Hạng mục | Trạng thái |
|---|---|
| Chốt UI/UX 54/54 và lưu bằng chứng | PASS |
| Patch mới và kiểm tra trên snapshot cô lập | PASS |
| Kiểm tra `git apply --check` trên source gốc | PASS chỉ đọc; không áp dụng patch |
| Đồng bộ navy–kem và Be Vietnam Pro có fallback cho VT02–VT04 | PASS source; direct preview 200 |
| Gỡ điều chuyển khỏi menu/route/JS VT04 | PASS source + direct route 404 |
| Nối nghiệp vụ bằng API thật | BLOCKED: chưa có endpoint nghiệp vụ/contract trong source |
| VT05/VT06 | GIỮ NGUYÊN |
- Direct route check: admin-preview&role=VT04 trả HTTP 200 và có StaffOpsTheme.css; route cũ warehouse-transfers trả HTTP 404 trên localhost:8012.

## Tiếp nối 13/12 · Lưu mốc FE

Đã thêm nhật ký, ảnh, phiếu nhiều SKU ở bản thử. Lint 114 view đạt. Cần kiểm lại ảnh, thay đổi số lượng và hồi quy VT05–VT06. Dùng Node/Playwright trong codex-primary-runtime.

VT02 đã sửa liên kết hàng đợi qua le-tan-lich-dat, lọc ngày, gửi lại sau lỗi, lịch sử ghi chú, hủy đơn chờ theo readiness và in lại POS. Đang chờ regression.

VT03–04 đã tách nhánh xử lý theo role, sửa vòng đời nhật ký/phòng, sửa và gửi nháp, tra phiếu theo SKU, chuẩn bị/đóng gói/bàn giao. Chờ kiểm thử trên 8012.

VT02 · Duyệt đơn Pending, kiểm lịch và cọc, tiếp nhận, phụ thu chỉ chờ khách, hóa đơn từng dòng, kiểm dư nợ và rollback POS. Mẫu dùng chung theo CN, hồ sơ chỉ kiểm form.

VT03 · Việc theo chi tiết và người, vật tư, kỳ lưu trú, nhật ký theo ngày, vệ sinh và đồng bộ phòng từ quầy. Chưa có API ảnh.

VT04 · Tồn thực và giữ chỗ, phiếu và hao hụt, sổ dự kiến chỉ đọc, chuẩn bị và giao, nhận hàng trả đã duyệt. Không có điều chuyển hoặc ghi sổ thật.

Chốt 13/12 · 55/55 hồi quy, 13/13 VT02, 5/5 VT03–04, 6/6 luồng demo. PHP 114 và JS 31 PASS. Patch pawnest-vt02-vt04.patch kiểm thành công trên bản sao đầu phiên. Xem VT02-VT04_BACKEND_TEST_READINESS.md. Còn API và quyền ở IMPLEMENTATION_STATUS.md.

### 14/12/2026 · VT04 · Lập và gửi phiếu kiểm kê

- FE mock IMPLEMENTED. Mỹ phụ trách FE, Minh phụ trách kho, Lương hỗ trợ SKU và nhân viên theo team-ownership và BUSINESS_REQUIREMENTS_AUDIT (38, 40). Bản làm việc thiếu .git, Excel, SQL và hai Use Case gốc. Đối chiếu theo yêu cầu, FRONTEND_DATABASE_AUDIT và docs/database/database-audit.md.
- Mở http://localhost:8012/index.php?trang=admin-preview&role=VT04 hoặc http://localhost:8012/index.php?trang=warehouse-stocktake&previewRole=VT04. MenuQuanTri.php và KhungVanHanh.php giới hạn thay đổi ở VT04. Dashboard và liên kết sản phẩm cũ chuyển về tồn kho. AdminConsole.js cấp dữ liệu cho Stocktake.js và Stocktake.css.
- Phiếu dùng StaffDemo.docs chung theo chi nhánh. Nhãn Chờ duyệt dùng trạng thái mock có sẵn Chờ xem xét demo và submittedAt. Ghi chú và lý do theo cơ chế sessionStorage chỉ đọc lại ở tab nhập. VT04 không duyệt hoặc ghi tồn. Kho hiển thị theo chi nhánh, tồn vật lý mock bằng khả dụng cộng giữ chỗ, đơn vị tạm là gói, cái, chai. SKU mẫu chưa có ảnh và chưa có đơn vị lẻ.
- Contract PENDING. Phieu_Kiem_Ke.Trang_Thai chỉ có Nháp, Đã Duyệt, Đã Hủy. Cần chốt dấu gửi duyệt, lý do hủy, Ma_NV_Lap và Ma_NV_Duyet từ Nhan_Vien, Ma_Kho từ Kho theo chi nhánh, Ma_SKU từ Phien_Ban_SP, Don_Vi_Tinh từ San_Pham và quy tắc số lẻ. CT_Kiem_Ke dùng SL_He_Thong, SL_Thuc_Te DECIMAL(16,3), Ly_Do và Ma_BD_Cuoi bắt buộc. Chưa có API lấy mốc. BE cần khóa phiếu và Ton_Kho, kiểm quyền VT05, kiểm mốc và lượng giữ chỗ, trả xung đột khi thay đổi, chỉ chốt Ngay_Chot và ghi Bien_Dong_TK loại AUDIT một lần trong giao dịch duyệt hợp lệ.
- PASSED trên Chrome 1440 và 360 px. Kiểm menu 6 mục, chuyển hướng giữ previewRole, toàn kho 8 SKU (6 khớp, 1 thiếu, 1 thừa), tìm và thêm bỏ SKU, số 0, trống, âm, sai định dạng, thiếu lý do, gửi xác nhận, lọc mã/ngày/trạng thái, tải lại và xem chi tiết chỉ đọc, cảnh báo thay đổi khác tab, tồn trước sau giống nhau, không tràn ngang. PHP lint và JS syntax PASS. Chưa thử API, tài khoản thật hoặc duyệt VT05. Không chạy toàn bộ suite.
