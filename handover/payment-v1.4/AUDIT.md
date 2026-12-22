# PAYMENT V1.4 — IMPLEMENTATION AUDIT

21/12/2026. Branch `fe/my`, HEAD `acc30858afeb4c64d0457dd70137ee43ee288e88`.
Pre-task status and shared-file copies: baseline.json and before/. Existing uncommitted work is preserved.

Owner mapping from team-ownership.md: Excel rows 37–42,48,50–51 POS: Mỹ FE, Lương orders/POS, Minh stock/finance. Rows 25–28,32–36,43–47,52–55 services: Định FE, Minh booking/deposit/invoice/payment, Lương identity. Voucher Mỹ + Định. Integration 62–73,90–92 all four; Minh reviews. Workbook is absent (BanGiao/ does not exist); exact per-row dates/acceptance cannot be verified. Prompt V1.4 is this task's acceptance baseline. Codex edits the narrow layout/menu hooks for this task, retaining other consumers.

| Requirement | Existing file/API | Status | Action |
|---|---|---|---|
| Shared shell/logo/fonts | KhungVanHanh.php, MenuVanHanh.php, ReceptionOverview.css; Inter local with Vietnamese coverage, Be Vietnam Pro legacy | REUSE | Load existing shell styling only on payment; retain identity, clock, sidebar |
| Existing cashier | ThuNgan.js, LeTan.js, StaffDemo.js | CONFLICT | Replace renderer on existing billing and POS routes; do not load fixture/storage scripts there |
| Products/category/prices | bootstrap data + StaffDemo | PARTIAL | Not an authoritative branch catalog; no production fixture fallback |
| Available branch inventory | Ton_Kho schema; no PHP API/Model in checkout | MISSING | Require read contract and server eligibility, not stock inferred from fixture |
| Eligible appointments/pets | Dat_Lich, CT_Dat_DV, CT_Dat_Phong, CT_TC_Dat_Phong | PARTIAL | Schema exists, no runtime API; no inference from planned end time |
| Itemized grooming/lodging snapshots/shared rooms | schema + CTHD | PARTIAL | Presentation charges identified once; require verified billing basis from backend |
| Fees/deposit/prior receipts | schema + v_hoa_don_tong_hop view | PARTIAL | No read API; distinguish gross, discount and prior payments from net balance |
| Voucher | schema; no voucher HTTP implementation | BLOCKED | Inline unavailable state, no invented discounts or voucher codes |
| Product POS/cash/transfer | only enum POS_OUT; order stock procedures filter Kenh_Ban=Trực Tuyến | BLOCKED | No POST; no local success or inventory subtraction |
| Combined checkout | Hoa_Don CHECK exactly one Ma_DL/Ma_DH; Thanh_Toan CHECK exactly one Ma_DH/Ma_DL/Ma_QG | BLOCKED | Presentation may combine; no atomic orchestration API found; never call two writes sequentially |
| Invoice/receipt | CTHD; invoice stored procedures in 04_Procedures.sql | PARTIAL | Draft preview + browser printing; confirmed document retrieval is missing |
| QR lookup | no verified route/token/access contract | BLOCKED | No QR or misleading lookup label |
| Auth | public/api/auth.php -> AuthController, TaiKhoan, Core/Auth | REUSE | Existing session/CSRF helper, logout through actual auth API; no payment authorization claim |
| Post-payment synchronization/retry | no endpoint | BLOCKED | Checkout confirmation remains disabled |

Only `public/api/auth.php`, AuthController and TaiKhoan exist in this checkout. docs/API.md registers Auth only. Report handover/backend-connected refers to BE/minhforFE@5874f005 in an isolated external demo, not installed APIs here. No new endpoint, contract, SQL/routine/index/seed or database connection will be added. Historical BE-POS/BE-INVOICE/BE-PAYMENT/BE-VOUCHER decisions remain pending for this checkout.

Read-only audit here means reading schema/source; no live database was connected. Confirmed service/product payment, valid voucher, actual tender policy/limits, receipt lookup and atomic mixed checkout need Minh/Lương contracts. Physical printer and demo V1.4 reference image are unavailable; attached care screens are not a payment baseline screenshot. Visual review can use the written V1.4 specification; pixel equivalence to an unseen payment demo cannot be certified.
