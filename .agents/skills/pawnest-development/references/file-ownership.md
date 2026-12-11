# Quyền sở hữu file

Phân công dưới đây dùng để review. **PROPOSED** chưa cấp quyền sửa file của người khác. Nếu file dùng chung cần sửa, chỉ định một người ghi tại một thời điểm và consumer review diff.

| File/thư mục | Owner đề xuất | Consumer | Quyền chỉnh sửa | Dependency | Trạng thái |
|---|---|---|---|---|---|
| database/01–09 và README.txt | Minh | Cả hai | Minh soạn, Lương review ảnh hưởng | Phiên bản DB | PROPOSED |
| Config/database.php, Config/database.example.php; app/Config/ ở HEAD | Minh điều phối | Mọi Model | Một owner xử lý relocation và consumer review | PDO baseline, .gitignore | PENDING |
| Config/database.local.php | Từng máy | Kết nối local | Người giữ credential | Ignore rule | PENDING |
| .gitignore | Shared, Minh sửa rule Config dự kiến | Cả hai | Một owner review secret trước stage | Đường dẫn Config | PENDING |
| app/Core/Auth.php, app/Controllers/AuthController.php, app/Models/TaiKhoan.php, public/api/auth.php, docs/API_Auth.md | Lương | Minh và FE | Lương sửa, Minh review thay đổi hợp đồng | PDO, Vai_Tro, Session, CSRF | PROPOSED |
| public/index.php, routes/web.php, app/Views/layouts/, app/Views/Components/, public/js/Chung.js, docs/API.md | Shared, người ghi từng đợt PENDING | Cả hai | Chốt một người ghi, giữ layout và runtime | Router, Ajax, Auth | PENDING |
| public/js/XacThuc.js, app/Views/XacThuc/ | Điều phối Lương, FE owner cần xác nhận | Auth UI | Thống nhất FE owner trước khi nối confirm/reset | Hợp đồng auth | PROPOSED |
| AGENTS.md, .agents/skills/pawnest-development/, docs/integration/ | Shared, Minh điều phối draft | Cả hai | Hai bên review trước version chính thức | Toàn bộ contract | PROPOSED |
| Model/Controller/Service và route vận hành tương lai (chi nhánh, kho, grooming, phòng/lịch, voucher, hóa đơn, thanh toán, báo cáo) | Minh | Lương | Chốt đường dẫn rồi tạo khi cần | PDO/Auth, sản phẩm, đơn | PROPOSED |
| Model/Controller/Service và route tài khoản, khách/nhân viên, thú cưng, sản phẩm, giỏ/đơn, trả hàng, quyên góp tương lai | Lương | Minh | Chốt đường dẫn rồi tạo khi cần | PDO/Auth, Kho/Hóa đơn/Thanh toán | PROPOSED |

Tên như KhoService.php hoặc DonHangService.php là dự kiến. Dùng code thật để tránh tạo file trùng. Giữ `public/tainguyen/` và module UI hiện có, xác nhận FE owner khi cần sửa. Không chọn toàn bộ working tree để stage trong lần đồng bộ tài liệu.
