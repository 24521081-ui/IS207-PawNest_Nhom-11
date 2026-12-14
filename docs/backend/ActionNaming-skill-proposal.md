# Đề xuất quy chuẩn action API nghiệp vụ

Ngày 14/12/2026. Trạng thái **PROPOSED**, chưa sửa Shared Skill chính thức.

- Endpoint nghiệp vụ và action dùng tiếng Việt không dấu, kebab-case.
- Giữ tên tham số action, HTTP method và thuật ngữ kỹ thuật chuẩn.
- Dùng 19 tên chuẩn trong [ActionNaming-v2](ActionNaming-v2.md); FE không tự đặt tên khác.
- Đổi action phải cập nhật producer, consumer hiện có, test và contract; công bố Breaking Change và chính sách alias.
- Phân biệt IMPLEMENTED, NOT_CONNECTED, PASSED và NOT_TESTED; tài liệu mới không chứng minh UI đã nối.
- Contract đã bàn giao cần thông báo qua bàn giao để người phụ trách review. Task này tạo tài liệu bàn giao, chưa gửi thông điệp tới thành viên khác.

Minh review Backend F12/F14/F16/F17/F18/F19; Lương review Auth/dependency; Mỹ và Định review consumer. Chỉ đưa vào Skill chính thức sau quy trình nhóm. API Auth ngoài phạm vi vẫn giữ action tiếng Anh hiện tại.
