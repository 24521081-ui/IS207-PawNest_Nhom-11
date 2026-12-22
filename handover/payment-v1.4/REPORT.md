# PawNest VT02 — PAYMENT V1.4 FINAL

21/12/2026. **DESIGN_APPROVED (written user prompt) · AUDIT_COMPLETE · UI_IMPLEMENTED · READY_FOR_VISUAL_REVIEW.** Backend checkout, voucher, confirmed invoice and QR integration remain **BLOCKED**. This is not VERIFIED or production-ready.

## Repository and ownership

Branch before/after: `fe/my`. HEAD before/after: `acc30858afeb4c64d0457dd70137ee43ee288e88`. No commit/push/merge/rebase/branch switch. [Pre-task status and database hashes](baseline.json), [post-task status](status-after.txt), [verification](verification.json). Many prior modified/untracked files existed, including ThuNgan/LeTan/theme/layout/skills; they were retained. `before/` contains the five shared files captured before this task, so their existing edits can be distinguished from this task.

Editor for the narrow shared-file changes: Codex under this implementation request. Review owners from team-ownership: Mỹ product POS FE, Định service FE, Lương POS/order/identity backend, Minh stock/finance/booking/invoice/payment; voucher Mỹ + Định. Workbook absent, exact Excel dates and per-row acceptance not verified. [Audit and mapping](AUDIT.md) records affected Excel ranges, dependencies and source evidence. Written V1.4 is the acceptance baseline, not the two attached care screen images.

## Changes and scope

| File | Change | Purpose |
|---|---|---|
| app/Views/VanHanh/ThanhToan/Workspace.php | New view, selected by existing layout | One mount for existing payment and POS routes |
| public/js/ReceptionPayment.js | New payment presentation component | In-memory draft, catalog/search, itemized bill, dialogs and receipt preview |
| public/tainguyen/ReceptionPayment.css | Scoped page styles | 61/39 layout, independent scrolling, responsive fallback, print 80mm |
| app/Views/layouts/KhungVanHanh.php | Narrow conditional hooks | Payment title/content/assets; existing shell/font/sidebar/clock; omit legacy cashier scripts on these routes |
| app/Views/Components/MenuVanHanh.php | Current-page state on existing payment sublink | Active Thanh toán without redesigning navigation |
| public/js/ReceptionShell.js | Configurable logout path with existing fallback | Payment uses actual checkout Auth API; other consumers retain current path |
| .agents/skills/pawnest-fe/SKILL.md; pawnest-integration/SKILL.md | Payment guidance and links | Avoid fixture-as-runtime, duplicate charges and invented API assumptions |
| docs/integration/vt02-payment-learn.md | Shared Learn with definitions/examples/anti-patterns/checklist | Records all requested principles and integration limits |
| handover/payment-v1.4/ | Audit, fixture, harness, screenshots, PDF and checks | Reproducible evidence isolated from public runtime |

Routes: `index.php?trang=le-tan-tong-quan` and `index.php?trang=le-tan-pos` show the same workspace. `tab=overview` and `tab=history` preserve their previous rendering. No router or endpoint was added. The old cashier source remains for legacy consumers but is not loaded by either new workspace route. The shared Chung.js still contains legacy store/customer helpers; this component neither consumes nor writes their stored business data. No payment draft persists to storage.

Reused Inter/local Vietnamese font and ReceptionOverview shell, with Be Vietnam Pro legacy fallback; no global font replacement. The five primary menu groups stay unchanged; the existing Thanh toán sublink gets aria-current. New payment styling loads only on these routes. Six nonpayment rendered consumers (calendar, overview, services, assignment, rooms, payment history) match the captured pre-task layout/menu after whitespace normalization. The common shell/logout API behavior was not E2E-authenticated in this task.

## Implemented UI and financial presentation

- Product and appointment tabs preserve draft, method and per-tab searches. Accent-insensitive partial name/ID/variant search, formatted phone search and original-text highlighting; exact phone/ID priority; explicit selection only. Categories come from the supplied presentation data.
- Product table without images; available stock, sold-out disable, merge by row identity, quantity limit, decrement-to-zero and remove. Bill-only highlight/scroll and focus restoration.
- One booking with multiple pets, itemized grooming/lodging snapshots, charge IDs, shared room charge once, separate immutable fee presentation, remove/replace without mutation; products retained. Collapsing keeps pet totals; preview always has full charges.
- Ordered summary, optional rows only, one emphasized net due. DECIMAL strings parse into BigInt hundredths, integer operations only; source gross minus discount/prepaid must equal source due. No catalog repricing, local voucher calculation or double deduction. Prepaid label follows source; runtime no amount or label is invented.
- Voucher input retains text and reports unavailable inline. It does not apply a discount. Supplied fixture discounts represent source financial data, not validated voucher execution.
- Cash and transfer confirmation layouts. Cash accepts nonnegative whole-VND tender (schema-scale maximum 13 digits), preserves formatting/caret, shows insufficiency/change and at most three dynamic suggestions. **Confirm remains disabled.** Tender limit/rounding policy still needs business approval before writes. Opening a dialog is not financial authorization.
- F2, F4, F8 opens confirmation only, tab arrows, result arrows/Enter; native dialog plus explicit focus cycling, Escape and return focus; reduced-motion support. No shortcut records money.
- Draft preview labeled Chưa thanh toán, no invented invoice number/time/QR; shared financial data and itemization; browser print dialog via window.print(), 72mm content on 80mm paper, shell/controls excluded, black text and dashed separators. Logo reuses the current shell mark and wordmark once. Standalone approved print/monochrome asset is absent (ASSET_PENDING); no new logo was drawn.

## API/business mapping

| Business | Actual HTTP / implementation in this checkout | Result |
|---|---|---|
| Auth/session/CSRF/logout | public/api/auth.php → AuthController → TaiKhoan/Core Auth; existing P.api | REUSE; login/logout E2E NOT RUN here |
| Product catalog/category/available branch stock/prices | Bootstrap fixtures and schema only; no authoritative API/Model | BLOCKED runtime; presentation tested with separate fixture |
| Eligible booking/pets/snapshots/fees/prepaid | Relevant schema only; no lifecycle API file | BLOCKED runtime; financial/itemized presentation tested |
| Voucher validation/revalidation/usage | No HTTP implementation | BLOCKED; no fake applied state |
| POS order and cash/transfer recording | No endpoint/service in checkout; stock procedures filter online orders | BLOCKED; no writes |
| Combined checkout | Invoice/payment schema enforce one source; no atomic mixed orchestration | BLOCKED; no sequential mutations or synthetic combined document |
| Confirmed invoice/reprint/post-payment synchronization | CTHD and invoice stored procedures exist, HTTP retrieval absent | BLOCKED; draft preview/browser print only |
| QR authorized receipt lookup | No verified route/access/token mechanism | QR LOOKUP BLOCKED; no QR shown |
| Idempotency/race/reconciliation | Schema Request_Key exists, orchestration API absent | BLOCKED; UI locking is not proof |

BE/minhforFE@5874f005 described in handover/backend-connected runs in a separate isolated demo. It was not imported, modified or used as an assumed contract. Presentation mount shape is internal and is not a proposed or confirmed HTTP DTO. No PENDING policy was marked confirmed.

## Tests and evidence

[Browser results](test-results.json): **21 grouped checks PASS, 0 FAIL**, using Chrome headless, PHP CLI shell harness, fixture only. No Auth/DB bootstrap, writes, payment HTTP requests or JS exceptions. The full prompt's UI/BUS/SEC/PRINT matrix is not claimed passed: source integration/security/concurrency cases are blocked as listed below.

| Group actually executed | PASS groups | FAIL | Other state |
|---|---:|---:|---|
| Runtime/source, UI/search/catalog, stock limits, tabs/draft/booking, keyboard, cash preview, print, responsive, financial reconciliation, hostile text, decimal math and long-scroll | 21 | 0 | See individual assertions in check-ui.cjs |
| Authenticated API/financial/ACL/CSRF/race/idempotency/rollback/timeout/voucher | 0 | 0 | BLOCKED/NOT RUN; no payment API in checkout |
| Physical thermal printer/QR scan | 0 | 0 | NOT RUN / BLOCKED |
| Exact pixel comparison to payment demo | 0 | 0 | NOT RUN: no V1.4 payment reference image supplied |

Verified fixture A = **1,211,000 đ**, B = **1,182,400 đ**, C = **1,131,000 đ**; cash D **1,250,000 − 1,211,000 = 39,000 đ**. B/C inject source discounts and adjusted due; they do not prove voucher API behavior. Decimal fixture: three 0.10 values = 0.30. Shared room charge rendered once. Unknown source and inconsistent totals/branch inputs reject presentation data. This is not proof of server ACL.

Viewport checks: 1280×720, 1366×768, 1440×900, 1920×1080, 1093×614, 911×512 and mobile 390×844; no horizontal document overflow and controls reachable. 1093/911 approximate effective layout at 125%/150% on 1366, **not actual browser zoom setting tests**. Long list: 80 catalog items/20 draft lines, independent scroll and footer in view. Physical printer and full WCAG audit not tested.

Evidence (all populated screens are **test fixture presentation**, not real transactions):

- [Runtime missing-source state](runtime-unconnected.png)
- [Products](products.png), [appointments/multiple pets](appointments-multi-pet.png)
- [Voucher unavailable](voucher-unavailable.png); valid voucher state BLOCKED
- [Cash confirmation](cash-confirmation.png), [transfer confirmation](transfer-confirmation.png)
- [Receipt preview](receipt-preview.png), [80mm browser PDF](receipt-80mm.pdf)
- [Collapsed sidebar](sidebar-collapsed.png), `layout-*.png` viewport matrix
- Success modal/real receipt/valid QR screenshots absent because no backend-confirmed transaction exists.

Reproduce with the bundled Node runtime: `node handover/payment-v1.4/check-ui.cjs` (requires existing Playwright/Chrome/PHP paths), then `node handover/payment-v1.4/verify.cjs`. Tests start an ephemeral loopback server and close it afterward. PHP/JS syntax checks pass for five affected PHP/JS files, and git diff --check passes. Test harness is CLI only and never deploys fixture routes under public/.

## Freeze and remaining dependencies

[Database file hashes](verification.json) match the pre-task baseline for every file under database/. No schema/index/trigger/SP/function/migration/seed/config changed. No live DB connection or database write was made, and no test data was persisted. HEAD is unchanged. This establishes filesystem/source freeze, not a live-schema inspection.

Minh/Lương need to supply approved authoritative catalog/stock/booking billing/voucher/payment/receipt contracts, transaction ownership, retry lookup/idempotency, ACL and atomic mixed-checkout behavior. QR needs an authorized lookup contract. No new API/database change was attempted, so there is no pending permission request for an undisclosed mutation. Continue integration only after the affected contracts are approved and available in this checkout; retain the current usable visual implementation meanwhile.

Independent layout and interactions are complete for visual review against the written V1.4 specification. Real product-only/service-only/mixed payments, discounts/usage, confirmed invoices, post-payment refresh and success experience remain unimplemented until those dependencies are met.
