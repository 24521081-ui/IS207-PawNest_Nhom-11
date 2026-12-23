# VT03 — bàn giao nhiệm vụ chăm sóc lưu trú

Ngày 23/12/2026. Đã triển khai và kiểm thử thực tế trên `fe/my-update`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`. Không commit/push. Các thay đổi local có trước được giữ nguyên. Phân công tham chiếu: Định FE, Minh BE lưu trú, Lương Auth/nhân viên; không có workbook Excel trong checkout để xác minh tiến độ/deadline gốc.

## Mở demo

- [Đăng nhập VT03](http://localhost:8028/index.php?trang=dang-nhap&next=care-stays)
- Tài khoản: `chamsoc.demo@pawnest.test`
- Mật khẩu demo: `PawNestCare!2026`
- [Chăm sóc lưu trú](http://localhost:8028/index.php?trang=care-stays&ngay=2026-12-23) · [Lịch làm việc](http://localhost:8028/index.php?trang=care-assignments&ngay=2026-12-23)
- Database server VT03: `pawnest_fullstack_demo_20261223_v2`, MySQL 8.4.13, cổng 3307. Đã đối chiếu ID/trạng thái/giờ thực tế từ API với SELECT trực tiếp. Không ghi vào `paw_nest` mặc định hoặc DB VT04 cổng 8016.

Trong tab lưu trú, chọn **Milo / FS-P02**: đang `1/3`, Cho ăn trưa đang thực hiện, có nút **Xác nhận**. Nhấn nút → tiến độ `2/3`, công việc tiếp theo Thay nước 14:30. Tải lại và chuyển sang Lịch làm việc vẫn giữ trạng thái. Miu / FS-P03 có `2/3`; Bông / FS-P01 và Coco / FS-P04 có `3/3`; các thú khác còn nhiệm vụ để demo Bắt đầu → Xác nhận. Đây là dữ liệu sống; thao tác thêm sẽ thay đổi các mẫu số/trạng thái ghi tại mốc bàn giao.

Nếu cần khởi động lại từ gốc repo:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/chay-demo-vt03.ps1 -Database pawnest_fullstack_demo_20261223_v2 -Port 8028
```

Không chạy lại nếu cổng đang hoạt động. Script seed cộng thêm, chạy riêng khi cần bổ sung ngày hiện tại/ngày mai còn trong khoảng đặt phòng:

```powershell
& C:/xampp/php/php.exe scripts/tao-nhiem-vu-luu-tru-demo.php pawnest_fullstack_demo_20261223_v2
```

## File thêm/sửa trong lượt này

| File | Thay đổi |
| --- | --- |
| `database/migrations/20261223_Nhiem_Vu_Luu_Tru.sql` | Thêm một bảng nhiệm vụ; FK đến phân công phòng, thú/phòng, người thực hiện và nhật ký; khóa chống trùng |
| `app/Models/NhiemVuLuuTru.php` | Đọc nhiệm vụ theo nhân viên/chi nhánh, kiểm tra điều kiện và chuyển trạng thái; ghi nhật ký liên kết duy nhất |
| `app/Models/VongDoiDichVu.php` | Bổ sung nhiệm vụ vào DTO chi tiết riêng VT03; nhận biết DB chưa migration |
| `app/Models/ThaoTacDichVu.php` | Điều phối hai thao tác nhiệm vụ trong transaction booking hiện có |
| `app/Controllers/VongDoiDichVuController.php` | Allowlist hai action VT03 và body `{ma_dl,ma_nvlt}` |
| `public/js/CareWorkspace.js` | Một collection server cho bảng/drawer/timeline; tiến độ thật, việc tiếp theo, bắt đầu/xác nhận và reload |
| `public/tainguyen/DesktopStaffContent.css` | Thêm thanh navy 3px và danh sách nhiệm vụ, chỉ scope `.role-vt03` |
| `scripts/tao-nhiem-vu-luu-tru-demo.php` | Migration và seed cộng thêm, DB demo tường minh, không reset trạng thái/ghi đè dữ liệu |
| `scripts/chay-demo-vt03.ps1` | Server VT03 riêng cổng 8028, kiểm tra cả IPv4/IPv6, DB/env tường minh, log/session riêng |
| `docs/API.md` | Thêm mục liên kết contract VT03, giữ thay đổi có trước |
| `docs/integration/vt03-care-tasks.md` | Contract/schema, semantics thời gian, quyền, lỗi, hướng dẫn chạy |
| `handover/vt03-care-fix/IMPLEMENTATION.md`, `evidence/` | Bàn giao, JSON kết quả và ảnh thực tế |

Các file test local trong `test/vt03-tasks/` (được ignore): `e2e.cjs`, `smoke.cjs`, `prepare-security.php`, `close-security-fixtures.php`, `verify-db.php`, snapshot source/data trước sửa. Không đưa credential fixture vào tài liệu hay public. Hai danh tính kiểm thử mới, không có phân công, đã khóa và chuyển nhân viên sang Nghỉ Việc sau kiểm thử để không tăng công suất nhân sự demo. Không sửa nhân viên/tài khoản có trước.

## Schema/API đã triển khai

Giữ `PC_Luu_Tru` làm nguồn nhân viên phụ trách và suy chi nhánh qua booking; giữ `Nhat_Ky_Luu_Tru` là lịch sử thực tế. Bảng mới chỉ chứa nhiệm vụ cần có, không nhân đôi phân công/phòng/thú/chi nhánh. Số nhật ký không tham gia tử số hay mẫu số tiến độ.

- GET `api/dich-vu-dat-lich.php?action=chi-tiet&id=...`: thêm `Ho_Tro_Nhiem_Vu_Luu_Tru`, `Nhiem_Vu_Luu_Tru` cho VT03.
- POST cùng endpoint: `bat-dau-nhiem-vu-luu-tru`, `xac-nhan-nhiem-vu-luu-tru`, body `{ma_dl,ma_nvlt}`. Dùng lại Session/CSRF/guard và transaction/khóa booking. Thời gian thực tế, người thực hiện lấy từ server/session.
- Xác nhận lặp giữ timestamp và nhật ký cũ. Khi lỗi mạng/5xx chưa biết kết quả, UI yêu cầu làm mới trước khi tiếp tục.
- Giờ dự kiến không phải giờ thực tế. Cho phép thực hiện sớm/muộn **trong cùng ngày**, không cho xác nhận ngày mai hay sửa lùi thời gian. Grooming giữ nguyên điều kiện riêng.

Chi tiết: [contract](../../docs/integration/vt03-care-tasks.md).

## Kết quả kiểm thử

**PASSED: 31 ca** Chrome headless/Playwright, đăng nhập thật, PHP 8.2.12 + MySQL 8.4.13, không mock dữ liệu nghiệp vụ. Bộ chính chạy trên localhost:8020, đối chiếu trực tiếp DB. [Kết quả máy đọc](evidence/results.json).

Cuối lượt phát hiện nhiều listener IPv6 cùng cổng 8020; đã dừng hai server do chính lượt này tạo và chuyển link bàn giao sang cổng trống 8028, một listener, cùng DB. Không dừng các server không rõ chủ. Script khởi động mới kiểm cả TCP/TCPv6. Đăng nhập mới trên server bàn giao và kiểm tra dữ liệu còn giữ sau khởi động: [bằng chứng](evidence/restart-read.json).

- Ba nhiệm vụ/thú đúng 08:00, 12:00, 14:30; phân công theo thú/phòng/nhân viên/chi nhánh hiện có.
- UI Bắt đầu → tải lại vẫn đang thực hiện → Xác nhận → `1/3`, `2/3`, `3/3`; mỗi bước tải lại vẫn đúng. Các thời điểm thực tế 14:03:38, 14:03:42, 14:03:46 của lượt hoàn tất chính khác giờ dự kiến.
- Nhấn xác nhận ba lần chỉ gửi một request. Gọi xác nhận lặp giữ nguyên thời điểm và không thêm nhật ký. Bắt đầu lại việc đã xong trả 409.
- Chặn hoàn thành trước bắt đầu (409), nhiệm vụ ngày mai (409), nhiệm vụ không tồn tại/sai booking (404), giả mạo mã nhân viên/body sai (400), thiếu CSRF (403), khách (401), VT04 thực hiện nhiệm vụ (403).
- Hai tài khoản VT03 kiểm thử đăng nhập thật: người không được giao ở CN01 và người CN02 đều bị từ chối đọc/bắt đầu/xác nhận nhiệm vụ CN01 (404).
- Hai tab dùng cùng ID/trạng thái. Timeline có 30 nhiệm vụ lưu trú hôm nay + 8 dịch vụ cũ. Ngày giữ qua đổi tab/reload; ngày mai chỉ đọc.
- Drawer không tràn ngang ở 1440×900, 1280×720, 1024×600.
- So pixel Sidebar/Header của cả hai tab VT03 với source trước sửa: giống hệt. So toàn ảnh năm tab VT04 bằng đăng nhập kho thật, CSS trước/sau: giống hệt. VT04 chỉ kiểm tra đọc, không thực hiện nghiệp vụ kho.
- Không lỗi JavaScript, không phản hồi 5xx trong bộ kiểm thử; log PHP không có Warning/Fatal/SQLSTATE/Parse error hoặc lỗi service read.
- Lint PHP các file logic đã sửa/thêm, `node --check`, `git diff --check`: đạt. Cảnh báo Git CRLF ở file kho có từ working tree trước sửa, không thay file đó.

**Đối chiếu MySQL cuối lượt:** 60 nhiệm vụ cho hôm nay/ngày mai; 12 hoàn thành, 1 đang thực hiện, 47 chưa thực hiện tại mốc chụp. Tất cả nhiệm vụ hoàn thành có liên kết nhật ký đúng thú/phòng/nhân viên/thời điểm. Không có phân công sai chi nhánh. [DB cuối lượt](evidence/database-final.json).

Đã băm từng bản ghi có trước trong 49 bảng (678 dòng) rồi kiểm lại sau thử: không có bản ghi cũ bị sửa/xóa. Chỉ bổ sung nhiệm vụ, nhật ký mới và hai danh tính test đã ngừng hoạt động. Seed chạy lại thêm 0 nhiệm vụ, không reset dữ liệu. [Hash các file shell/VT04 được bảo vệ](evidence/protected-files.json) đều không đổi so đầu lượt.

Lượt E2E đầu dừng do selector test chọn cả dialog ẩn của shell; dữ liệu đã ghi được giữ nguyên. Đã sửa selector, chạy lại luồng tiến độ trên thú còn nhiệm vụ chưa làm, không reset trạng thái. Lượt hoàn tất 31 ca có JSON riêng nói trên.

## Ảnh và giới hạn

- [Bảng lưu trú](evidence/stays.png) · [Drawer và Xác nhận](evidence/stay-drawer.png) · [Timeline](evidence/timeline.png)
- [Tiến độ 1/3](evidence/progress-1-of-3.png) · [2/3](evidence/progress-2-of-3.png) · [3/3](evidence/progress-3-of-3.png)

Lịch theo ngày lưu trong DB và seed có thể sinh lại các ngày còn thiếu trong phạm vi đã mô tả. Chưa làm bộ chạy nền tự sinh định kỳ vô hạn, màn quản lý lịch/quy tắc hoặc bàn giao nhiệm vụ đang làm giữa hai nhân viên; không có yêu cầu mở rộng các luồng đó trong lượt triển khai này. Không kiểm thử sang các phân hệ ngoài VT03 và hồi quy đọc VT04 đã được duyệt.
