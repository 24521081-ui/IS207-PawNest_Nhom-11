# VT03 — Lịch làm việc và chăm sóc lưu trú, 23/12/2026

Đã sửa frontend trong phạm vi hợp đồng hiện tại. **Nghiệm thu toàn bộ yêu cầu: còn phụ thuộc Backend** vì hệ thống chưa có nhiệm vụ chăm sóc lưu trú theo giờ. Không tạo dữ liệu nhiệm vụ giả, không coi nhật ký hoặc trạng thái đang lưu trú là nhiệm vụ.

## Phạm vi và phân công

- Branch `fe/my-update`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`; không commit, push, reset, merge hoặc đổi branch.
- Working tree đầu vào đã có nhiều thay đổi, gồm cả Backend, cấu hình, shell, API docs và các file chăm sóc/kho chưa tracked. Task này chỉ sửa `public/js/CareWorkspace.js`, phần selector `.care-*`/`#care-workspace` trong `public/tainguyen/DesktopStaffContent.css`, và thêm bằng chứng/báo cáo tại đây. Không quy các diff Backend có sẵn cho task này.
- Định phụ trách FE chăm sóc; Minh phụ trách BE dịch vụ/SQL; Lương phụ trách Auth/nhân viên. Theo `team-ownership.md`, hàng 25–28, 32–36, 43–47, 52–55. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong clone, nên không xác minh deadline/tiến độ trực tiếp. Codex là editor cho hai file FE trong phạm vi yêu cầu này; không sửa component/layout dùng chung.
- Đã đọc Frontend, Backend, Integration và các reference transport, ownership, handover, pending decisions, PHP contract, coding conventions. Dùng lại Drawer `.desktop-drawer`, trường thông tin `ChiTiet.fields`, token và typography hiện có.

## Audit nguyên nhân và dữ liệu

Route runtime: `public/index.php` → `app/Views/layouts/KhungVanHanh.php` → `#care-workspace` → `CareWorkspace.js`; style nghiệp vụ `DesktopStaffContent.css`. Hai tab dùng cùng collection từ `api/dich-vu-dat-lich.php?action=danh-sach` và `chi-tiet`, qua `P.api` Session/CSRF. Các action/field được đối chiếu `docs/API.md` và `docs/integration/service-lifecycle.md`.

| Khái niệm | Nguồn đã có | Kết luận |
|---|---|---|
| Công việc grooming | `CT_Dat_DV`, `PC_DV`; giờ dự kiến bắt đầu/kết thúc, nhân viên, trạng thái, thời gian thực tế | Có thể hiển thị timeline và thao tác `bat-dau-grooming`/`hoan-thanh-grooming` theo điều kiện BE |
| Đang lưu trú | `CT_Dat_Phong`, `CT_TC_Dat_Phong`, `PC_Luu_Tru` | Phân công theo phòng cho toàn kỳ lưu trú; không phải lịch nhiệm vụ theo giờ |
| Nhiệm vụ chăm sóc lưu trú | Không có entity/bảng hoặc collection API tương ứng | Chưa có tổng nhiệm vụ, giờ thực hiện, trạng thái hoàn thành từng việc hay yêu cầu riêng từng việc |
| Nhật ký chăm sóc thực tế | `Nhat_Ky_Luu_Tru`, action `ghi-nhat-ky` | Có thú/phòng/nhân viên/loại hoạt động/nội dung/thời điểm; không có mã nhiệm vụ hoặc khóa chống ghi lặp theo nhiệm vụ |
| Lịch định kỳ | Không có bảng/mẫu sinh nhiệm vụ định kỳ trong schema và flow đã audit | Không thể suy giờ chăm sóc từ nhật ký hoặc giờ nhận/trả phòng |

Source BE đã kiểm: `VongDoiDichVuController.php`, `VongDoiDichVu.php`, `ThaoTacDichVu.php`; schema `database/01_Tables.sql`, trigger nhật ký trong `03_Triggers.sql`, sample chính thức và `scripts/du-lieu-demo-cham-soc.php`. `chi-tiet` lọc `Chi_Tiet`/`Phong`/`Nhat_Ky` theo nhân viên VT03 được giao; FE giữ nguyên scope này.

Đối chiếu DB demo **đang có**, không seed: `pawnest_fullstack_demo_20261223_v2`; 15 grooming đã phân công, 10 phòng phân công/10 thú đang lưu trú, 81 nhật ký. Grooming ngày 23/12 có 8 việc, ngày 24/12 có 4, ngày 25/12 có 3. Tại lúc kiểm tra có 3 việc hoàn thành, 12 việc đã giữ chỗ; không có việc đang thực hiện để nghiệm thu ghi hoàn thành thật. [Schema và số liệu live](database-audit.json).

Nguyên nhân FE: `derive()` trước đây thêm mỗi phòng đang lưu trú vào `jobs`, lấy cả kỳ lưu trú làm thời lượng và map `Đang Lưu Trú` thành đang thực hiện. Bảng chăm sóc đếm `Nhat_Ky` nên không phản ánh nhiệm vụ được giao. Đây không phải lỗi thiếu vài dòng sample: schema/API đang thiếu khái niệm nhiệm vụ chăm sóc lưu trú.

## Phần đã sửa

- Timeline chỉ lấy chi tiết dịch vụ được giao, loại dòng đã hủy/lịch đã hủy, sắp xếp theo giờ rồi mã ổn định. Không còn công việc chung chung theo thú/phòng hoặc chữ “Đang lưu trú” ở cột thời gian.
- Giữ trục dọc, nền xám nhẹ cho việc xong, nét đứt cho việc đang làm, nền trắng cho việc chưa làm, chấm màu và nhãn trung tính. Không suy trạng thái công việc từ lưu trú.
- Marker dùng giờ server/VN, ở bên trái trục; đường đỏ kết thúc tại trục. Hiển thị cả khoảng trống giữa công việc; trước/sau dải giờ đặt tại đầu/cuối danh sách, ẩn khi ngày khác hoặc không có công việc.
- Bảng đúng năm cột. “Chăm sóc hôm nay” hiển thị “Chưa có lịch chăm sóc”; “Tiếp theo” hiển thị “Chưa có lịch”. Không đếm nhật ký, không chia cho 0, không vẽ thanh tiến độ hoặc tỷ lệ giả.
- Drawer có tên, giống/cân nặng, phòng, bàn giao, hướng dẫn; nhiệm vụ và nhật ký là hai vùng riêng. Nhật ký lọc đúng thú, phòng và ngày đang xem. Chỉ cho ghi nhật ký ngày hiện tại; ngày quá khứ/tương lai không hiện form ghi vào hôm nay.
- Giữ ngày khi chuyển hai tab, refresh và Back. Bỏ response của ngày cũ nếu điều hướng trong lúc tải. Chống mở nhiều drawer/submit đồng thời; sau khi BE thành công đọc lại collection chung. Nếu ghi nhật ký bị lỗi mạng/5xx không rõ kết quả, giữ nội dung và khóa gửi lại trong drawer đó, hướng dẫn kiểm tra kết quả trước khi ghi tiếp.
- Không thêm dashboard/KPI, phân trang, bộ lọc hay nút mới; giữ các điều khiển ngày/làm mới có sẵn. Chỉ danh sách cuộn khi vượt chiều cao.

## Kiểm thử và ảnh

Môi trường: PHP/MySQL demo sẵn có, Chrome headless/Playwright, website `http://localhost:8020`. Khởi động bằng script chạy demo có sẵn với `-Port 8020`; không đổi Config hoặc dữ liệu. Không có POST nghiệp vụ hay seed trong đợt kiểm thử dữ liệu thật. Mật khẩu/cookie/session không nằm trong gói bằng chứng.

| Ca nghiệm thu | Kết quả/phạm vi |
|---|---|
| Timeline cụ thể, không có dòng lưu trú, sắp xếp theo giờ | PASS API/MySQL thật: 18 dòng trước sửa → 8 việc trong ngày |
| Đúng scope thú được giao, đúng năm cột, không lấy nhật ký làm tiến độ | PASS thật: 10 thú, không tỷ lệ/thanh tiến độ giả |
| Drawer hồ sơ/hướng dẫn, tách nhiệm vụ và nhật ký | PASS thật; nhiệm vụ ở trạng thái chưa có lịch |
| Giữ ngày qua hai tab/reload/Back; nhật ký đúng ngày | PASS thật; ngày mai có 4 grooming, không hiển thị nhật ký hôm nay/form ghi |
| Không cuộn ngang, không cuộn App Shell | PASS thật: cả hai tab ở 1280×720, 1366×768, 1440×900, 1920×1080 |
| Sidebar/Headbar giữ nguyên | PASS so hash ảnh cùng route trước/sau |
| VT02/VT04/VT05/VT06 không đổi giao diện | PASS so pixel toàn màn **Preview**, đồng hồ cố định; không thay thế nghiệm thu nghiệp vụ thật các role đó |
| Marker, nền/viền theo trạng thái, loại dòng hủy | PASS fixture trình duyệt; tỷ lệ 65/90 phút ≈ 0,7222, đường đỏ kết thúc đúng trục |
| Nhấn lặp hoàn thành/ghi nhật ký | PASS fixture: mỗi thao tác chỉ gửi một request, trạng thái lấy từ response BE giả lập |
| 409, lỗi mạng ghi, lỗi tải/empty | PASS fixture: giữ draft, khóa gửi lại khi kết quả chưa rõ, không giữ việc cũ khi tải lỗi |
| Hoàn thành chăm sóc → đồng bộ timeline/tiến độ/tiếp theo/nhật ký | BLOCKED: chưa có entity/API nhiệm vụ chăm sóc; không có trạng thái giả để kiểm |
| Chống nhật ký trùng qua nhiều tab/replay/mất response | BLOCKED ở BE: `ghi-nhat-ky` INSERT mỗi request hợp lệ, chưa có idempotency/task linkage; khóa FE không bảo đảm toàn hệ thống |
| Gom nhóm cùng loại/giờ/nhân viên/yêu cầu | BLOCKED: chưa có nhiệm vụ chăm sóc; không gộp grooming hay nhật ký để thay thế |
| Hoàn thành grooming thật trong đợt này | NOT_TESTED: dataset hiện không có công việc đang chạy; không sửa trạng thái DB để dựng tình huống |
| JS syntax, git diff --check | PASS |

[Kết quả API/MySQL và viewport](real-checks.json) · [Kết quả fixture lỗi/trạng thái](edge-checks.json).

Trong một lượt chụp lại ảnh, MySQL tạm thời lỗi kết nối `PDOException 2002` ở request đọc chi tiết. Kiểm tra đọc DB sau đó phục hồi; lượt chạy lại toàn bộ kiểm thử thật kết thúc lúc 09:59 đạt, không HTTP/JS error, 266 request GET và 0 request ghi. Không thay cấu hình hoặc khởi động lại MySQL để xử lý sự cố này.

- [Ảnh Lịch làm việc](lich-lam-viec.png)
- [Ảnh Chăm sóc lưu trú](cham-soc-luu-tru.png)
- [Ảnh Drawer thú cưng](chi-tiet-thu-cung.png)

Ảnh lấy từ tài khoản chăm sóc demo thật và response API thật, không chèn dữ liệu nhiệm vụ tham chiếu. Script kiểm thử local: `test/vt03-fix/real.cjs`, `edge.cjs`, `audit.php` (test được ignore). Hai script browser lưu rõ phân biệt dữ liệu thật và fixture; snapshot FE trước task nằm local để so sánh.

## Đề xuất tích hợp BE — PROPOSED, chưa triển khai/chưa phê duyệt

Owner nhận đề xuất: Minh (schema/nghiệp vụ dịch vụ), Lương review quyền/nhân viên, Định consumer FE. Không cập nhật hợp đồng API chính thức hoặc schema trong task này.

| Thiếu | Bảng/field cần thiết đề xuất | Endpoint/action đề xuất, chưa tồn tại |
|---|---|---|
| Nhiệm vụ theo từng thú/phòng/nhân viên và khung giờ | Entity mới, ví dụ `Nhiem_Vu_Cham_Soc`: mã nhiệm vụ, `Ma_CT_DP`, `Ma_TC`, nhân viên, loại/tên công việc, bắt đầu/kết thúc dự kiến, yêu cầu chăm sóc riêng, trạng thái, thời điểm/người hoàn thành, version | GET `api/dich-vu-dat-lich.php?action=nhiem-vu-cham-soc&ngay=YYYY-MM-DD`; server tự lấy scope VT03 từ phiên |
| Sinh lịch định kỳ | Entity mẫu, ví dụ `Lich_Cham_Soc_Dinh_Ky`: khung giờ/tần suất/ngày hiệu lực/loại/yêu cầu; khóa duy nhất mẫu + ngày + thú để sinh không trùng | Action quản lý/sinh lịch cho role có quyền, cần chốt riêng; VT03 chỉ đọc nhiệm vụ được giao |
| Hoàn thành và nhật ký liên kết | Liên kết nhiệm vụ–`Ma_NK`, khóa duy nhất theo nhiệm vụ; request key idempotent, transaction và khóa/version; kiểm scope/thời gian/yêu cầu và quy tắc hoàn thành | POST `api/dich-vu-dat-lich.php?action=hoan-thanh-nhiem-vu-cham-soc`, mã nhiệm vụ/version/request key; replay trả kết quả cũ, không thêm log |

Một nguồn nhiệm vụ từ BE phục vụ cả hai tab. FE dùng cùng danh sách để tính `done/total`, progress navy, việc chưa hoàn thành gần nhất theo giờ, “Hoàn tất” khi tất cả việc hợp lệ đã xong; total=0 giữ các nhãn hiện tại. Phải chốt cách xử lý việc hủy/đổi người/quá hạn trước khi chốt mẫu số và điều kiện hoàn thành.

Khi được duyệt, gom nhóm chỉ khi loại, bắt đầu/kết thúc, nhân viên và yêu cầu chăm sóc tương thích; Drawer xác nhận từng nhiệm vụ của từng thú. Chỉ toàn bộ nhiệm vụ hợp lệ hoàn thành mới đánh dấu nhóm xong. Response hoàn thành phải mang trạng thái đã xác nhận và nhật ký liên kết; FE cập nhật/đọc lại cùng collection, không có state riêng giữa hai tab. Không dùng `hoan-thanh-luu-tru` (kết thúc kỳ lưu trú, quyền VT02/VT05) để thay xác nhận nhiệm vụ chăm sóc VT03.

Không cần thêm sample hiện tại. Sau khi schema/contract được duyệt mới seed nhiệm vụ có pending/running/done và cùng/khác yêu cầu vào DB development/test bằng cơ chế seed hợp lệ; kiểm replay/concurrency/transaction thật trước khi nghiệm thu đầy đủ.
