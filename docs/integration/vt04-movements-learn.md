# VT04 Biến động kho V1.5 — Learn

21/12/2026. Source audit và UI triển khai; runtime backend BLOCKED, browser smoke PASS sau cấu hình session/preview riêng. Không suy thiết kế được duyệt thành triển khai đã nghiệm thu.

## SK01 — Inventory Movement Ledger

Khái niệm: Sổ nhật ký biến động. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK02 — Audit Trail

Khái niệm: Bảo toàn lịch sử. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK03 — Transaction Traceability

Khái niệm: Truy vết chứng từ. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK04 — Read-only Interface

Khái niệm: Giao diện không ghi dữ liệu. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK05 — Physical Inventory

Khái niệm: Tồn thực tế. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK06 — Inventory Reservation

Khái niệm: Giữ tồn. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK07 — Inventory Release

Khái niệm: Nhả tồn. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK08 — Available Inventory

Khái niệm: Tồn khả dụng. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK09 — Before–After Snapshot

Khái niệm: Số dư lịch sử. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK10 — Snapshot Integrity

Khái niệm: Không giả lập snapshot. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK11 — Unit Consistency

Khái niệm: Nhất quán đơn vị. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK12 — Numeric Precision

Khái niệm: Độ chính xác số lượng. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK13 — Semantic Color

Khái niệm: Màu theo ý nghĩa nghiệp vụ. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK14 — Compact Toolbar

Khái niệm: Thanh công cụ một hàng. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK15 — Progressive Disclosure

Khái niệm: Chi tiết theo nhu cầu. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK16 — Scrollable Dropdown

Khái niệm: Dropdown cuộn nội bộ. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK17 — Scroll Containment

Khái niệm: Kiểm soát vùng cuộn. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK18 — Sticky Table Header

Khái niệm: Header bảng cố định. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK19 — Contextual Sorting

Khái niệm: Sắp xếp tại tiêu đề. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK20 — Contextual Navigation

Khái niệm: Điều hướng theo SKU. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK21 — Component Reusability

Khái niệm: Tái sử dụng component. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK22 — Design Lock

Khái niệm: Bảo toàn thiết kế đã duyệt. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK23 — Cross-page Consistency

Khái niệm: Đồng bộ các trang. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK24 — Server-side Filtering

Khái niệm: Lọc phía server. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK25 — Stable Pagination

Khái niệm: Phân trang ổn định. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK26 — Timezone-aware Filtering

Khái niệm: Lọc thời gian đúng timezone. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK27 — Lazy Loading

Khái niệm: Tải chi tiết theo nhu cầu. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK28 — Race Condition Prevention

Khái niệm: Chống response lỗi thời. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK29 — Branch Isolation

Khái niệm: Cô lập dữ liệu chi nhánh. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK30 — IDOR Prevention

Khái niệm: Ngăn truy cập trái quyền. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK31 — Database Freeze

Khái niệm: Không thay đổi schema. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.

## SK32 — Regression Testing

Khái niệm: Kiểm thử hồi quy. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.

Nguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.

Kiểm thử: PHP/Node syntax PASS; smoke UI disconnected PASS; dữ liệu/panel chưa được kiểm thử, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.
