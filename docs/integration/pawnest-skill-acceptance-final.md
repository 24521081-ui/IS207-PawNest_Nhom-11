# Nghiệm thu đồng bộ ba Skill PawNest

## Kết luận

**Sẵn sàng Minh review để commit tài liệu.** Working tree có đúng ba Skill với một điểm vào chung tại [AGENTS.md](../../AGENTS.md). Integration giữ nhãn **rc.1**. Các quyết định nghiệp vụ và hợp đồng cần cả nhóm chốt vẫn có trạng thái riêng, nên kết luận này áp dụng cho bộ tài liệu và cách chọn nguồn.

- Branch làm việc `luong`, HEAD `839d2ca642497b05ffb2e4d381a5cf2a52b1353a`. Ref `main` và `origin/main` cục bộ cùng commit nền. Ref upstream `origin/luong` báo gone khi bắt đầu. Giữ branch hiện tại.
- Trước khi làm, tracked files sạch, index trống. Bốn file đầu vào trong BanGiao và bản nghiệm thu Lương đã có ở working tree. Đối chiếu SHA-256 xác nhận cả năm file giữ nguyên.
- Bản đề xuất commit chỉ gồm tài liệu dưới đây. Review, stage và commit từng nhóm sau khi Minh xác nhận.

## Cây thư mục và phiên bản

```text
AGENTS.md
.agents/skills/
├── pawnest-development/
│   ├── SKILL.md                         Backend 1.0.1
│   └── references/                      22 reference
├── pawnest-fe/
│   ├── SKILL.md                         Frontend Final, 11/12/2026
│   └── references/frontend-conventions.md
└── pawnest-integration/
    ├── SKILL.md                         Integration 1.0.0-rc.1
    ├── agents/openai.yaml
    └── references/
        ├── business-gates.md
        ├── contract-template.md
        ├── feature-map.md
        ├── handover.md
        ├── team-ownership.md
        └── transport-auth.md
docs/
├── API.md, API_Auth.md, PhanQuyen.md      Trang trỏ hợp đồng Backend
├── frontend/
│   ├── frontend-integration-input.md
│   └── frontend-skill-update-report.md
└── integration/
    ├── luong-backend-skill-acceptance.md Hạt nhân nghiệm thu nguồn, giữ nguyên
    ├── pawnest-integration-adoption.md
    ├── pawnest-skill-acceptance-final.md
    ├── handover-checklist.md
    ├── parallel-development-plan.md
    └── pending-decisions.md
```

Frontend Final là nhãn của bản bàn giao FE. ZIP FE không công bố một số semver cho Skill, nên giữ nhãn và ngày gốc. Backend giữ tên và đường dẫn hiện có. Đợt đồng bộ bổ sung liên kết, bằng chứng nghiệm thu và phân công vào reference của Backend 1.0.1.

## Đã đối chiếu

| Đầu vào | Xử lý |
|---|---|
| Backend Skill 1.0.1 + nghiệm thu Lương | Kiểm CRC, manifest 40 file đủ SHA-256. Nhập 23 file Skill và sáu trang tài liệu trỏ/kế hoạch. Dùng biên bản Lương để cập nhật trạng thái, giữ đề xuất chữ ký tại cùng nguồn. |
| Frontend Final | Kiểm CRC. Nhập đúng hai file dưới pawnest-fe và hai tài liệu frontend. Các bản draft Backend và bản sao AGENTS/docs của ZIP FE nằm ngoài bản nhập. |
| Integration 1.0.0-rc.1 | `git apply --check` trả 0. `git apply` thêm tám file. Sau đó chỉnh nguồn, links và mức xác nhận trong những đoạn cần ghép với BE/FE/Excel. |
| Excel | Dùng sheet Kế hoạch, hàng 2–73 và 75–95. Owner theo màn và dependency được tổng hợp trong [team-ownership](../../.agents/skills/pawnest-integration/references/team-ownership.md). Workbook gọi phân công và mốc là kế hoạch. Editor file chung chốt theo task. |

## Quy tắc đã thống nhất trong bộ gộp

- Backend là nguồn cho PHP/PDO/Auth, SQL, Service và transaction. Frontend giữ UI/component/mapping theo màn. Integration là điểm phối hợp HTTP/DTO, quyền, mock, kiểm thử và bàn giao. Các tài liệu cũ về Auth, API và quyền trỏ về Backend, tránh hai nơi giữ hợp đồng.
- Nền được Minh chọn và phía Lương chấp thuận giữ `Config/database.php`, PHP Auth với credential stamp, whitelist HTML và sáu action Auth hiện có. Reset dùng HMAC trên schema hiện hành. `P.api()` hiện dùng JSON cùng origin, CSRF header, cập nhật token khi thành công. Bootstrap 401 và các mở rộng AJAX được ghi là việc cần phối hợp.
- Quy tắc kho theo SKU/chi nhánh có xác nhận Minh, Lương chấp thuận trong nghiệm thu và Mỹ xác nhận quy tắc hiển thị của FE. Mỗi CN có kho riêng, không kho tổng/điều chuyển. BE trả tồn khả dụng và kiểm lần cuối. Excel ghi không giữ tồn chỉ vì thêm giỏ. Quy tắc đã rõ vẫn tách với trạng thái API/Service.
- Excel phân vùng công việc chính: Minh SQL/kho/booking/tài chính; Lương Auth/tài khoản/catalog/đơn; Mỹ Auth khách/catalog/đơn/kho theo màn; Định layout nội bộ/admin/booking và các màn được giao. Một nhiệm vụ chung không cấp editor cố định cho router, helper, layout hoặc tài liệu.

## PENDING có ảnh hưởng tới tích hợp

- Shared Service: 21 ACCEPTED, 4 CHANGE_REQUIRED, 6 DISCUSS, 15 NOT_REQUIRED trong nghiệm thu **phía Lương**. Các class nghiệp vụ proposal chưa triển khai tại nền. Bốn interface đề xuất thêm từ Excel vẫn DISCUSS. Chốt signature/DTO, namespace/loading và mã lỗi trước wiring, không cần đợi để code logic đọc độc lập được giao.
- Checkout và kho: giữ/hết hạn/hủy, giỏ nhiều CN, khoảng cách và tie-break mua ngay, row tồn thiếu, POS_OUT, audit actor, RETURN_IN và policy trả/hoàn. Mâu thuẫn README SQL với SP tính vốn trả cần Minh chốt một nơi tính.
- Tài chính và booking: cọc/callback/replay, voucher/phân bổ, nguồn số dư, snapshot, thời điểm phát hành hóa đơn và các điều kiện phòng/thú/slot. Các quy tắc lịch sử về khoảng cách và mốc giá ở bản patch giữ dưới dạng tham chiếu để xác nhận.
- FE–BE: form đăng ký thiếu confirm, màn reset/SMTP thật, contract lỗi/CSRF refresh, quyền thao tác sáu vai trò, Design System và editor shared. Quyền hiển thị menu không thay guard tại server.

## Kiểm tra và giới hạn

- Ba frontmatter hợp lệ qua validator của Skill Creator. Kiểm link nội bộ gồm Markdown anchors, danh mục đường dẫn Skill, quy tắc contract và trạng thái. Tài liệu trỏ tới việc chưa làm chỉ ở mức proposal/PENDING.
- `git diff --check` đạt. Kiểm riêng Markdown untracked về mã hóa, newline và trailing whitespace. Cảnh báo chuyển newline LF/CRLF của Git trên Windows là cảnh báo cấu hình line ending, không phải lỗi diff.
- So raw SHA-256 tập hợp **151 file PHP, JS, CSS và SQL** trước/sau cho cùng giá trị. Đợt này kiểm tài liệu và tính tương thích hợp đồng theo source baseline. Runtime Auth/Service và giao dịch DB không chạy trong lượt này. Các ca thử lịch sử vẫn có bằng chứng riêng trong báo cáo nguồn.
- Index để nguyên. Tài liệu đính kèm ZIP/patch/Excel và bản nghiệm thu Lương là đầu vào đã có. Báo cáo này dẫn tới bản nghiệm thu Lương nên cần đồng bộ file đó cùng commit tài liệu nếu main đích chưa có.

## File thay đổi và đề xuất commit

Danh sách dưới đây lấy từ diff thực tế. Bản nghiệm thu Lương được ghi riêng vì đã có trước đợt gộp. Các ZIP, patch và Excel trong BanGiao không thuộc danh sách đề xuất commit.

**25 file chỉnh sửa, 20 file mới trong đợt gộp, và một báo cáo nguồn có sẵn đề xuất đi kèm.**

- `.agents/skills/pawnest-development/SKILL.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/ajax-conventions.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/api-contract.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/architecture.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/auth-operations.md` · Mới
- `.agents/skills/pawnest-development/references/auth-test-history.md` · Mới
- `.agents/skills/pawnest-development/references/authentication.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/business-rules.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/coding-conventions.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/database.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/dependency-matrix.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/environment.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/file-ownership.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/frontend-integration.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/git-workflow.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/handover-checklist.md` · Mới
- `.agents/skills/pawnest-development/references/integration-contract.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/pending-decisions.md` · Mới
- `.agents/skills/pawnest-development/references/responsibilities.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/service-contract.md` · Mới
- `.agents/skills/pawnest-development/references/sources-and-decisions.md` · Mới
- `.agents/skills/pawnest-development/references/testing.md` · Chỉnh sửa
- `.agents/skills/pawnest-development/references/transaction.md` · Chỉnh sửa
- `.agents/skills/pawnest-fe/SKILL.md` · Mới
- `.agents/skills/pawnest-fe/references/frontend-conventions.md` · Mới
- `.agents/skills/pawnest-integration/SKILL.md` · Mới
- `.agents/skills/pawnest-integration/agents/openai.yaml` · Mới
- `.agents/skills/pawnest-integration/references/business-gates.md` · Mới
- `.agents/skills/pawnest-integration/references/contract-template.md` · Mới
- `.agents/skills/pawnest-integration/references/feature-map.md` · Mới
- `.agents/skills/pawnest-integration/references/handover.md` · Mới
- `.agents/skills/pawnest-integration/references/team-ownership.md` · Mới
- `.agents/skills/pawnest-integration/references/transport-auth.md` · Mới
- `AGENTS.md` · Chỉnh sửa
- `README.md` · Chỉnh sửa
- `docs/API.md` · Chỉnh sửa
- `docs/API_Auth.md` · Chỉnh sửa
- `docs/PhanQuyen.md` · Chỉnh sửa
- `docs/frontend/frontend-integration-input.md` · Mới
- `docs/frontend/frontend-skill-update-report.md` · Mới
- `docs/integration/handover-checklist.md` · Chỉnh sửa
- `docs/integration/luong-backend-skill-acceptance.md` · Đã có trước, đồng bộ cùng
- `docs/integration/parallel-development-plan.md` · Chỉnh sửa
- `docs/integration/pawnest-integration-adoption.md` · Mới
- `docs/integration/pawnest-skill-acceptance-final.md` · Mới
- `docs/integration/pending-decisions.md` · Chỉnh sửa
