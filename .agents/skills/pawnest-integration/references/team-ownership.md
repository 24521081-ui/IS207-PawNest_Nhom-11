# Phân công và quyền sửa file

Nguồn là sheet **Kế hoạch** trong `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, cột C chức năng, D–E Frontend và F–G Backend. Hàng 94 ghi phân công và lịch là đề xuất. Dùng hàng tương ứng để định tuyến người review và consumer. Quyền sửa và editor file dùng chung cần xác nhận theo task.

| Luồng | Frontend theo Excel | Backend theo Excel |
|---|---|---|
| Nền/Design System/trang chủ (2–3) | Mỹ + Định cho hệ thiết kế, Mỹ trang chủ | Minh + Lương, Minh cấp nhánh/dịch vụ, Lương cấp catalog/SKU |
| Auth, hồ sơ, địa chỉ, thú cưng và nội bộ (4–12) | Mỹ màn khách, Định layout và quản trị | Lương Auth/CRUD/quyền, Minh cấp lịch sử dịch vụ thú ở hàng 8 |
| Chi nhánh, catalog/SKU, tồn, grooming/phòng (13–20) | Mỹ catalog/tồn và danh mục, Định quản trị | Lương sản phẩm/SKU, Minh chi nhánh/kho/grooming/phòng |
| Giỏ, mua ngay, checkout, đặt/nhận/giao/hủy đơn (21–24,29–31,35,39,49) | Mỹ | Lương điều phối đơn/giỏ/trạng thái, Minh tồn/voucher/xuất và ghi nhận tài chính |
| Booking, cọc, tiếp nhận/chăm sóc/phụ thu/trả thú (25–28,32–36,43–47,52–55) | Định, voucher Mỹ + Định | Minh booking/voucher/cọc/hóa đơn/thanh toán, Lương Auth/chủ thú/NV |
| Kho, POS và trả hàng (37–42,48,50–51) | Mỹ | Minh kho/giá vốn/ghi tiền; Lương đơn POS và đề nghị/duyệt trả |
| Quyên góp, dashboard và báo cáo (56–61) | Định quyên góp và dashboard tổng; Mỹ dashboard CN; hai FE báo cáo | Lương chiến dịch/lượt góp và dữ liệu đơn/trả; Minh đối soát và báo cáo |
| Đồng bộ và nghiệm thu (62–73,90–92) | Mỹ + Định | Minh + Lương, Minh duyệt PR theo kế hoạch |

| Nhóm file | Owner nghiệp vụ hoặc phụ trách theo đầu vào | Editor file chung |
|---|---|---|
| `Config/database.php`, cấu hình mẫu, `database/` | Minh điều phối, Lương review tác động Auth/Model | Theo task; config local do từng máy giữ |
| `app/Core/XacThuc.php`, `app/Controllers/XacThucController.php`, `app/Models/TaiKhoan.php`, `app/Services/GuiMailDatLaiMatKhau.php`, `public/api/xac-thuc.php` | Lương ở Backend, Minh kiểm consumer quyền | Lương cho code Auth thuộc phạm vi đã giao |
| `public/js/XacThuc.js`, `app/Views/XacThuc/` | Mỹ phụ trách màn đăng nhập/đăng ký theo Excel. Phối hợp Định cho layout nội bộ, Lương cho contract. `DatLich.js`, `LeTan.js` và `AdminConsole.js` cũng dùng API xác thực | Editor chung hoặc màn reset chưa xác nhận |
| `public/index.php`, `routes/web.php`, `README.md`, `.gitignore` | Minh + Lương review nền, FE review route/màn liên quan | **PENDING** mỗi đợt |
| `public/js/Chung.js`, `ThanhToan.js`, `app/Views/layouts/`, `Components/`, CSS chung | Mỹ + Định theo consumer, Lương/Minh review nếu ảnh hưởng API | **PENDING** mỗi đợt |
| `AGENTS.md`, ba Skill và docs API | Minh điều phối, Lương review Backend và nguồn đã tích hợp; Mỹ/Định review Frontend; bốn thành viên review thay đổi hợp đồng qua biên | Chốt editor theo task |

Tra mốc, tiến độ và deadline theo các hàng 76–89 của Excel; đối chiếu dòng kết quả cần đạt theo từng việc. Ghi kết quả kiểm thử và bàn giao riêng khi thực hiện. [Dependency Backend](../../pawnest-development/references/dependency-matrix.md) · [Luồng FE–BE](feature-map.md).
