# Acceptance matrix — 120 ca

PASS UI chỉ là presentation; toàn bộ nghiệp vụ, ACL và hồi quy live chưa nghiệm thu.

| ID | Requirement | Status | Evidence |
|---|---|---|---|
| UI01 | Header đúng component | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI02 | Sidebar đúng component | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI03 | Active menu đúng | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI04 | Thu gọn Sidebar | PASS | ui-results.json / Sidebar collapses |
| UI05 | Không trùng thông tin | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI06 | Layout ba tầng | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI07 | Bốn KPI đúng thứ tự | PASS | ui-results.json / Four KPI order |
| UI08 | Typography | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI09 | Fresh Analytics Palette | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI10 | Đường phân cách section | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI11 | Dropdown kỳ báo cáo | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI12 | Mặc định Tháng này | PASS | ui-results.json / Default month |
| UI13 | Khoảng thời gian đối chiếu | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI14 | Positive trend | PASS | snapshot-ui-results.json / Positive growth |
| UI15 | Negative trend | PASS | snapshot-ui-results.json / Negative growth |
| UI16 | Neutral trend | PASS | snapshot-ui-results.json / Neutral growth |
| UI17 | Tooltip tăng trưởng | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI18 | Line chart | PASS | ui-results.json / Line chart paths |
| UI19 | Crosshair | PASS | ui-results.json / Crosshair visible |
| UI20 | Tooltip biểu đồ | PASS | ui-results.json / Chart focus tooltip |
| UI21 | Donut mặc định | PASS | ui-results.json / Donut default total |
| UI22 | Hover donut | PASS | ui-results.json / Donut hover |
| UI23 | Click giữ lựa chọn | PASS | ui-results.json / Donut selection |
| UI24 | Click lại bỏ chọn | PASS | ui-results.json / Donut click clears |
| UI25 | Reset khi đổi kỳ | PASS | ui-results.json / Period resets donut |
| UI26 | Legend tương tác | PASS | ui-results.json / Legend keyboard |
| UI27 | Cần xử lý | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI28 | Panel mở | PASS | ui-results.json / Panel receipts |
| UI29 | Panel đóng cùng mục | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI30 | Escape đóng panel | PASS | snapshot-ui-results.json / Escape closes panel |
| UI31 | Chuyển nội dung panel | PASS | ui-results.json / Panel counts / Panel late / Panel stock |
| UI32 | Panel không làm dịch chuyển dashboard | PASS | ui-results.json / Panel overlay |
| UI33 | Grooming | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI34 | Phòng lưu trú | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI35 | Khối lượng nhân viên | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI36 | Panel nhân viên | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| UI37 | Viewport 1366 × 768 | PASS | ui-results.json / Content fits laptop |
| UI38 | Viewport 1440 × 900 | PASS | ui-results.json / No horizontal overflow 1440 |
| UI39 | Viewport 1920 × 1080 | PASS | ui-results.json / No horizontal overflow 1920 |
| UI40 | Viewport nhỏ và zoom 125–150% | NOT_RUN | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS01 | Doanh thu kỳ hiện tại | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS02 | Doanh thu kỳ đối chiếu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS03 | Không đếm trùng đặt cọc | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS04 | Không đếm trùng thanh toán | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS05 | Không ghi nhận lịch chưa đủ điều kiện | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS06 | Voucher theo contract | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS07 | Hoàn trả theo contract | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS08 | Giá vốn đủ dữ liệu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS09 | Giá vốn thiếu dữ liệu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS10 | Không sử dụng giá vốn lịch sử giả định | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS11 | Lợi nhuận gộp âm | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS12 | Đếm đơn hàng hợp lệ | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS13 | Đơn bị hủy | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS14 | Đơn nhiều chi tiết | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS15 | Đơn nhiều lần thanh toán | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS16 | Một thú nhiều dịch vụ | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS17 | Một lịch nhiều thú | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS18 | Lịch kết hợp | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS19 | Một thú nhiều lượt độc lập | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS20 | Hôm nay cùng cutoff | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS21 | Bảy ngày gần nhất | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS22 | Month-to-Date | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS23 | Tháng trước đầy đủ | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS24 | Tháng khác số ngày | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS25 | Chuyển năm | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS26 | Previous bằng 0 | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS27 | Previous âm | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS28 | Thiếu dữ liệu đối chiếu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS29 | KPI khớp line chart | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS30 | Không có doanh thu tương lai giả | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS31 | Donut khớp doanh thu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS32 | Không đếm trùng doanh thu lịch kết hợp | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS33 | Donut khi không có doanh thu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS34 | Phiếu nhập chờ duyệt | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS35 | Phiếu kiểm kê chờ duyệt | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS36 | Lịch quá giờ chưa tiếp nhận | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS37 | Tồn khả dụng dưới hoặc bằng định mức | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS38 | Grooming hoàn thành | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS39 | Grooming đang chăm sóc | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS40 | Grooming chưa thực hiện | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS41 | Phòng đang sử dụng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS42 | Phòng chờ vệ sinh và sẵn sàng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS43 | Thời lượng ca và công việc phân công | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| BUS44 | Phân rã khối lượng, công việc trùng thời gian và quá tải | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC01 | Chưa đăng nhập | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC02 | Session hết hạn | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC03 | Role khách hàng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC04 | Role VT02 | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC05 | Role VT03 | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC06 | Role VT04 | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC07 | Role VT05 hợp lệ | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC08 | VT06 theo contract thực tế | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC09 | Branch ID bị chỉnh sửa | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC10 | Truy cập panel khác chi nhánh | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC11 | IDOR | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC12 | XSS tên nhân viên | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC13 | XSS nội dung phiếu | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC14 | SQL Injection | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC15 | Kỳ báo cáo không hợp lệ | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| SEC16 | Không rò rỉ dữ liệu qua JSON, tooltip và chart | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG01 | VT02 Tổng quan | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG02 | VT02 Lịch hẹn | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG03 | VT02 Phân công | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG04 | VT02 Phòng lưu trú | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG05 | VT02 Thanh toán | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG06 | VT03 Grooming | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG07 | VT03 Chăm sóc lưu trú | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG08 | VT03 Vệ sinh phòng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG09 | VT04 Tổng quan | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG10 | VT04 Tồn kho | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG11 | VT04 Phiếu nhập kho | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG12 | VT04 Kiểm kê | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG13 | VT04 Biến động kho | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG14 | F20–F23 không bị ảnh hưởng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG15 | F24–F27 không bị ảnh hưởng | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG16 | Loading state | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG17 | Empty state | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG18 | Error và partial data | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG19 | Đổi kỳ liên tục không bị stale response | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |
| REG20 | Keyboard, reduced motion và hiệu năng tổng thể | BLOCKED | VT05_TongQuan_V1.4_Checkpoint.md |