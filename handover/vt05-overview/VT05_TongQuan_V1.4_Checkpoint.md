# VT05 Tổng quan V1.4 — Checkpoint

## I. Environment

- Branch `fe/my`; HEAD trước/sau `acc30858afeb4c64d0457dd70137ee43ee288e88`.
- Có sẵn thay đổi của các đợt trước; không checkout/commit/push/merge/reset/stash. Baseline trong status-before.txt và layout-before.diff.
- Editor task: Codex theo yêu cầu Minh; review FE Mỹ (dashboard CN) + Định (shell), backend Minh + Lương. Workbook không có để kiểm deadline trực tiếp.
- Database Freeze: không chạy SQL, migration, seed, query dữ liệu hoặc mutation API. SHA-256 của 10 SQL file trước/sau khớp trong database-freeze.json; không tuyên bố checksum dữ liệu DB live.
- PHP 8.2.12, Edge headless qua Playwright; local preview trên :60937 với PAWNEST_ENV=development. Không có tài khoản VT05 live/dataset được kiểm thử.

## II. Implementation Summary

Đã triển khai view ba tầng, bốn vị trí KPI, palette riêng, bộ chọn kỳ, trạng thái unavailable rõ ràng; tooltip thiếu giá vốn bằng focus/hover, Escape đóng; một panel overlay có vùng cuộn, chuyển nhóm, click lại để đóng, X/Escape và trả focus. Operational snapshot không đổi theo kỳ. Sidebar collapse dùng ReceptionShell hiện có và CSS có scope riêng.

Tái sử dụng router exact-role guard, Ma_CN từ Auth, KhungVanHanh, MenuQuanTri, ManagementPages, TaiKhoanHeader, token/font của shell, ReceptionShell và helper logout Auth hiện hành. Không sửa router, controller Auth, model hay SQL. Nhánh mới chỉ chạy trên `VT05 / branch-dashboard / managementPage=dashboard`; view services/materials cùng route vẫn dùng implementation cũ.

Chưa hoàn thành: success chart/crosshair/tooltip dữ liệu, donut hover/selected, panel danh sách thật, KPI/trend thật, vận hành/nhân viên thật và loading/empty/error/partial theo response. Các phần này đang unavailable, không tự tạo view model nghiệp vụ hoặc endpoint mới. Dropdown chỉ đổi nhãn kỳ trong trạng thái BLOCKED; không giả vờ đã tải số liệu kỳ mới.

File trong task:

- `app/Views/layouts/KhungVanHanh.php`: bổ sung nhánh guarded, assets, logout API đúng cho VT05, branch identity fallback từ Ma_CN.
- `app/Views/VanHanh/TongQuanChiNhanh.php`: view analytics.
- `public/tainguyen/BranchOverview.css`, `public/js/BranchOverview.js`: presentation/interaction độc lập nguồn demo.
- `app/Services/KyBaoCaoChiNhanh.php`: helper ngày và growth thuần; chưa được gọi ở runtime khi policy timezone còn pending.
- `docs/integration/vt05-overview-learn.md`, hai Skill FE/Integration: bổ sung link và bài học, giữ nội dung cũ.
- `handover/vt05-overview/`: audit, baseline, scripts test, kết quả, matrix, screenshots và checkpoint.

## III. Data Verification

| Chỉ số | Nguồn dữ liệu hiện có | Công thức / quyết định | Verification status |
|---|---|---|---|
| Doanh thu | vw_doanh_thu_ban_hang chỉ đơn Hoàn Thành, trước hoàn tiền | Chưa đủ net revenue/service/refund; không dùng Tong_Tien lịch chưa hoàn tất | BLOCKED |
| Lợi nhuận gộp | Gia_Von_Binh_Quan hiện tại | Net revenue − cost tương ứng; không lấy current cost suy lịch sử | BLOCKED; tooltip đã test |
| Đơn hàng | Don_Hang, Ngay_Hoan_Thanh | Candidate trạng thái Hoàn Thành; distinct Ma_DH; chưa xác nhận POS/refund tổng thể | PARTIAL source / live BLOCKED |
| Lượt thú phục vụ | Dat_Lich + CT_Dat_DV + CT_TC_Dat_Phong | Distinct booking/pet đủ completion; chưa thống nhất completion per pet/booking | BLOCKED |
| Line/donut | Chưa có nguồn analytics được duyệt | Cùng cutoff, cuối line = revenue, phân loại SP/Grooming/lưu trú không đếm trùng | BLOCKED |
| Nhập/kiểm kê | Phieu_NH / Phieu_Kiem_Ke | Không map Nháp thành Chờ duyệt | CONFLICT / BLOCKED |
| Quá giờ | Planned intake + actual intake chưa kết nối | Không hủy/received/completed/future; không tự grace period | BLOCKED |
| Tồn cảnh báo | vw_canh_bao_ton_kho | SL_Kha_Dung <= Dinh_Muc_Ton_Toi_Thieu; distinct SKU/scope nhánh | Source verified; endpoint BLOCKED |
| Grooming | CT_Dat_DV | Booking/pet grouping, ba trạng thái loại trừ; không count service lines | BLOCKED |
| Phòng | Phong + CT_Dat_Phong Đang Lưu Trú | Distinct room; occupied / eligible rooms, mẫu số bảo trì chưa duyệt | BLOCKED |
| Khối lượng | PC_DV không đủ ca/swap/cleaning/stay duration | Giờ phân công / ca thực; không hardcode 8 giờ | BLOCKED |

API nghiệp vụ sử dụng: **không có**. Logout giữ `api/auth.php?action=logout`, chỉ khi người dùng chủ động đăng xuất. Test không gọi logout/ghi dữ liệu. Không tạo HTTP contract mới; đề xuất read model chưa duyệt nằm trong AUDIT.md.

Kỳ/cutoff: helper nhận DateTimeImmutable có timezone explicit, trả khoảng `[start,end)`; today tới reference so cùng giờ hôm qua; last7 từ đầu ngày -6 tới reference, đối chiếu từ -13 tới reference -7; MTD từ đầu tháng tới reference, tháng trước cùng ngày/giờ với ngày được clamp theo tháng; previousMonth dùng hai tháng đầy đủ. Timezone test Asia/Ho_Chi_Minh không phải xác nhận timezone live; BE-TIMEZONE còn PENDING. Growth trả null cho missing/previous<=0/nonfinite. Helper không aggregate tiền hoặc nghiệp vụ trong frontend.

Role/branch: router requireRole VT05 và Ma_CN không rỗng; VT06 không tự vào branch-dashboard. Panel hiện không tải bất kỳ đối tượng nào, không nhận branch ID từ client. Auth query chưa trả Ten_CN nên fallback `Chi nhánh {Ma_CN}` thay demo name map trên riêng Tổng quan.

## IV. UI Verification

Đã xem trực tiếp screenshot laptop và mobile. Ba tầng/4 KPI/nhãn/màu/section lines theo V1.4. Khác demo:

- Giữ header/sidebar thực tế: logo mark P, sidebar 11 mục hiện có, thông tin tài khoản ở header; không thay thành 9 mục trong ảnh, không tự tạo trang ngoài scope.
- Shell VT05 hiện không có clock/notification như VT02. Giữ nguyên, ghi lệch; chưa thiết kế lại component.
- Tên nhánh hiển thị mã từ identity thay vì Thảo Điền; preview user được shell gắn nhãn bản test, không chứng minh identity thật.
- KPI —, biểu đồ neutral unavailable, legend disabled, operational — vì thiếu nguồn. Không có ảnh chart success/trend success/donut selected hay staff panel.
- 1366×768 hiện cần cuộn dọc để xem hết dashboard; chưa đạt mục tiêu toàn dashboard một màn laptop. Không scale/cắt nội dung/thu nhỏ font để ép vừa. Shell/sidebar và bố cục cuối cần review khi có dữ liệu thật.
- Mobile có cuộn dọc và panel full width. Effective viewport 960×600 là proxy cho 150% từ 1440×900, **chưa test browser zoom thực 125–150%**.

## V. Test Results

Acceptance matrix **120 ca: 10 PASS, 0 FAIL, 63 BLOCKED, 47 NOT_RUN**. Đây là trạng thái ca đầy đủ, không cộng smoke/unit thành số PASS E2E.

- 29 assertion trình duyệt PASS, 0 JS error; chi tiết browser-results.json. Preview lần cuối đo 199ms tới root, 13 request local; không kết luận hiệu năng production.
- 17 helper test PASS: ngày nhuận, tháng ngắn, chuyển năm, same cutoff, khoảng half-open và growth edge cases; period-results.json.
- Lint PHP view/layout/helper và node --check PASS; git diff --check cho file tracked thay đổi của task PASS.
- 21 ảnh runtime, xem SCREENSHOTS.md. Một số cùng bố cục để đối chiếu từng vùng; không phải 21 trạng thái nghiệp vụ khác nhau.
- Regression smoke chỉ kiểm HTML HTTP200 và không nạp BranchOverview trên các consumer khác; không chứng minh workflow. routing-diagnostic.json ghi hai URL cũ không có trong whitelist; đã sửa script theo route runtime tab=assignments/payment, không sửa router.
- Live ACL/IDOR/SQLi/XSS dynamic fields/session expiry và F20–F27 nghiệp vụ chưa chạy; không gắn PASS từ source inspection.
- Lần test đầu phát hiện panel overlay che dòng chuyển nhóm phía dưới; đã thêm nhóm điều hướng trong cùng panel và chạy lại, kết quả cuối PASS.

## VI. Deferred Items

Minh/Lương cần xác nhận recognition/net revenue/refund/deposit/voucher; giá vốn lịch sử và phân bổ chi phí dịch vụ tiếp tục hoãn; phân bổ revenue lịch kết hợp; lifecycle pending nhập/kiểm kê; completion booking/pet; room denominator bảo trì; nguồn ca/swap/thời lượng chăm sóc lưu trú và vệ sinh; timezone/cutoff; server branch-scoped aggregation + lazy panel contract; dependency trang nghiệp vụ VT05. Không tạo endpoint để vượt blocker. Tiếp theo là duyệt read model đề xuất trong AUDIT, rồi triển khai nguồn đã được duyệt và success states, test live và visual acceptance.

## VII. Skill Learn

Đã bổ sung 32 mục trong docs/integration/vt05-overview-learn.md và link ở Skill FE/Integration. Mỗi mục có bối cảnh, vấn đề, quyết định, lý do, source, cách dùng, anti-pattern, test, dependency và verification status. Phân biệt source verified, design approved, helper/preview tested và dependency pending.

## VIII. Final Status

**IMPLEMENTED_NOT_VERIFIED** — phần giao diện ở trạng thái BLOCKED và interaction độc lập đã triển khai/kiểm tra; chưa hoàn thành đầy đủ V1.4 và chưa đạt Definition of Done. Không dùng VERIFIED hoặc công bố dữ liệu live đã kết nối. Không tự mở rộng scope để tạo/thay contract hoặc xử lý giá vốn.
