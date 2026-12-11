# Bàn giao hệ thống Skill PawNest

Ngày 11/12/2026 · Chờ Lương review bản tổ chức cuối. Checkout `docs/pawnest-skills@22d2254d1d01223bc9deb34bddb536d65155da50` theo `origin/docs/pawnest-skills`. Nền source và SQL xét tại `main@839d2ca642497b05ffb2e4d381a5cf2a52b1353a`.

## Cấu trúc và phiên bản

```text
PawNest/
├── AGENTS.md
├── .agents/skills/
│   ├── pawnest-development/  SKILL.md, references/
│   ├── pawnest-fe/           SKILL.md, references/
│   └── pawnest-integration/  SKILL.md, references/, agents/openai.yaml
├── app/
├── Config/
├── public/
├── routes/
├── database/
└── docs/integration/skill-system-handover.md
```

| Skill | Phiên bản và phạm vi | Người review cập nhật |
|---|---|---|
| [Backend](../../.agents/skills/pawnest-development/SKILL.md) | 1.0.1 · PHP/MVC, PDO/SQL, Auth nội bộ, quyền, nghiệp vụ, Shared Service, transaction và test BE | Minh + Lương, Minh phụ trách SQL, Lương phụ trách Auth |
| [Frontend](../../.agents/skills/pawnest-fe/SKILL.md) | Final · Design System, UI/component, responsive, form, client validation, mock và test FE | Mỹ + Định theo màn |
| [Integration](../../.agents/skills/pawnest-integration/SKILL.md) | 1.0.0-rc.1 · HTTP/DTO, P.api, Session/CSRF qua biên, lỗi, dependency, editor, Git, E2E và bàn giao | Bốn thành viên theo owner/consumer; Minh điều phối |

Giữ nhãn phiên bản từ ba gói đầu vào. Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` có sheet **Kế hoạch**, cột C là chức năng, D–E là FE, F–G là BE và H là kết quả cần đạt. Hàng 94 ghi phân công và lịch là đề xuất. Tra Excel cho tiến độ/deadline, [bản đồ phân công](../../.agents/skills/pawnest-integration/references/team-ownership.md) cho hướng dẫn tìm người phụ trách và chốt editor theo task.

## Nguồn quy chuẩn và điểm đã xử lý

| Chủ đề | Nguồn dùng sau khi tổ chức |
|---|---|
| Nền source Lương, SQL do Minh quản lý | [Kiến trúc](../../.agents/skills/pawnest-development/references/architecture.md), [Database/PDO](../../.agents/skills/pawnest-development/references/database.md). Đường dẫn SQL thực tế là `database/` chữ thường. Chỉ dẫn cũ về tách Skill đã được thay bằng bảng điều hướng hiện hành. |
| Kho chi nhánh | [BE-STOCK-BRANCH](../../.agents/skills/pawnest-development/references/business-rules.md#be-stock-branch--chính-sách-kho-chính-thức). Mỗi nhánh một kho, không kho tổng/điều chuyển. Khách online chọn nhánh; FE hiển thị tồn BE cấp theo SKU và nhánh; BE kiểm lại khi đặt. Mô tả và sườn điều chuyển cũ trong source nằm ngoài phạm vi chỉnh tài liệu. |
| PHP guard, Service và transaction | [Chữ ký PHP](../../.agents/skills/pawnest-development/references/integration-contract.md), [Service Contract](../../.agents/skills/pawnest-development/references/service-contract.md), [transaction](../../.agents/skills/pawnest-development/references/transaction.md). Chữ ký, trạng thái và điều kiện theo method được giữ. |
| HTTP Auth và vận hành tích hợp | [API Auth](../API_Auth.md) giữ sáu action, trường/status, ví dụ, cách tự kiểm thử và lịch sử kiểm thử. [Transport](../../.agents/skills/pawnest-integration/references/transport-auth.md) giữ quy tắc kết nối. Các reference Backend cũ dẫn đến hai nguồn này. |
| UI và hiện trạng | [Quy ước FE](../../.agents/skills/pawnest-fe/references/frontend-conventions.md) giữ hành vi giao diện và ca test. [Kiểm kê FE](../frontend/frontend-integration-input.md) mô tả màn/mock tại thời điểm khảo sát. |
| Editor, Git và bàn giao | [Phân công/editor](../../.agents/skills/pawnest-integration/references/team-ownership.md), [quy trình chung](../../.agents/skills/pawnest-integration/references/handover.md). Yêu cầu giữ main thuộc đợt gói BE cũ; task mới theo quyền Git được giao. |

**PENDING** vẫn theo [sổ quyết định](../../.agents/skills/pawnest-development/references/pending-decisions.md) và [điểm chặn tích hợp](../../.agents/skills/pawnest-integration/references/business-gates.md). Các điểm ảnh hưởng trực tiếp gồm giỏ nhiều nhánh, giữ/hủy tồn, writer RETURN_IN/POS, quyền từng action, DTO/transaction/replay/voucher/thanh toán, chính sách booking/cọc, UI reset/relay và cơ chế refresh CSRF. Dòng thêm giỏ trong Excel là đề xuất, thời điểm giữ tồn vẫn PENDING. Xác minh live schema hai máy và editor file chung còn chờ. Backend draft trong ZIP FE và báo cáo về kiến trúc cũ là đầu vào lịch sử.

## Chọn Skill theo nhiệm vụ mẫu

| Nhiệm vụ | Đường đọc theo AGENTS.md | Phần có thể bắt đầu và điểm chờ |
|---|---|---|
| Minh truy vấn tồn theo chi nhánh, Excel hàng 15 | BE → Database/PDO + BE-STOCK-BRANCH | Làm truy vấn nội bộ theo SKU/nhánh. Khi cung cấp HTTP, mở Integration và chốt DTO/status với Mỹ và Lương. |
| Mỹ làm giao diện sản phẩm, hàng 14–15 | FE → bản đồ View/CSS/JS + hiển thị tồn | Làm card, chọn SKU/nhánh, loading/empty/error với dữ liệu mock có nhãn. Chờ catalog/SKU Lương và tồn khả dụng Minh để bật dữ liệu thật. |
| Mỹ nối đăng nhập, hàng 4 | FE + Integration → form, transport, API Auth | Dùng hợp đồng login có code với Lương; kiểm phiên, token mới và lỗi ở môi trường thử. Đăng ký confirm và reset/relay là việc riêng còn mở. |
| Lương cung cấp API đơn hàng, hàng 24 | BE + Integration → Service/transaction, mẫu API và điểm chặn kho | Làm kiểm input và phần đọc/điều phối độc lập. Ghi đơn thật cần contract kiểm/giữ tồn Minh, chủ transaction, retry và quyền. Voucher/thanh toán phụ thuộc phạm vi đơn. |
| Tích hợp đặt lịch, hàng 25–28 | Integration + BE + FE → feature map, booking gates, Service, UI/test | Định làm form/fixture, Minh làm phần đọc dịch vụ/phòng, Lương chuẩn bị giao diện PHP danh tính/chủ thú cần dùng. Ghi lịch thật chờ quyền, room/slot, contract đặt lịch và quy tắc cọc nếu luồng có cọc. |

## File thay đổi và kiểm tra

Thêm báo cáo này. Sửa 28 file Markdown, không xóa file.

- File điều hướng gốc `AGENTS.md`.
- Trong `pawnest-development/`, `SKILL.md` và references `ajax-conventions.md`, `api-contract.md`, `architecture.md`, `auth-test-history.md`, `dependency-matrix.md`, `file-ownership.md`, `frontend-integration.md`, `git-workflow.md`, `handover-checklist.md`, `pending-decisions.md`, `service-contract.md`, `sources-and-decisions.md`, `testing.md`.
- Trong `pawnest-fe/`, `SKILL.md`, `references/frontend-conventions.md`.
- Trong `pawnest-integration/`, `SKILL.md` và references `business-gates.md`, `contract-template.md`, `feature-map.md`, `handover.md`, `team-ownership.md`, `transport-auth.md`.
- Trong `docs/`, `API.md`, `API_Auth.md`, `integration/handover-checklist.md`, `integration/parallel-development-plan.md`.

- Codex app-server trả đúng ba Skill qua `skills/list`, cả ba enabled và trỏ đúng `SKILL.md`. `quick_validate.py` qua cho cả ba. Đã kiểm 217 liên kết nội bộ và anchor trong 46 file Markdown, gồm casing dùng trên GitHub. Cả năm đường đọc mẫu khớp vai trò, Skill và reference.
- `AGENTS.md` và ba entrypoint giảm từ 16.505 xuống 8.120 byte UTF-8 khi chuẩn hóa xuống dòng, khoảng 51%. Đã giữ nguyên trạng thái của 23 mục quyết định. Hash của 169 file source, cấu hình mẫu, SQL và tài nguyên tracked trong các thư mục ứng dụng khớp trước và sau.
- `git diff --check` sạch. Diff tài liệu tracked gồm 28 file, +266/-384 dòng; báo cáo này là file mới chưa stage. `HEAD` giữ ở `22d2254`, index trống. Workspace có thay đổi `.gitignore` ngoài task đã được giữ. Bốn file đầu vào và cấu hình local hiện được ignore. Các archive có sẵn trong lịch sử Git nằm ngoài phạm vi.
- Kiểm nội dung tài liệu mới và các dấu hiệu credential, kiểm phạm vi source/dữ liệu. Đợt này chỉ kiểm tài liệu và điều hướng, chưa chạy ứng dụng, SQL hay E2E. Chưa commit hoặc push bản tổ chức.

## Đồng bộ cho bốn thành viên

Lương review diff tài liệu trên nhánh hiện tại. Sau khi được xác nhận và thay đổi lên `main` qua quy trình Git được giao, Minh, Lương, Mỹ và Định cập nhật từ GitHub, kiểm cùng commit và ba phiên bản trong bảng, rồi mở phiên Codex mới tại gốc repo nếu phiên cũ còn danh sách Skill trước đó. Mỗi người tra Excel và [AGENTS.md](../../AGENTS.md) để bắt đầu phần độc lập; chốt đúng Service/API gần nhất trước khi nối luồng thật. Giữ file bàn giao và cấu hình local trên từng máy.
