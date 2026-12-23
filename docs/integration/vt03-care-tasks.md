# Nhiệm vụ chăm sóc lưu trú VT03

Triển khai theo phạm vi được người dùng duyệt ngày 23/12/2026; owner tham chiếu Định FE, Minh BE lưu trú, Lương dependency Auth/nhân viên. Không thay thế nghiệp vụ phân công phòng hoặc kết thúc lưu trú. Báo cáo khảo sát trước thay đổi vẫn giữ tại `handover/vt03-care-fix/SCHEMA-API-ASSESSMENT.md`.

## Schema và phân công

Migration cộng thêm `database/migrations/20261223_Nhiem_Vu_Luu_Tru.sql` tạo duy nhất bảng `Nhiem_Vu_Luu_Tru`. Không chạy lại bộ tạo database, không cập nhật hoặc xóa bản ghi cũ. Migration là bước CLI có chủ đích; request HTTP không chạy DDL.

| Nhóm | Trường/quan hệ |
| --- | --- |
| Định danh | `Ma_NVLT` chuỗi tối đa 40 ký tự |
| Thú/phòng | FK `Ma_CT_DP` → `PC_Luu_Tru`; FK `(Ma_CT_DP,Ma_TC)` → `CT_TC_Dat_Phong` |
| Công việc | `Ten_Cong_Viec`, `Loai_Hoat_Dong`, `Bat_Dau_Du_Kien`, `Ket_Thuc_Du_Kien` |
| Trạng thái | `Chưa Thực Hiện` → `Đang Thực Hiện` → `Hoàn Thành`; có giá trị `Đã Hủy` để loại khỏi tiến độ, chưa cung cấp action hủy |
| Thực hiện | `Bat_Dau_Thuc_Te`, `Ket_Thuc_Thuc_Te`, `Ma_NV_Bat_Dau`, `Ma_NV_Xac_Nhan` FK nhân viên |
| Nhật ký | `Ma_NK` nullable, FK và UNIQUE → `Nhat_Ky_Luu_Tru`; chỉ tạo khi xác nhận hoàn thành |
| Chống trùng lịch | UNIQUE `(Ma_CT_DP,Ma_TC,Bat_Dau_Du_Kien,Ten_Cong_Viec)` |

Người được giao và chi nhánh được lấy từ `PC_Luu_Tru → CT_Dat_Phong → Dat_Lich` và hồ sơ nhân viên; không nhân đôi bảng phân công hay lưu một chi nhánh độc lập trên nhiệm vụ. Chuyển phân công phòng làm thay đổi người có quyền đọc/thực hiện. Việc đang làm do người khác bắt đầu bị chặn xác nhận, cần owner xử lý bàn giao riêng; tính năng bàn giao nhiệm vụ không thuộc lượt này. Người bắt đầu/xác nhận vẫn được giữ để truy vết lịch sử.

## API

Giữ endpoint `api/dich-vu-dat-lich.php`, envelope `success/message/data/csrf_token`, guard và `giaoDichBooking()` hiện có. Controller validate allowlist JSON; Model giữ SQL prepared và chuyển trạng thái trong transaction cũ. Các role khác giữ response/luồng hiện tại.

### Đọc

`GET ?action=chi-tiet&id=<Ma_DL>` có scope VT03 như trước. Chỉ VT03 nhận thêm:

- `Ho_Tro_Nhiem_Vu_Luu_Tru`: boolean; false nếu DB chưa chạy migration, không tự tạo bảng.
- `Nhiem_Vu_Luu_Tru`: mảng các nhiệm vụ đúng nhân viên đăng nhập và chi nhánh. Trả các ngày trong booking, sắp theo giờ và ID; hai tab FE lọc cùng ngày đã chọn.
- Mỗi nhiệm vụ: `Ma_NVLT, Ma_CT_DP, Ma_TC, Ten_TC, Ma_Phong, Ten_Phong, Ma_DL, Ma_CN, Ma_NV_Thuc_Hien, Ten_Nhan_Vien, Ten_Cong_Viec, Loai_Hoat_Dong, Bat_Dau_Du_Kien, Ket_Thuc_Du_Kien, Trang_Thai, Bat_Dau_Thuc_Te, Ket_Thuc_Thuc_Te, Ma_NV_Bat_Dau, Ma_NV_Xac_Nhan, Ma_NK`.

Mã là string; `Ma_NK` được CAST thành chuỗi hoặc null. Các timestamp là DATETIME `YYYY-MM-DD HH:mm:ss`, theo +07:00 tại endpoint này, thời điểm chưa xảy ra là null. `Gio_Server` hiện hữu cấp mốc giờ cho FE.

### Ghi

| POST action | JSON body | Kết quả |
| --- | --- | --- |
| `bat-dau-nhiem-vu-luu-tru` | `{ "ma_dl": "...", "ma_nvlt": "..." }` | Ghi thời điểm bắt đầu và nhân viên thật từ server/session; chuyển sang Đang Thực Hiện |
| `xac-nhan-nhiem-vu-luu-tru` | như trên | Cần đã bắt đầu bởi cùng nhân viên; tạo nhật ký và liên kết nhiệm vụ, lưu thời điểm hoàn thành trong cùng transaction |

Cả hai chỉ cho VT03 có hồ sơ đang làm việc, tài khoản hoạt động, đúng chi nhánh và phân công phòng hiện tại. Không nhận mã nhân viên/chi nhánh/thú/giờ thực tế từ client. Booking phải Đang Thực Hiện, phòng Đang Lưu Trú, đã nhận thực tế và chưa trả; nhiệm vụ nằm trong khoảng đặt phòng.

Thực hiện trong đúng ngày được giao theo +07:00. Giờ là **dự kiến**: có thể bắt đầu sớm hoặc muộn trong ngày; lưu giờ thực tế tại lúc gọi API, không sửa đồng hồ hoặc ghi lùi giờ. Đây là semantics riêng nhiệm vụ lưu trú; điều kiện giờ/công suất grooming giữ nguyên.

POST trả lại toàn bộ projection chi tiết booking đã ghi, bao gồm nhiệm vụ và nhật ký. FE thay collection bằng response này, dựng lại bảng/timeline/drawer. Khi đổi tab hoặc reload sẽ đọc lại DB. Không dùng localStorage.

Bắt đầu lại nhiệm vụ đang làm giữ thời điểm bắt đầu; bắt đầu việc đã xong trả 409. Xác nhận lại việc đã xong trả trạng thái đã lưu, giữ thời điểm và không tạo thêm nhật ký, kể cả khi ngày đã đổi. Scope/nhân viên/chi nhánh vẫn được kiểm tra trước replay. Sai phân công/booking/nhiệm vụ trả 404 để không lộ ID; sai role/CSRF 403; khách 401; JSON/chữ ký/độ dài sai 400; trạng thái, ngày hoặc điều kiện thực hiện sai 409; lỗi kỹ thuật 500 chung. Không tự retry ở FE khi chưa biết kết quả; đóng drawer và làm mới để kiểm tra.

## Dữ liệu demo và chạy local

DB VT03 của lượt này là **`pawnest_fullstack_demo_20261223_v2`**, MySQL `127.0.0.1:3307`, server bàn giao **`http://localhost:8028`**. Đây là database demo có sẵn, không tạo bản clone hay thay `Config/database.local.php`. `paw_nest` mặc định CLI khác database này; phải chỉ rõ tên qua CLI/env. Server VT04 cổng 8016 giữ nguyên.

Từ thư mục gốc, PowerShell:

```powershell
& C:/xampp/php/php.exe scripts/tao-nhiem-vu-luu-tru-demo.php pawnest_fullstack_demo_20261223_v2
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/chay-demo-vt03.ps1 -Database pawnest_fullstack_demo_20261223_v2 -Port 8028
```

Nếu server 8028 đang chạy thì mở link, không chạy thêm lệnh khởi động. Script từ chối cổng đang dùng (cả IPv4/IPv6), không dừng tiến trình khác. ExecutionPolicy chỉ áp dụng cho tiến trình PowerShell được gọi, không đổi chính sách máy.

Đăng nhập `chamsoc.demo@pawnest.test` / `PawNestCare!2026`. Mở `/index.php?trang=care-stays` hoặc `/index.php?trang=care-assignments`. Dữ liệu ngày 23/12/2026 cũng xem được bằng `&ngay=2026-12-23` khi cần xem lịch sử; thao tác thực hiện chỉ cho ngày hiện tại.

Script demo đọc phân công/phòng/thú/chi nhánh hợp lệ có sẵn, tạo ba nhiệm vụ **08:00 Cho ăn sáng**, **12:00 Cho ăn trưa**, **14:30 Thay nước** cho hôm nay và ngày mai, trong khoảng đặt phòng. Tất cả bắt đầu ở trạng thái Chưa Thực Hiện. Chạy lại chỉ thêm bản ghi thiếu, không đặt lại trạng thái hay sửa giờ/nhật ký. Trạng thái mẫu đang làm/đã xong ở lượt bàn giao được thực hiện qua API/UI thật và có giờ thực tế.

Lịch theo ngày đã được vật thể hóa trong MySQL; chưa bổ sung bộ lập lịch chạy nền tự sinh vô hạn hoặc màn quản lý quy tắc định kỳ. Không coi nhật ký cũ là bằng chứng hoàn thành một nhiệm vụ mới. FE tính tiến độ từ số nhiệm vụ hoàn thành trên tổng nhiệm vụ không hủy của đúng thú/phòng/ngày; công việc tiếp theo là nhiệm vụ chưa hoàn thành sớm nhất. Thanh tiến độ navy cao 3px, scope CSS riêng `.role-vt03`.

Chi tiết kết quả, file và bằng chứng: [bàn giao](../../handover/vt03-care-fix/IMPLEMENTATION.md).
