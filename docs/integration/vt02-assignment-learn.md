# VT02 Phân công — Learn, 20/12/2026

Yêu cầu: tối giản màn điều phối VT02 theo ảnh Minh duyệt, laptop 1366×768, giữ schema/database/routine và công việc chưa commit. Bắt đầu từ audit; không hỏi lại các quyết định UI đã chốt.

Vấn đề source: tab services thực chất vẫn renderer danh sách lịch `renderLeTanAppointments`, gồm lọc, duyệt, tiếp nhận/bàn giao, phụ thu và đường dẫn thanh toán. Không được thay mất nó chỉ vì đổi tên menu. `StaffDemo`, `saveLeTanData`, dữ liệu vệ sinh trong `AdminConsole.js` là demo/storage, không phải backend.

Quyết định triển khai: query `tab=assignments` trên route VT02 hiện hữu, view riêng, giữ `tab=services` và truy cập trong nhóm Giao dịch dịch vụ. Runtime không có snapshot/API thì hiện `— / —`, không coi 0 là dữ liệu thật. Presentation model và fixture QA tách khỏi public; không thêm API giả. Backend phụ trách Minh, FE Định, nhân sự/Auth Lương; Design System Mỹ + Định. Workbook không có trong checkout nên chưa xác minh hàng/deadline trực tiếp.

Các quyết định của Minh được giữ:

1. KPI Typography Minimalism; đúng ba nhóm và nét navy 28px.
2. Không lặp workload bằng thanh tiến độ KPI; chỉ cột nhân viên giữ workload.
3. Running không nền xanh; xanh nhạt dành hover/preview.
4. Running viền đứt navy, quá giờ viền đứt đỏ.
5. Không legend Timeline.
6. Panel nhân viên không lặp workload, không hồ sơ cá nhân.
7. Panel thường ngắn, không cần cuộn dọc laptop.
8. Action thay nội dung chi tiết; lựa chọn dài cuộn riêng.
9. Nút hoán đổi ca luôn hiện.
10. Không hỗ trợ/không đủ điều kiện thì native disabled, không ẩn.
11. Điều kiện đổi ca phải xét cả cặp; chưa có nguồn và lưu ca theo ngày thì không mở thao tác.
12. Không thêm giải thích nghiệp vụ dài trên UI; thiếu nguồn/thao tác chỉ thông báo ngắn.
13. Chỉ phân công vệ sinh sau khi phòng thực sự cần; runtime không tạo task dự kiến hay tự chuyển phòng sẵn sàng.
14. Không sửa database phục vụ UI.

Phương án loại bỏ: tái sử dụng phân công lưu trú làm người vệ sinh (sai lịch sử); dùng localStorage ghi phân công (không có dữ liệu thật); hai request đổi người để giả swap (không atomic); thêm bảng ca/cleaning (vi phạm freeze); sửa giờ để vừa lưới; thu nhỏ cả workspace; bật nút ghi khi chỉ có preview. Không tìm thấy tài liệu Service Lifecycle hoặc backend booking đang chạy trong checkout để chứng nhận vòng đời.

File/function: `KhungVanHanh.php` điều kiện `$receptionAssignment`; `MenuVanHanh.php` link assignment và giữ services; `PhanCong.php`; `ReceptionAssignment.js::mount/render/rows/panel/fits/candidates/updateClock`; CSS cùng tên. `fits/candidates` chỉ kiểm sơ bộ UI, không là cơ chế availability/lock chính thức.

Bảo toàn: thời gian, giá/cọc, trạng thái DB, quyền role, nghiệp vụ tab cũ và các module khác. Không gọi SQL, endpoint ghi, không commit/push/đổi branch. Không seed/reset hay thay data thật.

Lỗi tìm bằng kiểm thử: fade+translate panel gây tràn ngang nhất thời, đổi sang fade; chiều cao tối thiểu hàng ban đầu làm hàng thứ tư cần cuộn ở 1280×720, giảm phần đệm và kiểm trực tiếp scrollHeight; ảnh chụp trong animation bị mờ nên chờ animation kết thúc. Bài học: phải kiểm bounds/scroll cả panel mở, cả trạng thái chuyển tiếp, không chỉ số lượng DOM.

Blocker: không có business API; Nhan_Vien không có lịch ca theo ngày; PC_DV gắn CT_Dat_DV không chứa task vệ sinh độc lập; Phong trạng thái Đang Vệ Sinh không đồng nghĩa demo Chờ vệ sinh; không có batch swap/locking/stale checking đã nối. Không tự xác nhận chính sách API, dữ liệu hoặc quyền từ menu.

Kết quả chạy và ảnh xem [REPORT](../../handover/vt02-assignment/REPORT.md). Chỉ kiểm fixture trình bày; DB live, API quyền/CSRF, write rollback/concurrency và E2E nghiệp vụ bị BLOCKED hoặc NOT RUN. Giữ trạng thái PARTIAL, không tự nâng READY_FOR_VISUAL_REVIEW toàn tính năng.

Bài học tái sử dụng: phân biệt component có thể tái dùng với nguồn dữ liệu chưa có; có thể hoàn thành UI độc lập mà không biến demo thành dữ liệu production. Mỗi skill áp dụng có mục đích, quy tắc, ví dụ đúng/sai và tiêu chí tại [reference FE](../frontend/assignment-principles.md).
