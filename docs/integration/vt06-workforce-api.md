# VT06 Nhân sự V1.3 — read contract

22/12/2026, source `fe/my@acc3085` + local task diff. IMPLEMENTED; live DB/session ACL verification BLOCKED. Scope nghiệp vụ do Minh xác nhận trong phiên; đây là tài liệu implementation cho review Minh/Lương, không phải chữ ký nghiệm thu production của nhóm.

## Quyền và phạm vi

`GET public/api/nhan-su.php` qua document root `api/nhan-su.php`. Dùng `requireRole(['VT06'])`, session thật; không có preview bypass, không tin role/branch actor từ client. Không hỗ trợ ghi. Anonymous 401, role khác 403; method khác GET bị từ chối 405 sau auth, Allow: GET. Cache-Control no-store/private. Dùng envelope hiện hành `success/message/data/csrf_token`; P.api là consumer, epoch riêng loại response cũ vì helper chung chưa nhận AbortSignal. Không sửa helper hoặc Auth.

KPI/biểu đồ/bảng cơ cấu: nhân viên `Đang Làm Việc`, role VT02–VT05, có chi nhánh hợp lệ; KHÔNG loại tài khoản `Khóa`. Đếm distinct Ma_NV. Chi nhánh từ danh mục thật kể cả nhánh không có nhân viên. Chưa có bộ lọc thời gian và không tạo lịch sử.

Danh sách/hồ sơ: VT02–VT05, cả `Đang Làm Việc` và `Nghỉ Việc`, không loại tài khoản khóa; nhân viên chưa gán nhánh hiển thị `Chưa phân chi nhánh`. Vì khác phạm vi active/assigned, tổng kết quả danh sách có thể khác KPI. Role VT06 không thuộc tập nhân sự chi nhánh. Quyền VT06 xem đầy đủ phone/email được Minh xác nhận trong phiên, không mở quyền role khác.

## Actions

| Action / params | data |
|---|---|
| `action=overview` | `{status:'ready', branches:[{id,name,counts:{VT05,VT02,VT03,VT04},total,managers:[{id,name}]}], totals:{total,roles:{VT05,VT02,VT03,VT04},branches}, asOf:ISO8601}` |
| `action=directory&q=&branch=&role=&page=1&size=7` | `{rows:[{id,name,branchId,branchName,roleId,roleName,status}],total,page,size}` |
| `action=employee&id=...` | `{id,name,branchId,branchName,roleId,roleName,status,phone,email}` |

ID là string, Ma_CN có thể null trong hồ sơ/directory. Phone nullable, email từ Tai_Khoan. Không trả account ID/hash, salary, CCCD, ngày sinh, địa chỉ, ghi chú. Không suy quản lý trực tiếp; managers trong overview là tất cả active VT05 cùng branch, không đồng nghĩa reporting-line của một nhân viên.

Chỉ các params của action được chấp nhận; type array/invalid UTF-8/control chars bị từ chối 400. Search q ≤100 Unicode chars, trim, AND branch/role; MySQL utf8mb4_unicode_ci cho không dấu/hoa thường, wildcard `%`, `_`, `=` được escape để tìm literal. Cần kiểm riêng `Đ/đ` trên MySQL thực tế vì môi trường hiện chưa kết nối; test fixture không chứng minh collation MySQL. Branch/role/id ≤20 Unicode chars; branch directory phải tồn tại; role chỉ bốn role được giao. Page integer string dương ≤999999, size 6 hoặc 7. Page vượt kết quả được clamp. Server sort Ho_Ten, Ma_NV ổn định. UI không gửi sort trường SQL tùy ý.

Employee không thuộc tập cho phép/không tồn tại trả 404. Lỗi DB trả 500 thông báo chung, data null; không biến lỗi thành số 0, không lộ SQL/DSN. Không có endpoint trả lương hoặc mutation. Cache detail trong bộ nhớ tab trình duyệt sau response đúng ngữ cảnh; không localStorage/sessionStorage nhân sự.

## Snapshot và hiệu năng

Overview: three fixed SELECTs (branches, grouped counts, branch managers) trong read-only repeatable-read transaction. First consistent SELECT establishes snapshot; cùng source cho KPI/donut/bars/table/signature. Không N+1. PDO supplied từ database() hiện hữu, không nested transaction. Exception rollback.

Directory: branch validation, count, paged SELECT cùng read-only snapshot; contact không đưa vào page response. Profile một prepared SELECT theo ID + role scope; hover/panel nhánh không gọi API, profile chỉ gọi một lần theo cache phiên trang. Directory có snapshot riêng tại thời điểm request, không tuyên bố cùng instant với overview đã tải trước đó. Schema không có lifecycle/version token để chứng nhận đồng bộ nhân sự qua nhiều request.

Không thay database, schema/routine/trigger/index, seed hay stored procedure. Full-text/index optimization chỉ xem xét sau khi đo trên DB thật; không tự tạo index.
