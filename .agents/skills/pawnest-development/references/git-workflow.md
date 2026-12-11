# Git và gói bàn giao

Giữ branch hiện tại; đợt Skill 1.0.1 giữ main@839d2ca. Không tự tạo/chuyển branch, commit, push, merge, pull, stash, reset --hard, clean -fd hoặc force push. Yêu cầu branch riêng cũ đã được thay theo chỉ dẫn Minh; nhiệm vụ sau có chỉ dẫn Git rõ thì theo phạm vi đó.

Xem status/HEAD/diff staged và unstaged trước sửa. Giữ thay đổi của người khác; không làm sạch working tree để đồng bộ. Cùng nhãn 0.1.0-draft cũ đã từng khác nội dung, nên đối chiếu cả tên/version/hash.

Bàn giao kiểm git diff --check, danh sách file đổi, ignore và tracked config. ZIP theo danh sách cho phép: AGENTS.md, Skill, tài liệu liên quan và manifest. Không đóng gói local config/env/credential/cookie/session/log/SQL dump/source nghiệp vụ/.git/archive cũ. Không stage toàn cây.

Lương nhận ZIP để review, so hash manifest và diff trước áp; không giải nén đè working tree có thay đổi. Giữ cấu trúc .agents/skills/pawnest-development. Gói chưa commit/push, không yêu cầu pull commit chưa tồn tại. Không tự gửi email/tin nhắn hay tạo PR.

Contract mới cập nhật nguồn duy nhất trong Skill, ghi owner/consumer và test. Không phát sinh Skill cạnh tranh trong repository. [Checklist](handover-checklist.md).
