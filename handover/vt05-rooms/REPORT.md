# VT05 — Phòng lưu trú V1.9

2026-12-22 · **UI_READY / INTEGRATION_BLOCKED**. Branch `fe/my`, HEAD `acc3085`. No commit, push, merge or branch switch. This is not VERIFIED on production data.

## Source and ownership

See [pre-implementation mapping](AUDIT.md). Read FE, Integration and Backend skills, handover/ownership/pending decisions, frontend conventions, VT02 rooms report/Learn and VT05 bookings Learn; audited current route, layout, Management demo, PhongLeTan renderer/CSS, Auth API and SQL schema. The named Excel workbook is absent; exact task row/deadline cannot be verified. Minh owns room/booking backend, Định the stay FE, Lương Auth; shared design review includes Mỹ. Codex implements this explicitly requested room task, including narrow layout dispatch. Other local changes remain intact.

## Files changed in this task

| File | Result |
|---|---|
| app/Views/layouts/KhungVanHanh.php | Dispatch existing branch-rooms route to dedicated view/assets, reuse VT05 theme and ReceptionShell; stop demo/Management/AdminConsole for this route |
| app/Views/VanHanh/PhongLuuTruChiNhanh.php | Semantic read-only mount and noscript |
| public/js/BranchRooms.js | Isolated derivative of VT02 PhongLeTan presentation; KPI/search/filter/gallery/detail states |
| public/tainguyen/BranchRooms.css | Scoped derivative of VT02 room CSS with V1.9 changes |
| docs/integration/vt05-rooms-learn.md | Source/mapping/acceptance lessons |
| handover/vt05-rooms/ | Audit, report, baseline, task-only layout diff, tests, freeze/contrast results, screenshots |

The existing dirty layout was captured before edits; [task-layout.diff](task-layout.diff) isolates this task from older work. VT02 source was reused by deriving an isolated VT05 renderer, preserving VT02 files byte-for-byte. This keeps role-specific presentation changes from affecting its consumer; future common extraction requires separate regression review.

## Reuse and mapping

Header/sidebar/menu order/title/active navigation/font remain the existing VT05 shell. Reuse ReceptionShell.js for shell behavior and existing logout Auth configuration; no room HTTP API is called or invented. No VT02 endpoint permissions were widened.

| Display | Presentation input / source requirement |
|---|---|
| Total | Unique `rooms[].id` in a complete branch list; duplicates rejected, not counted twice |
| Occupied | Verified `state=occupied`, requiring actual current CT_Dat_Phong from future adapter |
| Ready | Verified `state=ready`; never inferred from absent bookings/API errors |
| Unavailable | Sum of verified cleaning + maintenance + inactive physical rooms; display aggregate only |
| Unknown | Total remains known if complete physical list exists; state KPIs become em dash conservatively |
| Group | Explicit typeId → types[].id, not inferred from room name; types and counts dynamic |
| Card | Name/code, colored status text, optional pet names + expected checkout / next intake / cleaning start / maintenance reason |
| Diary | Current stayId AND petId; actual event time/content/staff when supplied |
| History | Selected room's completed, uncancelled actual stays, descending end time; no current-state inference |

These input fields are an internal presentation model, **not a confirmed API contract**. Schema references: Phong, Loai_Phong, CT_Dat_Phong, CT_TC_Dat_Phong, Dat_Lich, Nhat_Ky_Luu_Tru. No production query maps them yet. Accepting a branch-consistent snapshot is client validation, not authorization.

## Implemented behavior

Four global KPIs, three separators and navy accents; shared KPI/popover filter, repeat-click clear, removable filter label; accent-insensitive search across room/code/type/current pets combined with status; dynamic grouped gallery and one image/placeholder per type; footer count and color legend. Cards contain three lines with neutral border and no status dots/icons/badges. Five columns on laptop; internal gallery scrolling for larger lists.

Room cards toggle panel, switch selection, close by X/Escape; booking, diary and history replace panel body with back navigation preserving room selection. Long content scrolls internally. Full pet list stays available in panel and card context has a tooltip. Loading, unconnected, empty, no results, unknown data, offline/error/expired/forbidden and absent source states are explicit. No business action buttons or mutation requests.

## Validation

**45/45 checks PASS** in local PHP 8.2.12 + Edge headless. [Machine-readable results](test-results.json), test runner `check.cjs`. Node syntax and PHP lint PASS; scoped git diff whitespace check PASS. First test attempts exposed local XAMPP session directory access failure; the final successful server used `PAWNEST_ENV=development` and a temporary session path, without changing application/Auth config.

Screenshots contain an explicit TEST FIXTURE label when synthetic input was injected by the test runner. Test data exists only in `check.cjs`, never imported by operational assets and never used as a runtime fallback. Runtime renders em-dash KPIs and “Chưa kết nối dữ liệu phòng.”

| Evidence | Result |
|---|---|
| [Runtime, 1366×768](runtime-1366.png) | No demo room data or fake zero; no StaffDemo/Management/AdminConsole loaded |
| [Gallery, 1366×768](fixture-1366.png), [1440×900](fixture-1440.png) | 18 fixture rooms fit gallery; 5 columns, no horizontal page overflow |
| [390×844](fixture-390.png) | No horizontal page overflow; responsive reflow |
| [Detail panel](panel.png) | Selected room, navigation and close; functional tests cover toggle/switch/Escape/back |
| KPI/search/filter | Global 18/9/6/3 preserved while filtering, accent-insensitive combination, empty result, repeat clear |
| Data boundaries | Duplicate physical ID and mixed-branch input rejected; unknown differs from zero; confirmed empty list gives zero |
| Diary/history/next | Wrong stay entry excluded; actual selected-room history and next intake rendered |
| Loading/error/forbidden/expired/offline/incomplete | Em-dash KPI states, screenshots `state-*.png` |
| Regression | HTTP 200 + expected mount for VT02 rooms, VT03 care assignments, VT05 overview/employees/bookings; source hashes preserve VT02 renderer/CSS |
| Freeze | [14/14 hashes unchanged](freeze-verification.json): all database files, Auth API/Core and VT02 room JS/CSS |

Regression checks are route smoke tests, not complete operational E2E. Live server role/branch ID tampering and real room counts remain BLOCKED because no room read endpoint exists here.

## Remaining blockers / review

- Minh: supply/review existing read-only room/booking/diary/history APIs in the intended backend checkout, including complete pagination and server-derived branch scope; Lương review real role/branch/ID ACL. No new endpoint/query was added here.
- Exact unavailable aggregation/priority for conflicting live occupancy and physical status must be signed off at adapter integration. The UI supports schema cleaning, maintenance and inactive; never invents a new DB state.
- Room type image source is missing in this schema; use uniform placeholder. Cleaning start/staff, maintenance reason and planned/completed care task source are unverified; show only supplied actual information. No checkout-soon filter without approved threshold.
- **Contrast review required:** approved amber `#B77900` on white is **3.65:1**, below 4.5:1 for the small status text. Kept approved HEX unchanged per prompt; Minh/design must approve an accessible adjustment. Other approved colors: blue 5.51:1, green 4.62:1, red 4.97:1; [calculation](contrast.json).
- Excel ownership/deadline remains unverified because workbook is absent.

No database/schema/routine/seed changes, no business lifecycle changes, no permission changes, no room data created in DB, and no Git publication. Final state: **UI_READY / INTEGRATION_BLOCKED**, pending live sources/ACL and amber contrast review.
