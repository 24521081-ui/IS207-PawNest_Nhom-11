# Đồng bộ Git

1. Ghi branch, commit, phiên bản Skill và diff. Chọn một baseline chung có DDL, Core và bộ hợp đồng đã review. Hiện khảo sát `344b13f` với working tree cục bộ, chưa phải mốc tích hợp hai bên xác nhận.
2. Trên mỗi branch riêng, đồng bộ các file tài liệu qua commit được duyệt hoặc chia sẻ patch chỉ chứa file đã review. Kiểm tra secret ignore, staged diff và danh sách file thêm trước mỗi commit. `Config/database.local.php` có lỗi rule ở snapshot hiện tại. Tránh stage toàn cây.
3. Chỉ sửa file theo owner. Sau lint, API/DB/integration test và review diff, commit theo nhóm chức năng khi được giao. Push branch riêng khi người dùng yêu cầu. Thử tích hợp trên branch riêng. Merge main chỉ khi được xác nhận.
4. Không sử dụng git reset --hard, git clean -fd, git push --force hoặc ghi đè thay đổi cục bộ. Đọc chênh lệch phiên bản, resolve conflict cùng owner và chạy lại ca bị ảnh hưởng.
5. Đề xuất thay Shared Core bằng một quyết định có owner, consumer, tác động, phương án chuyển tiếp, chữ ký và kiểm thử. Khi hai bên xác nhận, cập nhật contract và version, rồi đồng bộ mốc mới.

Gói đồng bộ của đợt tài liệu gồm AGENTS.md, toàn bộ .agents/skills/pawnest-development/ và bốn file docs/integration/. Hai bên cần cùng có docs/API.md, docs/API_Auth.md, docs/PhanQuyen.md và baseline SQL/Core được xác nhận. Cấu hình mẫu được chia sẻ, cấu hình cá nhân và secret lưu từng máy.
