# VT03 — Thực hiện công việc, 23/12/2026

Đã hoàn thiện luồng bắt đầu/hoàn thành **grooming** qua API thật và footer cố định. Chăm sóc lưu trú theo nhiệm vụ và ghi chú kết quả grooming vẫn thiếu API; chưa sửa Backend để tự bổ sung.

## Phạm vi và audit

- Branch `fe/my-update`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`. Có local changes từ trước; task chỉ sửa `public/js/CareWorkspace.js` và thêm style `.care-drawer*` trong `public/tainguyen/DesktopStaffContent.css`, cùng báo cáo/bằng chứng này. Không commit/push/merge/reset, không sửa Backend/API/Auth/schema hoặc shell/timeline.
- Owner: Định FE chăm sóc, Minh BE dịch vụ/SQL, Lương Auth/nhân viên; theo ownership hàng 25–28, 32–36, 43–47, 52–55. Workbook phân công không có trong clone; tra reference hiện hành. Codex là editor hai file FE trong task.
- Route runtime `care-assignments` / `care-stays` dùng `CareWorkspace.js` trong `KhungVanHanh.php`. Đã đối chiếu Controller/Model vòng đời dịch vụ, `docs/API.md`, `docs/integration/service-lifecycle.md`, schema/phân công và các skill/reference FE/BE/Integration.
- Trước sửa đã có nút grooming trong nội dung drawer nhưng chỉ hiện khi đủ điều kiện. Ngoài khung giờ, chưa tiếp nhận hoặc đã xong sẽ không có nút. Đổi giờ dự kiến thành giờ thực tế để ép hiện nút là sai nghiệp vụ.

## Hợp đồng đã dùng, không thay Backend

POST `api/dich-vu-dat-lich.php?action=bat-dau-grooming` và `hoan-thanh-grooming` nhận đúng `{ma_dl, ma_ct}`. Dùng `P.api`, Session, CSRF có sẵn.

BE kiểm: VT03 active, CN/nhân viên hiện hành, booking đã check-in, chi tiết thuộc booking và đúng người được giao, trạng thái phân công, khung giờ bắt đầu, công suất CN và nhân viên không đang làm việc khác. Hoàn thành yêu cầu đã bắt đầu thực tế. Ghi trạng thái `CT_Dat_DV`/`PC_DV` và thời gian `NOW()` trong transaction có khóa. Replay cùng action ở trạng thái đích trả dữ liệu cũ, không ghi lại thời điểm; bắt đầu lại việc đã hoàn thành trả 409.

FE hiển thị “Bắt đầu công việc” khi trạng thái, người được giao, booking tiếp nhận, khung giờ và dữ liệu công việc đang chạy cho phép. Kiểm công suất CN đầy đủ vẫn thuộc BE; API hiện không trả capability per task. Khi không thể thao tác, footer giải thích chưa tiếp nhận/chưa đến giờ/quá giờ/phân công không hợp lệ/đang làm việc khác. Bộ hẹn giờ cập nhật điều kiện trong drawer mỗi 15 giây; click kiểm lại và BE luôn quyết định.

Sau POST thành công, dùng **response chi tiết đã được BE xác nhận** thay phần tử tương ứng trong collection chung, dựng lại projection hai tab và mở lại chi tiết mới. Không sửa trạng thái/giờ bằng JavaScript. Sau bắt đầu drawer hiện ngay nút hoàn thành, thời điểm thực tế; sau hoàn thành không còn nút thực hiện.

Nút nằm trong footer không co ở đáy drawer; nội dung có flex/min-height và cuộn riêng. Cả nút Lưu nhật ký hiện có cũng được đưa ra footer, liên kết form bằng thuộc tính `form`. Trạng thái công việc dùng chấm màu/nhãn trung tính. Không thêm form ghi chú grooming khi Backend chưa có nơi nhận/lưu; không làm mất ghi chú người dùng bằng một ô nhập không được lưu.

## Kiểm thử thực tế

Môi trường: PHP/MySQL + Chrome/Playwright, không chặn response hoặc giả trạng thái. Tạo DB riêng **`pawnest_fullstack_demo_vt03_execution_20261223`** qua script seed chính thức hiện có; chạy server `http://localhost:8021`. Giữ nguyên `pawnest_fullstack_demo_20261223_v2` đang dùng trên 8020 và database nguồn.

Fixture chỉ trong DB kiểm thử riêng: đưa giờ dự kiến FS-DV04 về khung hiện tại, vẫn để hai giờ thực tế NULL; hoàn thành FS-DV03 đang chạy bằng UI thật. Seed ban đầu có một care/CN nhưng policy dự trữ hai care cho lưu trú nên công suất grooming=0; lần đầu bắt đầu FS-DV04 bị BE từ chối đúng với 409 “Nhân viên đang làm Grooming hoặc chi nhánh đã hết công suất”. Sau đó chuyển NV007/NV011 sang CN01 **chỉ trong DB kiểm thử riêng** để có ba care active, không đổi chính sách và không thay demo người dùng. Không xóa fixture hoặc reset trạng thái đã hoàn thành để chạy lại.

| Ca | Kết quả |
|---|---|
| Bắt đầu từ drawer với thú chưa tiếp nhận | PASS: không có nút, có lý do; gọi API trả 409 |
| Bắt đầu trước giờ dự kiến | PASS: không có nút, có lý do; API trả 409 |
| Chi tiết không thuộc booking/phân công đang thao tác | PASS: API trả 403 |
| Bắt đầu FS-DV04 qua UI, nhấn lặp ba lần | PASS: một request ghi; trạng thái thật Đang Thực Hiện |
| Thời gian thực tế | PASS: bắt đầu `2026-12-23 10:56:33`, hoàn thành `10:56:36`; khác giờ dự kiến `10:42:10`–`11:14:10` |
| Reload khi đang làm và sau hoàn thành | PASS: MySQL giữ trạng thái/thời điểm; nút hoàn thành hiện sau reload, biến mất khi xong |
| Nhấn hoàn thành ba lần trong UI | PASS: một request ghi |
| Replay bắt đầu và hai replay hoàn thành | PASS: trả cùng mốc thực tế; không ghi lại thời gian |
| Bắt đầu lại việc đã hoàn thành | PASS: 409 |
| Nhật ký không trùng do grooming | PASS: 80 nhật ký trước/sau; grooming hiện không tự tạo nhật ký lưu trú |
| Footer không bị khuất khi nội dung cuộn | PASS đo hình học ở 1440×900, 1280×720, 1024×600: nút trong viewport, phần nội dung dừng trước footer, cuộn không dịch chuyển nút; không tràn ngang drawer |
| JS lỗi runtime | PASS: 0 lỗi trong lượt E2E hoàn chỉnh |
| Syntax JS và diff whitespace | PASS |

[Kết quả E2E và số liệu DB](results.json) · [Đối chiếu hình ảnh hai tab trên demo gốc](regression.json).

Ảnh: [trước bắt đầu](before-start.png), [đang thực hiện](running.png), [hoàn thành](completed.png), [drawer ở 1280](start-drawer-1280.png), [drawer ở 1024](start-drawer-1024.png).

Script local (ignored): `test/vt03-fix/execution.cjs`, `execution-fixture.php`, `execution-regression.cjs`. Fixture/script không nằm trong tài nguyên ứng dụng. Không dùng trạng thái JS giả lập hoặc giờ máy trình duyệt để thay giờ ghi MySQL.

## Phần thiếu cần BE hỗ trợ trước khi làm tiếp

1. **Ghi chú kết quả grooming:** Controller hiện chỉ nhận `ma_dl,ma_ct`, từ chối field thừa. Schema có `CT_Dat_DV.Ghi_Chu` / `PC_DV.Ghi_Chu` nhưng read projection và writer này chưa công bố ghi chú kết quả. Đề xuất Minh chốt field lưu kết quả, allowlist/giới hạn/đọc lại và semantics replay: hoàn thành lần đầu ghi ghi chú/thời gian trong cùng transaction, replay không đổi kết quả hoặc tạo ghi chú trùng. Chưa sửa file BE hay contract chính thức.
2. **Nhiệm vụ chăm sóc lưu trú:** chưa có entity theo thú, thời gian, nhân viên và trạng thái từng nhiệm vụ; `PC_Luu_Tru` chỉ phân công phòng, `Nhat_Ky_Luu_Tru` chỉ ghi hoạt động thực tế. Cần API danh sách/bắt đầu/hoàn thành nhiệm vụ, giờ thực tế, quyền và liên kết nhật ký duy nhất theo nhiệm vụ. Hai tab sẽ lấy cùng nguồn này để cập nhật tiến độ/tiếp theo. Không dùng action `hoan-thanh-luu-tru` (kết thúc lưu trú, quyền VT02/VT05) thay cho hoàn thành việc của VT03.
3. **Dữ liệu demo chính:** CN01 chỉ có một care nên start có thể bị từ chối dù đã đến giờ và tiếp nhận. Cần seed nhân sự đủ công suất theo policy hiện hành hoặc quyết định nghiệp vụ được duyệt. Task không tự điều chuyển nhân viên trong DB demo người dùng; chỉ cấu hình fixture DB riêng như trên để kiểm thử luồng hợp lệ.

Trạng thái: grooming start/complete **IMPLEMENTED / PASSED E2E**; ghi chú kết quả grooming và đồng bộ nhiệm vụ lưu trú **NOT_IMPLEMENTED / BLOCKED do thiếu API**. Không coi nhật ký là kết quả nhiệm vụ hoặc tự tạo trạng thái lưu trú để đánh dấu hoàn tất yêu cầu còn thiếu.
