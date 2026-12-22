# Route → View → renderer, fe/my local workspace

Ngày 22/12/2026. Sinh từ PHP preview thực thi public/index.php; UI mới được xác định theo View và script đã nạp, không phải live E2E.

| Role | Route / tham số | View khai báo → View thực nạp | Renderer | Trạng thái gắn UI |
|---|---|---|---|---|
| VT02 | `le-tan-tong-quan` | `VanHanh/TongQuan.php` → ThanhToan/Workspace.php | ReceptionPayment | UI mới đã gắn |
| VT02 | `le-tan-lich-dat` | `VanHanh/LichDat/DanhSach.php` → LichDat/Calendar.php | ReceptionCalendar, StaffDemo, LeTan | UI mới đã gắn; còn nạp legacy scripts |
| VT02 | `le-tan-chi-tiet-lich-dat` | `VanHanh/LichDat/ChiTiet.php` → LichDat/ChiTiet.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-don-hang` | `VanHanh/DonHang/DanhSach.php` → DonHang/DanhSach.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-chi-tiet-don-hang` | `VanHanh/DonHang/ChiTiet.php` → DonHang/ChiTiet.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-khach-hang` | `VanHanh/KhachHang/DanhSach.php` → KhachHang/DanhSach.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-chi-tiet-khach-hang` | `VanHanh/KhachHang/ChiTiet.php` → KhachHang/ChiTiet.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-pos` | `VanHanh/POS/DanhSach.php` → ThanhToan/Workspace.php | ReceptionPayment | UI mới đã gắn |
| VT03 | `care-dashboard` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-assignments` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-services` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-pets` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-stays` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-rooms` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT03 | `care-profile` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT04 | `warehouse-dashboard` | `VanHanh/Portal.php` → Kho/Workspace.php, Kho/TongQuan.php, Kho/Inventory.php, Kho/NhapKho/Workspace.php, Kho/CountWorkspace.php | WarehouseOverview | UI mới đã gắn |
| VT04 | `warehouse-inventory` | `VanHanh/Portal.php` → Kho/Workspace.php, Kho/TongQuan.php, Kho/Inventory.php, Kho/NhapKho/Workspace.php, Kho/CountWorkspace.php | WarehouseOverview | UI mới đã gắn |
| VT04 | `warehouse-movements` | `VanHanh/Portal.php` → Kho/Movements.php | WarehouseMovements | UI mới đã gắn |
| VT04 | `warehouse-products` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT04 | `warehouse-inbound` | `VanHanh/Portal.php` → Kho/Workspace.php, Kho/TongQuan.php, Kho/Inventory.php, Kho/NhapKho/Workspace.php, Kho/CountWorkspace.php | WarehouseOverview | UI mới đã gắn |
| VT04 | `warehouse-outbound` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT04 | `warehouse-stocktake` | `VanHanh/Portal.php` → Kho/Workspace.php, Kho/TongQuan.php, Kho/Inventory.php, Kho/NhapKho/Workspace.php, Kho/CountWorkspace.php | WarehouseOverview | UI mới đã gắn |
| VT04 | `warehouse-orders` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT04 | `warehouse-profile` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT05 | `branch-dashboard` | `VanHanh/Portal.php` → TongQuanChiNhanh.php | BranchOverview | UI mới đã gắn |
| VT05 | `branch-bookings` | `VanHanh/Portal.php` → LichHenChiNhanh.php | BranchBookings | UI mới đã gắn |
| VT05 | `branch-rooms` | `VanHanh/Portal.php` → PhongLuuTruChiNhanh.php | BranchRooms | UI mới đã gắn |
| VT05 | `branch-employees` | `VanHanh/Portal.php` → NhanVien.php | BranchEmployees | UI mới đã gắn |
| VT05 | `branch-accounts` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT05 | `branch-approvals` | `VanHanh/Portal.php` → HangHoaChiNhanh.php | BranchGoods | UI mới đã gắn |
| VT05 | `branch-orders` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT05 | `branch-customers` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT05 | `branch-reports` | `VanHanh/Portal.php` → BaoCaoChiNhanh.php | BranchReports | UI mới đã gắn |
| VT05 | `branch-profile` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT05 | `branch-info` | `VanHanh/Portal.php` → ThongTinChiNhanh.php | BranchInfo | UI mới đã gắn |
| VT06 | `system-dashboard` | `VanHanh/Portal.php` → TongQuanHeThong.php | ExecutiveDashboard | UI mới đã gắn |
| VT06 | `system-employees` | `VanHanh/Portal.php` → NhanSuHeThong.php | WorkforceDashboard | UI mới đã gắn |
| VT06 | `system-branches` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-customers` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-products` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-services` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-room-types` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-donations` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-returns` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-reports` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-profile` | `VanHanh/Portal.php` → Portal.php | StaffDemo, AdminConsole | Renderer cũ |
| VT02 | `le-tan-tong-quan&tab=overview` | `VanHanh/TongQuan.php` → TongQuan.php, TongQuanNguon.php | StaffDemo, LeTan, AdminConsole | View tổng quan mới; còn nạp legacy scripts |
| VT02 | `le-tan-tong-quan&tab=history` | `VanHanh/TongQuan.php` → TongQuan.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-lich-dat&tab=rooms` | `VanHanh/LichDat/DanhSach.php` → PhongLuuTru.php | StaffDemo, LeTan, PhongLeTan | UI mới đã gắn; còn nạp legacy scripts |
| VT02 | `le-tan-lich-dat&tab=services` | `VanHanh/LichDat/DanhSach.php` → LichDat/DanhSach.php | StaffDemo, LeTan | Renderer cũ |
| VT02 | `le-tan-lich-dat&tab=assignments` | `VanHanh/LichDat/DanhSach.php` → PhanCong.php | ReceptionAssignment, StaffDemo, LeTan | UI mới đã gắn; còn nạp legacy scripts |
| VT02 | `le-tan-lich-dat&queue=fees` | `VanHanh/LichDat/DanhSach.php` → LichDat/DanhSach.php | StaffDemo, LeTan | Renderer cũ |
| VT05 | `branch-dashboard&view=services` | `VanHanh/Portal.php` → DichVuChiNhanh.php | BranchServices | UI mới đã gắn |
| VT05 | `branch-dashboard&view=materials` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT05 | `branch-dashboard&view=products` | `VanHanh/Portal.php` → HangHoaChiNhanh.php | BranchGoods | UI mới đã gắn |
| VT05 | `branch-dashboard&view=inventory` | `VanHanh/Portal.php` → HangHoaChiNhanh.php | BranchGoods | UI mới đã gắn |
| VT05 | `branch-dashboard&view=donations` | `VanHanh/Portal.php` → Portal.php | StaffDemo, Management, AdminConsole | Renderer cũ |
| VT06 | `system-reports&view=finance` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-reports&view=sales` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-reports&view=services` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-reports&view=stays` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-reports&view=inventory` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
| VT06 | `system-reports&view=donations` | `VanHanh/Portal.php` → không render body | — | Redirect alias (kiểm status PHP; chưa follow HTTP) |
