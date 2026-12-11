# File ownership và quyền thay đổi

Bảng là hướng phân công kế thừa, **PROPOSED chi tiết**, chưa phải editor lock hoặc cấp quyền tự sửa. User giao rõ trong phiên có ưu tiên; nhiệm vụ hiện tại cho phép AGENTS/Skill/tài liệu liên quan/ZIP, không source/SQL. Một shared file có một editor tại một thời điểm, owner/consumer review phần hợp đồng ảnh hưởng.

| File/nhóm | Owner hoặc editor dự kiến | Consumer / điều kiện |
| --- | --- | --- |
| database/01–09, README.txt; 00 chỉ lịch sử | Minh | Cả hai; thay schema/routine/nghiệp vụ cần xác nhận, ghi thử DB riêng |
| Config/database.php, database.example.php | Minh điều phối | Mọi Model; giữ vị trí Lương, không relocation |
| Config/database.local.php | Chủ từng máy | Credential riêng, ignored/untracked, không đóng gói |
| app/Core/Auth.php, Controllers/AuthController.php, Models/TaiKhoan.php, public/api/auth.php | Lương | Minh/FE; giữ stamp/signature đồng bộ |
| Model/Controller/Service vận hành tương lai | Minh | Chi nhánh/kho/grooming/phòng/lịch/voucher/hóa đơn/thanh toán/báo cáo; tên file theo use case được chốt |
| Model/Controller/Service tài khoản/thương mại tương lai | Lương | Khách/NV/thú/sản phẩm/giỏ/đơn/POS/trả/quyên góp; không viết lại lõi kho/tài chính |
| public/index.php, routes/web.php, .gitignore, README.md | Shared; editor mỗi task PENDING | Giữ router/guard/UI, không tự áp phương án Minh cũ |
| public/js/Chung.js, ThanhToan.js, Views/layouts, Components, public/tainguyen | Shared FE editor theo task | Nhiều consumer; giữ bố cục/CSS/tài nguyên |
| public/js/XacThuc.js, Views/XacThuc và JS/View theo màn | Mỹ nhận màn Auth khách theo Excel 4–5; Định layout nội bộ theo hàng 9 | Không tự gán Mỹ/Định hoặc FE01/02 thành người giữ file |
| AGENTS.md, Skill/references và docs trỏ vào Skill | Minh điều phối, Lương review | Đợt này Minh đã giao hợp nhất docs; thay contract nghiệp vụ vẫn chờ owner/consumer |

Không tạo Services/Middleware/Helpers/route group rỗng để thể hiện phân công. Ví dụ class/file trong service-contract đều chưa triển khai. [Responsibilities](responsibilities.md) nói nghiệp vụ; [dependency-matrix](dependency-matrix.md) nói điều kiện tích hợp.

[Phân công bốn thành viên và editor shared](../../pawnest-integration/references/team-ownership.md).
