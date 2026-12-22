# Demo dữ liệu mẫu VT02–VT06

## Bổ sung Tổng quan VT02 theo ảnh báo thiếu mẫu

Mở `http://127.0.0.1:60938/index.php?trang=le-tan-tong-quan&tab=overview&previewRole=VT02`. Bản gốc :60937 vẫn giữ unknown/BLOCKED; ảnh không có thanh DỮ LIỆU MẪU có thể đang thuộc bản gốc.

Trước sửa, chỉ Calendar được mount fixture nên Tổng quan vẫn hiển thị placeholder. `reception-overview.js` bổ sung các khối chờ tiếp nhận/chờ bàn giao, đang phục vụ và phân nhóm, 8.450.000đ từ ba chứng từ mẫu, vòng/legend phòng, hoạt động và biểu đồ lịch bốn khung giờ. Đếm booking/pet và lọc đúng nhánh/tình huống hủy từ cùng fixture Calendar; không gán các số này thành dữ liệu live hoặc chính sách đủ điều kiện bàn giao. Liên kết phòng mở RoomMonitor với fixture phòng có sẵn (18 phòng), dùng cùng snapshot với vòng phòng Tổng quan. Hai view không ghi browser storage hoặc DB. Giữ shell và CSS đã có; chỉ server demo nạp script mới. Test thêm luồng Tổng quan → Calendar → Tổng quan và Tổng quan → Phòng lưu trú, xem results.json và screenshots/VT02-overview.png, VT02-rooms.png.

## Bộ mẫu mở rộng theo yêu cầu “thêm datasample”

- VT02: thêm 36 booking có Grooming/lưu trú/kết hợp, lịch hủy và lịch nhiều thú vào Calendar fixture.
- VT03: thêm 18 việc chăm sóc với ba trạng thái, nhật ký và 8 phòng mẫu vệ sinh.
- VT04: 84 SKU tổng cộng, 23 phiếu nhập, 16 phiếu kiểm kê; hỗ trợ thử lọc và phân trang bằng giao diện có sẵn.
- VT05: panel có 12 phiếu nhập, 8 phiếu kiểm kê, 14 lịch quá giờ, 18 SKU dưới định mức; 8 nhân viên.
- VT06: 45 ngày báo cáo cho mỗi nhánh CN01/CN02/CN03, tổng 135 dòng, không còn nhánh CN03 thiếu mẫu.

`extra-data.js` chỉ được server demo chèn trước consumer; dữ liệu mở rộng AdminConsole và warehouse chỉ thay đổi HTTP response trên :60938, không sửa file public gốc và không ghi database. Ngày mẫu được đặt theo ngày Việt Nam hiện tại. Reload tab để nạp bản mới; server trả Cache-Control no-store. Tiêu chí nghiệm thu task này là thấy số bản ghi mở rộng trên cả năm vai trò, không có JS error, API ghi vẫn bị chặn và Tổng quan gốc không nạp sample loader. Check `results.json` cho số đã đo.

Kết quả chạy sau mở rộng: PASS cả năm vai trò, 0 JS error; fixture Calendar có 78 booking (bao gồm ca hủy/khác nhánh để thử lọc), VT03 hiện 26 dòng, kho 84/23/16 bản ghi, VT05 đủ 12 phiếu và 8 nhân viên được kiểm tra, CN03 có doanh số mẫu. POST API vẫn 405; Tổng quan gốc không nạp extra-data.js/sample.js. Giữ supplier assignment đã có của fixture gốc; chỉ bổ sung mapping cho SKU mới.

Yêu cầu Minh trong phiên: “demo 5 vt có datasample”. Đây là quyền trình diễn dữ liệu mẫu riêng; không phải quyền ghi/seed database hoặc đổi contract production.

Mở `http://127.0.0.1:60938/`. Mỗi màn có thanh “DỮ LIỆU MẪU” và liên kết đổi cả năm vai trò. Preview dùng upstream đang chạy tại :60937, không chuyển tiếp cookie; không đăng nhập vào DB. Server chỉ bind loopback, chặn mọi non-GET và mọi /api/ với 405. Static file giới hạn public/js và public/tainguyen. Dữ liệu/công thức mẫu không được dùng làm business source hay xác nhận nghiệp vụ.

| Vai trò | Màn mặc định | Sample source |
|---|---|---|
| VT02 Lễ tân | Calendar | handover/vt02-calendar/fixture.cjs; dịch ngày để xem trong tuần hiện tại, giữ cấu trúc fixture |
| VT03 Chăm sóc | Lịch phân công | StaffDemo/AdminConsole preview fixture hiện có |
| VT04 Kho | Tổng quan kho | WarehouseOverviewFixture, ReceiptFixture/CountFixture preview hiện có |
| VT05 Quản lý chi nhánh | Tổng quan V1.4 | sample.js riêng trong handover này; KPI/chart/donut/count/panel/staff chỉ minh họa |
| VT06 Tổng quản lý | Dashboard hệ thống | Management/AdminConsole preview report fixture hiện có |

VT05 sample có bốn kỳ, tooltip, line/crosshair, donut hover/selection, bốn panel danh sách và bốn dòng nhân viên với panel phân rã. Các tỷ lệ phân rã/thời lượng là fixture UI, không phải phương pháp phân bổ được duyệt. Trục biểu đồ là mốc minh họa fixture; không chứng nhận khoảng reporting/cutoff thật. Cost/profit mẫu chỉ tồn tại ở cổng demo. Tổng quan gốc :60937 vẫn BLOCKED, không nạp sample.js và không thay source/runtime thật.

Các trang refinement khác chưa có fixture vẫn có thể báo chưa kết nối; demo này không công bố mọi trang đều có backend. Một số thao tác legacy có thể lưu browser storage của riêng origin :60938, không ghi DB.

Khởi động lại khi upstream :60937 sẵn sàng:

```powershell
& 'C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' handover/role-sample-demo/server.cjs
```

Kiểm tra: `check.cjs`, kết quả `results.json`, ảnh `screenshots/VT02.png` đến `VT06.png`. Test presentation sample không thay thế matrix nghiệm thu live của VT05. Branch/HEAD giữ nguyên fe/my@acc30858; chỉ thêm file trong handover/role-sample-demo, không sửa app/public/database ở task demo này. Theo ownership: Định VT02/VT03 và dashboard tổng, Mỹ kho/dashboard CN; Minh và Lương cho nguồn BE. Workbook vẫn không có để tra trực tiếp.
