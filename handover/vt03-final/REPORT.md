# VT03 — nội dung hai tab, 23/12/2026

Kết quả: giao diện hai tab/drawer và grooming đã triển khai, kiểm thử thật. Xác nhận nhiệm vụ chăm sóc định kỳ, tiến độ và công việc tiếp theo còn BLOCKED vì chưa có entity/API nhiệm vụ; không báo hoàn thành toàn bộ VT03.

- Branch `fe/my-update`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`. Bảo toàn các thay đổi local có trước. Không commit/push/reset/merge.
- File ứng dụng đã sửa: `public/js/CareWorkspace.js`, phần VT03 trong `public/tainguyen/DesktopStaffContent.css`. Không sửa Backend/API/schema/Auth, layout, Sidebar, Headbar hoặc các file của vai trò khác. Script kiểm thử nằm trong `test/vt03-final/` local ignored; bằng chứng trong thư mục này.
- Owner theo reference phân công: Định FE chăm sóc, Minh BE booking/chăm sóc, Lương Auth/nhân viên. Editor hai file FE trong task: Codex theo phạm vi người dùng giao. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout; dùng reference team-ownership, không xác nhận tiến độ/deadline Excel.
- Đã đối chiếu ba ảnh `references/VT03`, route/layout đang nạp, P.api, controller/model vòng đời, schema `PC_DV`, `PC_Luu_Tru`, `Nhat_Ky_Luu_Tru`, docs API và các reference FE/Integration liên quan.

## Đã thực hiện

- Timeline chỉ lấy chi tiết dịch vụ có giờ hợp lệ và phân công đúng nhân viên đăng nhập; không dựng công việc từ phòng đang lưu trú hoặc nhật ký. Sắp giờ tăng dần; thêm giống/cân nặng từ hồ sơ thật, phân biệt trạng thái bằng chấm màu/nhãn trung tính, khung đang làm nét đứt và nền đã xong nhẹ.
- Mốc hiện tại là chấm đỏ và gạch ngắn bên trái, theo giờ server và nội suy giữa các nhãn bắt đầu đã sắp xếp, kể cả ca chồng giờ; chỉ hiện hôm nay. Trước/sau khung lịch có dòng giờ riêng ở đầu/cuối.
- Drawer dùng `dl` và các dòng thông tin, bỏ input chỉ đọc; bỏ trường trống; hiển thị giờ dự kiến và giờ thực tế riêng. Footer cố định, nội dung cuộn riêng. Grooming gọi đúng `bat-dau-grooming` / `hoan-thanh-grooming`, payload `{ma_dl,ma_ct}`, cập nhật từ response đã lưu. Chặn nhấn lặp, hiển thị lỗi; lỗi mạng/5xx yêu cầu kiểm tra lại trước thao tác tiếp.
- Bảng lưu trú đúng năm cột, số thú phụ trách duy nhất, giống/cân nặng, mã phòng, bàn giao, chevron mở drawer. Không dựng progress giả. Drawer tách “Chăm sóc hôm nay” và nhật ký thực tế thu gọn; chức năng ghi nhật ký hiện có giữ nguyên mục đích, không coi là xác nhận nhiệm vụ. Chỉ hiện nút lưu khi mở phần nhật ký.
- Chuyển tab qua điều hướng shell hiện hữu, giữ ngày trong URL và tải lại dữ liệu server; không ghi lại nội dung Headbar/menu bằng JS riêng của tab. CSS thay đổi giới hạn `.role-vt03` và lớp care.

## Kiểm thử thực tế

Chrome headless/Playwright, PHP/MySQL local, đăng nhập VT03 `chamsoc.demo@pawnest.test`. Không mock response nghiệp vụ. [Chi tiết E2E](results.json), [UI/hồi quy](checks.json).

- PASS: bắt đầu → reload → hoàn thành → reload trên DB riêng `pawnest_fullstack_demo_vt03_final2_20261223`, server `localhost:8023`. Bắt đầu thật `12:30:00`, hoàn thành thật `12:30:02`, khác giờ dự kiến. Nhấn nút ba lần chỉ gửi một request; replay giữ nguyên thời điểm; bắt đầu lại việc đã xong trả 409. Tổng nhật ký giữ 80 trước/sau grooming.
- Fixture chỉ trên DB riêng vừa tạo qua seed chính thức: điều chỉnh giờ dự kiến FS-DV04 khi chưa bắt đầu; bổ sung công suất bằng chuyển hai nhân sự demo trong DB thử như fixture đợt trước. Không sửa giờ thực tế để ép nút, không ghi đè DB nghiệp vụ hoặc demo gốc. DB `vt03_final_20261223` là lượt thử đầu trước khi sửa cách scope pseudo-element và layout dl; dữ liệu đã hoàn thành ở đó được giữ, không reset để chạy lại.
- PASS: chưa tiếp nhận/chưa đến giờ không có nút và API từ chối 409; sai chi tiết/phân công trả 403.
- PASS: timeline có tám dịch vụ thật, không có dòng đang lưu trú; bảng mười thú thật, năm cột và không progress giả; ngày giữ qua đổi tab/reload, ngày mai không hiện mốc hiện tại.
- PASS: drawer không có input chỉ đọc; nút footer trong viewport, không bị cuộn che ở 1440×900, 1280×720, 1024×600. Hai tab/drawer không tràn ngang, không cuộn toàn trang; không lỗi JavaScript trong hai bộ kiểm thử.
- PASS: Sidebar/Headbar VT03 so hash ảnh trước/sau trên cả hai tab không đổi. VT02/VT04/VT05/VT06 so ảnh preview trước/sau CSS giống hệt. Đây là kiểm tra giao diện, không phải nghiệm thu toàn bộ nghiệp vụ bốn role.
- PASS: `node --check public/js/CareWorkspace.js`, `git diff --check`.

## Chưa thực hiện và đề xuất bàn giao Backend

1. **Nhiệm vụ lưu trú theo giờ/thú/nhân viên/trạng thái chưa có.** `database/01_Tables.sql`: `PC_Luu_Tru` chỉ giao phòng; `Nhat_Ky_Luu_Tru` chỉ có hoạt động thực tế. `app/Models/VongDoiDichVu.php` chỉ trả phòng/phân công/nhật ký. `app/Controllers/VongDoiDichVuController.php` và `app/Models/ThaoTacDichVu.php` có ghi nhật ký, không có API xác nhận từng nhiệm vụ. Do đó chưa có nút Xác nhận cho ăn/thay nước/vệ sinh, tử/mẫu tiến độ, tiếp theo hoặc đồng bộ nhiệm vụ giữa tab. Hiện trung thực “Chưa có lịch chăm sóc”.
   Đề xuất Minh bổ sung entity nhiệm vụ với ID, thú/phòng, nhân viên, giờ dự kiến, trạng thái, thời điểm xác nhận thực tế; API đọc theo ngày/nhân viên và xác nhận trực tiếp, transaction/khóa/replay liên kết duy nhất với nhật ký. Chỉ sau khi có contract và quyền sửa BE mới tích hợp tiến độ/tiếp theo vào collection chung. Không dùng `hoan-thanh-luu-tru` (kết thúc lưu trú) để xác nhận việc nhỏ.
2. **Ghi chú kết quả grooming chưa được writer công bố.** Controller chỉ nhận `ma_dl,ma_ct`, từ chối field khác. Cần owner chốt nơi lưu, allowlist/giới hạn, response đọc lại và semantics replay trước khi thêm ô ghi chú.

## Kiểm tra thủ công và ảnh

- Đăng nhập demo gốc (chỉ đọc trong lượt kiểm UI): http://localhost:8020/index.php?trang=dang-nhap&next=care-assignments
- Đăng nhập DB kiểm thử riêng: http://localhost:8023/index.php?trang=dang-nhap&next=care-assignments
- Tài khoản demo: `chamsoc.demo@pawnest.test` / `PawNestCare!2026`. FS-DV04 trong DB kiểm thử đã xong sau E2E; không reset trạng thái để hiện nút lại.
- [Lịch làm việc](lich-lam-viec.png), [Chăm sóc lưu trú](cham-soc-luu-tru.png), [Drawer công việc](drawer-cong-viec.png), [Drawer lưu trú](drawer-luu-tru.png).
- [Trước bắt đầu](before-start.png), [Đang thực hiện](running.png), [Đã hoàn thành](completed.png) trên API thật.
