# VT02 — bài học Source Audit dưới Database Freeze

Ngày 20/12/2026; **AUDIT VERIFIED / IMPLEMENTATION BLOCKED**.

- Bối cảnh: refinement Calendar, tiếp nhận và Grooming đến trễ phải dùng chung availability với website, giữ schema và không dùng browser storage làm dữ liệu thật.
- Vấn đề: `DatLich.js::validSlots` lọc slot bằng modulo; `LeTan.js::saveLeTanData` ghi localStorage; `ReceptionDashboard.render` đọc StaffDemo. Chỉ có API Auth trong checkout.
- Nguyên nhân: màn FE demo và bảng SQL có sẵn chưa phải implementation backend đã nối. `service-contract.md` cũng ghi Services là PROPOSED/NOT_IMPLEMENTED.
- Quyết định: giữ source hiện có, lập mapping, dừng nghiệp vụ bị ảnh hưởng và báo Minh. Không suy chính sách hoặc endpoint từ tên bảng.
- Lý do: không thể chứng minh giữ tài nguyên dùng chung hoặc rollback bằng lịch đang hiển thị trên FE.
- Loại bỏ: thuật toán availability riêng, lưu đổi lịch bằng localStorage/JSON, thêm ENUM phụ phí, tự chạy procedure/seed để demo.
- Cách thực hiện: chỉ đọc source/schema và kiểm syntax; chi tiết tại [báo cáo audit](../../../../docs/integration/vt02-workspace-audit.md).
- Source: DatLich.js availableRooms/validSlots/submitBooking; LeTan.js leTanReceivePet/saveLeTanData; SQL CT_Dat_DV, PC_DV, Phu_Thu_Dat_Lich, sp_lap_hoa_don_dat_lich.
- Rủi ro: PC_DV.Bat_Dau_Thuc_Te là giờ bắt đầu dịch vụ, không chứng minh giờ nhận thú; loại phụ thu Khác là khả năng schema, không phải chính sách giá đã duyệt.
- Kiểm thử: 3 JS syntax và 2 PHP lint PASS; concurrency/rollback/API nghiệp vụ/visual chưa chạy. Không ghi bài học transaction/idempotency như implementation thành công.
- Tái sử dụng: với mọi màn vận hành, lần theo route → dữ liệu → endpoint → transaction trước khi gọi UI demo là luồng thật; khi schema freeze, báo giới hạn thay vì tạo storage thay thế.


## Assignment refinement, 20/12/2026

Phần UI độc lập đã được triển khai sau audit theo prompt Minh, không thay đổi kết luận BLOCKED của business API. Xem [Learn bổ sung](../../../../docs/integration/vt02-assignment-learn.md), [43 nguyên tắc áp dụng](../../../../docs/frontend/assignment-principles.md) và [báo cáo kiểm thử/ảnh fixture](../../../../handover/vt02-assignment/REPORT.md). Giữ riêng tab services, dùng KPI chưa biết khi thiếu nguồn, không giả lập ghi; ca theo ngày, vệ sinh độc lập và atomic swap vẫn BLOCKED.


## Reception Workspace implementation, 20/12/2026

Sau prompt cho phép triển khai UI độc lập, Calendar Tuần/Ngày/Danh sách, panel clipping, search/filter/warning và preview alternatives đã có. Tổng quan không còn dùng số StaffDemo như live: thiếu API thì —/unconnected. Không thay schema/routine/SQL, không seed/reset/ghi nghiệp vụ. Source API vẫn chỉ Auth, nên tiếp nhận/đổi lịch/hold/phí/cancellation/read persistence/sync vẫn BLOCKED.

Bài học có đủ bối cảnh, nguyên nhân, quyết định, lựa chọn bị loại, cách làm/source, rủi ro, test và tái sử dụng ở [Learn của báo cáo hiện tại](../../../../handover/vt02-calendar/REPORT.md#j-skill--learn); các skill UI/kỹ thuật tại [Design System](../../../../docs/frontend/reception-design-system.md). Đã tìm và sửa helper SVG thiếu path, spacing editor và cập nhật expectation regression cho default Calendar. File hash bảo toàn chỉ chứng minh source/database files không đổi, không chứng nhận metadata live hay transaction. Kiểm font CDP/viewport/fixture không thay kiểm API/role/CSRF/rollback/concurrency thật.
