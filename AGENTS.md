# PawNest

PawNest là đồ án bán sản phẩm và cung cấp dịch vụ chăm sóc thú cưng. Dự án dùng PHP thuần, MySQL, HTML/CSS/JavaScript và tổ chức theo MVC đơn giản. Điểm vào web là `public/index.php`. API xác thực đi qua `public/api/auth.php`.

## Trước mỗi nhiệm vụ

1. Đọc file này và [Shared Development Skill](.agents/skills/pawnest-development/SKILL.md). Kiểm tra phiên bản Skill so với mốc nhóm đã nhận.
2. Đọc [Integration Contract](.agents/skills/pawnest-development/references/integration-contract.md). Kiểm tra [người phụ trách](.agents/skills/pawnest-development/references/responsibilities.md), [File Ownership](.agents/skills/pawnest-development/references/file-ownership.md) và [Dependency Matrix](.agents/skills/pawnest-development/references/dependency-matrix.md).
3. Xem branch, commit và diff. Đọc code thực tế, sau đó kiểm tra [quyết định đang mở](docs/integration/pending-decisions.md). Chọn các reference liên quan theo Skill và chỉ chỉnh trong phạm vi giao.

## Khi phát triển và bàn giao

- Phối hợp với owner trước khi sửa file của thành viên khác hoặc file dùng chung. Tái sử dụng PDO, Auth, guard, router và helper hiện có. Với thành phần chưa có, chốt hợp đồng trước khi tạo bản dùng chung.
- Mọi thay đổi nghiệp vụ hoặc schema, trigger và procedure cần owner xác nhận. Dùng database kiểm thử cho thao tác ghi. Bảo toàn giao diện, bố cục, CSS và tài nguyên khi làm Backend.
- Kiểm tra quyền ở server, gồm vai trò, chi nhánh và chủ sở hữu. Giữ secret ngoài Git. Không chạy script DROP trên dữ liệu đang dùng.
- Kiểm thử theo từng lớp. Ghi riêng trạng thái thống nhất, triển khai và kiểm thử. Kèm file, bằng chứng và hạn chế khi báo cáo.
- Dùng branch riêng. Giữ diff của người khác. Commit, push và merge thực hiện theo quyền được giao. Trước bàn giao, đối chiếu [checklist](docs/integration/handover-checklist.md) và [quy trình Git](.agents/skills/pawnest-development/references/git-workflow.md).
