# VT02 Phân công — quy tắc áp dụng

Minh xác nhận phạm vi UI qua yêu cầu ngày 20/12/2026; chưa phê duyệt kết quả. Đây là reference của các skill hiện hữu, không phải skill mới. Các quy tắc nghiệp vụ là điều kiện tích hợp, không chứng nhận backend đã triển khai. Source: `ReceptionAssignment.js`, `ReceptionAssignment.css`, `PhanCong.php`; bằng chứng và giới hạn ở [báo cáo](../../handover/vt02-assignment/REPORT.md).

| Tên | Mục đích | Quy tắc áp dụng | Đúng trong PawNest | Sai cần tránh | Tiêu chí kiểm tra |
| --- | --- | --- | --- | --- | --- |
| Typography Minimalism | Đọc KPI nhanh | Số 400, tiêu đề 500, đúng 3 KPI | 3 / 11 công việc, nét navy 28px | Thêm donut/%/thanh KPI | 3 article, không chart KPI |
| Visual Economy | Giảm nhiễu | Thành phần phải phục vụ điều phối | Lưới giờ mảnh | Card trang trí | Mỗi phần có chức năng |
| Information Economy | Tránh lặp | Thông tin xuất hiện đúng ngữ cảnh | Ca ở cột nhân viên | Lặp workload trong panel | Panel không có workload bar |
| Functional Whitespace | Phân nhóm rõ | Nhịp 4/8/12/16/24/28px | Nhóm facts cách action 16px | Padding làm mất hàng thứ tư | Bốn hàng vừa laptop |
| Typographic Stability | Không dịch chuyển | Hover giữ weight/size | Task giữ width khi hover | Font đậm/scale khi hover | So computed style và bounds |
| Semantic Color | Màu có nghĩa | Navy thương hiệu, đỏ quá giờ | Viền đỏ task trễ | Nhiều bảng màu cùng nghĩa | Computed border đúng token |
| Visual Semantic Consistency | Trạng thái nhất quán | Dùng một quy ước trên mọi loại task | Vệ sinh đang làm cũng dashed navy | Dashed chỉ dành cho vệ sinh | Cùng status có cùng CSS |
| Non-color State Encoding | Không phụ thuộc màu | Phân biệt bằng nét và text truy cập | Running dashed + aria-label | Chỉ đổi màu chữ | Viền/nội dung truy cập có state |
| Interaction–State Separation | Giữ nghĩa trạng thái | Hover đổi nền, chọn thêm outline | Completed vẫn nền xám trước hover | Selected xóa border trạng thái | Hover không đổi border |
| Information Density | Dùng tốt laptop | Dữ liệu gọn, đủ hàng | 4 hàng, ca và thanh nhỏ | Profile chi tiết trong panel | Không cuộn trang vì spacing |
| Content-driven Spacing | Không ép nội dung | Overlap thêm lane, danh sách cuộn riêng | Hai task trùng giờ ở hai lane | Sửa giờ để vừa hàng | Thời gian gốc không đổi |
| Contextual Actions | Thao tác đúng trạng thái | Chỉ task chưa bắt đầu có preview điều phối | Completed chỉ đọc | Cho chuyển task đang làm | Không có action invalid |
| Context-sensitive Panel | Giữ ngữ cảnh | Một panel theo đối tượng | Click nhân viên mở số riêng | Nhiều panel chồng | Tối đa một aside |
| Progressive Disclosure | Giảm thông tin ban đầu | Đóng panel mặc định | Click mới xem chi tiết | Mở sẵn toàn bộ chi tiết | Bootstrap không panel |
| Information on Demand | Thông tin khi cần | Tooltip ngắn, panel theo click | Hover giờ và người | Nhét dữ liệu cá nhân | Tooltip không có PII thừa |
| Hover Preview | Xem nhanh | Chờ 400ms, rời là ẩn | Tooltip ngoài task | Tooltip che task | Kiểm delay/bounds |
| Contextual Highlighting | Nhận diện đối tượng | Outline ngoài viền trạng thái | Bắp chọn vẫn viền liền | Hover làm mất dashed | Border giữ nguyên |
| Spatial Feedback | Hiểu vị trí chuyển | Highlight khoảng phù hợp | Slot Vy 13:00–14:30 | Dời lịch Grooming để chèn | Bounds slot đúng giờ |
| Preview Before Commit | Kiểm trước lưu | Preview không phải kết quả lưu | Bắp → Vy, confirm disabled khi thiếu API | Toast thành công từ JS | Không request ghi hoặc mutate model |
| Above-the-fold Actions | Thao tác luôn thấy | Footer ngoài danh sách cuộn | Confirm còn trong viewport | Confirm dưới 30 lựa chọn | Footer bottom ≤ viewport |
| Contextual Content Replacement | Tránh panel quá dài | Action thay nội dung chi tiết | Chọn Đổi người thay facts | Nối danh sách dưới facts | Một nội dung panel tại một lúc |
| Consistent Action Placement | Dễ tìm thao tác | Action trong footer, X góc phải | Hai action ở task chưa bắt đầu | Đổi vị trí tùy task | Cấu trúc panel thống nhất |
| Disabled State Design | Thể hiện giới hạn | disabled native, giữ kích thước | Nút đổi ca vẫn hiện | Giả disabled bằng màu | isDisabled và không hover |
| Workload Visualization | Đo khối lượng | Tổng phút task / phút ca | 345/480 → 72% | Gọi là năng suất | Không che số vượt 100% |
| Resource Utilization | Xem người trong ca | Dùng ca có hiệu lực, nhánh, thời điểm | Vy 12–20 chưa trong ca lúc 11:05 | Hardcode 3/4 | KPI tính từ snapshot |
| Schedule Preservation | Giữ lịch khách | Chỉ đổi người | Bắp vẫn 13–14:30 | Đổi giờ Bắp/Miu | So thời gian trước/sau preview |
| Atomic Reassignment | Tránh đổi một nửa | Hoán đổi cần transaction/batch đã có | BLOCKED khi chưa có API | Hai request độc lập | Không có write workaround |
| Temporary Shift Swap | Ngoại lệ tạm thời | Chỉ ngày được chọn | Đổi ca ngày 20, ngày 21 giữ cũ | Sửa ca tuyển dụng | BLOCKED khi không lưu theo ngày |
| Date-scoped Override | Giới hạn ngày | Resolver phải nhận đầy đủ ngày | shifts[2026-12-20] | Chỉ so HH:mm | Ngày trước/sau độc lập |
| Default Schedule Preservation | Giữ lịch mặc định | Không ghi ca gốc để phục vụ UI | Chờ backend hỗ trợ override | Ghi đè default rồi hoàn tác JS | Không cập nhật nhân sự |
| Pre-shift Validation | Chặn ca đã bắt đầu | now < min(hai thời điểm bắt đầu) | Vy không có đối tác lúc 11:05 | Chỉ kiểm Vy chưa bắt đầu | Backend kiểm lại cả cặp; hiện BLOCKED |
| Effective Schedule Resolution | Không suy ca | Dùng nguồn ca theo ngày thực | Không có ca → Chưa có ca | Lấy giờ booking làm ca | Không default ca từ fixture ở runtime |
| Cross-module Synchronization | Dữ liệu nhất quán | Lấy kết quả backend rồi refresh consumer | Cùng lịch giữa VT02/VT03 | Đổi JS riêng VT02 coi là đồng bộ | E2E API thật, hiện BLOCKED |
| Idempotency | Không tạo trùng vệ sinh | Cần dữ liệu bền vững/API có idempotency | Chờ nguồn công việc độc lập | Tạo lại mỗi polling/reload | Không tạo task ở mount/render |
| Concurrency Validation | Chống dữ liệu cũ | Server kiểm lại trạng thái/người/lịch | Không mở commit khi thiếu server | FE fits coi là khóa lịch | Test tranh chấp thật, hiện BLOCKED |
| Database Schema Preservation | Bảo toàn freeze | Không sửa SQL, routine, seed | Chỉ đọc PC_DV | Thêm bảng shift/cleaning | Diff database trống |
| API Reusability | Dùng contract thật | Tra code endpoint trước gọi | Chỉ có Auth thì ghi thiếu API | Đặt tên endpoint từ demo | Không phát minh API trong runtime |
| Component Reusability | Nhất quán nền | Dùng shell/Inter/menu hiện hữu | Nạp baseline Overview cho assignment | Sao SVG demo thành cả trang | Component PHP/CSS thật |
| Backward Compatibility | Giữ nghiệp vụ | Giữ URL services và liên kết giao dịch | Dịch vụ trong nhóm giao dịch | Xóa duyệt/phụ thu/thanh toán | URL/link cũ còn render |
| Non-breaking Refactoring | Giới hạn ảnh hưởng | Chỉ nhánh assignments đổi view | appointments vẫn staff-app | Thay renderer tất cả role | Harness kiểm view theo query |
| Minimal Change Principle | Diff dễ review | File riêng và ít hook layout | Không sửa router/API/Auth | Refactor toàn hệ thống | Allowlist file task |
| Single Source of Truth | Không giả nghiệp vụ | Runtime không đọc StaffDemo làm assignment | KPI — khi chưa có nguồn | KPI 0 giả là dữ liệu thật | Bootstrap thiếu nguồn đúng trạng thái |
| Regression Prevention | Có bằng chứng | Syntax, UI, mapping, giới hạn rõ | Ảnh gắn nhãn fixture | Ghi PASS cho API chưa gọi | Report tách PASS/BLOCKED/NOT RUN |

Mọi preview dùng presentation model nội bộ, chưa phải DTO/hợp đồng API. Không được tự bật nút ghi bằng cách thêm capability phía client. Chỉ nối dữ liệu sau khi owner xác nhận hợp đồng và server thực thi quyền, transaction, scope, trạng thái và concurrency.
