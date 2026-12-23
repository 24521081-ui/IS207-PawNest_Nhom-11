# VT03 — kiểm tra lịch chăm sóc lưu trú, 23/12/2026

## Kết luận

Chưa có nhiệm vụ chăm sóc lưu trú theo giờ hoặc cơ chế lịch định kỳ trong schema/API đã kiểm tra. Chưa sửa Backend, Frontend, cấu hình hoặc dữ liệu. Không commit/push. Yêu cầu tiến độ, tiếp theo, xác nhận và đồng bộ lịch cần bổ sung Backend trước.

## Phạm vi và phân công

- Branch `fe/my-update`, HEAD `a9ca441d941c2bbcb532c95c5bb47570ce1ab153`; working tree có nhiều thay đổi từ trước, giữ nguyên.
- Theo reference `team-ownership.md`: Định phụ trách FE chăm sóc; Minh BE booking/lưu trú; Lương dependency nhân viên/quyền. Không tìm thấy workbook `.xlsx` trong checkout để xác minh hàng gốc, deadline hoặc tiến độ.
- Chỉ kiểm tra dependency chăm sóc VT03; không mở/kiểm thử các phân hệ khác. Không chỉnh Sidebar, Headbar, App Shell, VT04.

## Bằng chứng source

- `database/01_Tables.sql`: `PC_Luu_Tru` có mã chi tiết phòng, người giao, người thực hiện và thời điểm giao. Đây là phân công phòng, không phải danh sách công việc theo thú và giờ.
- `Nhat_Ky_Luu_Tru` có thú, phòng, nhân viên, nội dung, loại hoạt động và thời điểm thực tế; không có ID nhiệm vụ, giờ dự kiến, trạng thái hoặc liên kết xác nhận nhiệm vụ.
- `app/Models/VongDoiDichVu.php::chiTietVongDoiDichVu` trả `Phan_Cong_Luu_Tru`, `Phong`, `Nhat_Ky`; chưa trả danh sách nhiệm vụ chăm sóc lưu trú.
- `app/Controllers/VongDoiDichVuController.php::xuLyGhiVongDoiDichVu` có `ghi-nhat-ky`, `phan-cong-luu-tru`, `hoan-thanh-luu-tru`; chưa có xác nhận nhiệm vụ chăm sóc. Hoàn thành lưu trú không phải hoàn thành việc cho ăn/thay nước.
- `public/js/CareWorkspace.js` hiện chỉ dựng công việc theo giờ từ dịch vụ được giao (`CT_Dat_DV`/`PC_DV`). Hai cột và phần nhiệm vụ trong drawer lưu trú đang hiển thị chuỗi rỗng nghiệp vụ cố định. Thay chuỗi hoặc đếm nhật ký không tạo được nhiệm vụ thật.

## Kiểm tra database local, chỉ đọc

PDO hiện tại trả `DATABASE()=paw_nest`, MySQL `8.4.13`, cổng `3307`. Database mặc định này có nhật ký nhưng chưa có `PC_Luu_Tru`; khác schema demo mới. Không đổi cấu hình, không import hay migration.

| Database | Phân công phòng | Nhật ký |
| --- | ---: | ---: |
| `pawnest_fullstack_demo_20261223` | 0 | 0 |
| `pawnest_fullstack_demo_20261223_v2` | 10 | 81 |
| `pawnest_fullstack_demo_vt03_execution_20261223` | 10 | 80 |
| `pawnest_fullstack_demo_vt03_final2_20261223` | 10 | 80 |
| `pawnest_fullstack_demo_vt03_final_20261223` | 10 | 80 |

Đã tra tên bảng các DB demo và cột schema mặc định: không thấy entity lịch/nhiệm vụ chăm sóc. Các DB demo VT03 mới chỉ có `PC_Luu_Tru`, `Nhat_Ky_Luu_Tru` và bảng giá lưu trú trong nhóm liên quan.

Script `chay-demo-fullstack.ps1` chọn database qua `PAWNEST_DB_NAME`; không thể coi DB mặc định của CLI là DB của một server đã khởi động bằng biến môi trường. Tại lượt kiểm tra, các cổng VT03 trước đây 8015/8020/8023 không lắng nghe; chỉ thấy 8016 thuộc tiến trình VT04 theo PID file. Không thay đổi hoặc thử đăng nhập server VT04. Chưa xác định một phiên VT03 đang chạy để đối chiếu trực tiếp HTTP với DB đích.

## Phần Backend cần bổ sung trước khi tích hợp

Đây là đề xuất, chưa phải contract đã triển khai hoặc được duyệt:

1. Entity nhiệm vụ gắn chi tiết phòng + thú cưng + nhân viên phụ trách, tên công việc, giờ dự kiến, trạng thái, thời điểm xác nhận thực tế. Nếu cần tự sinh mỗi ngày, thêm quy tắc định kỳ và khóa chống sinh trùng; ba nhiệm vụ một ngày chỉ chứng minh lịch theo ngày.
2. API đọc theo ngày/nhân viên và xác nhận theo ID nhiệm vụ. Xác minh nhân viên đang được giao phòng, chi nhánh, thú còn lưu trú; transaction và xác nhận lặp không ghi đúp. Nếu xác nhận tạo nhật ký, liên kết duy nhất với nhiệm vụ.
3. Khi xác định server/DB VT03 đích, seed theo ngày Việt Nam hiện tại: 08:00 Cho ăn sáng, 12:00 Cho ăn trưa, 14:30 Thay nước; gán theo quan hệ thú/phòng và nhân viên thật. Không gán mọi thú cho một người bằng hằng số. Không dựng thời điểm hoàn thành giả; muốn có `1/3` thì thực hiện xác nhận một nhiệm vụ qua API thật.
4. FE lấy cùng tập nhiệm vụ cho bảng, drawer và Lịch làm việc. Tiến độ = số nhiệm vụ hoàn thành / số nhiệm vụ được giao hợp lệ trong ngày; thanh navy mảnh. Tiếp theo lấy nhiệm vụ chưa hoàn thành sớm nhất, hiển thị giờ dự kiến và tình trạng quá giờ khi cần.
5. Kiểm thử giới hạn VT03: đọc đúng phân công, xác nhận → reload → giữ tiến độ/giờ thực tế; đổi tab hiển thị cùng nhiệm vụ; xác nhận lặp; từ chối sai nhân viên/thú/chi nhánh và nhiệm vụ không hợp lệ.

## Trạng thái kiểm thử

- Đã kiểm tra source và metadata/count bằng SELECT trên MySQL local.
- Chưa chạy xác nhận/reload: không có schema/API nhiệm vụ để gọi. Không giả lập kết quả thành công.
- Các mục tạo lịch, progress, tiếp theo, drawer Xác nhận, đồng bộ tab và E2E còn chưa thực hiện, chờ duyệt mở rộng Backend và xác định DB VT03 đích.
