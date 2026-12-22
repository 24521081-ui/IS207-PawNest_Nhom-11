# VT02 Room Monitoring — design and acceptance

Source: Minh's Room Monitoring final implementation prompt, 20/12/2026. Read the [implementation audit, screenshots and limits](../../handover/vt02-rooms/REPORT.md) before changing the workspace. Module is read-only. Its public presentation input is not a backend contract.

| Principle | Purpose and rule | Correct example | Rejected example | Acceptance |
|---|---|---|---|---|
| Reuse the shell | Preserve official source/branding and consistent context | Shared KhungVanHanh + MenuVanHanh + ReceptionOverview style | Duplicate header or a new paw/wordmark | Room/Overview/Assignment use same shell source |
| Typography hierarchy | Labels 13–14, secondary 11–12, KPI 34/400, panel 20/500 | Three lightweight summary columns | Colorful KPI cards, charts, decorative shadows | Three KPI only; hover never increases weight |
| Stable totals | Let reception inspect physical state across a branch | Filter occupied while denominator stays full branch total | Count only filtered records or hardcode 18 | KPI toggle and popover stay synchronized |
| Unknown differs from zero | Do not misrepresent failed/unconnected reads | Unconnected KPI em dash; known empty list zero | Error -> 0, ready or empty diary | List/subview loading, unknown, empty and error are distinct |
| Explicit grouping | Avoid inventing catalog relationships | Group by typeId from validated source | Derive Suite from a room name | Preserve room order and backend names; dynamic group counts |
| Asset honesty | One verified image per type | Missing image slot until approved | Same generic photo claimed to be three actual PawNest room types | ASSET_PENDING documented; no cat/dog image replacing room photo |
| Compact cards | Make 18 example rooms scannable on laptops | Name + dot/text + species count or upcoming time | Owner, phone, pet name, pet icon, money or action buttons | State visible without color; no personal identity on cards |
| State-dependent detail | Show only relevant room information | Current pets and care staff for occupied; independent cleaning task for cleaning | Previous stay staff called cleaner | Same three lookup links always present |
| Non-modal context panel | Preserve room-list context | Right panel below header, 260ms/reduced motion | Center modal, dim backdrop, details below list | Card width stable; selected card accessible by list scrolling |
| Single subview | Keep detail manageable | Diary / booking / history replaces panel content with back/close | Accordion or a second panel | Back restores correct room; header outside content scroll |
| Stay identity | Prevent cross-visit diary disclosure | Match Ma_CT_DP-derived stayId AND petId | Filter by pet alone or entire booking's Ma_DL alone | A different stay for the same pet never appears |
| Completed history only | Show actual past room use | Valid actual check-in/out, descending actual end, repeated pet visits retained | Cancelled, future or active stay included | Long list scrolls inside panel without hiding close/back |
| No implied lifecycle | Avoid unsafe business side effects | Read verified physical state, overdue text only | Arrival time makes room occupied; timer completes cleaning | No mutations, task generation, fees, release or storage fallback |
| Keyboard continuity | Preserve usable navigation during refresh | Escape closes popover first, then panel; room focus restored | Focus trap or detached focused element after update | Real buttons, accessible labels and visible focus |
| Keep dependencies visible | Finish independent FE while live source is missing | UI_IMPLEMENTED / INTEGRATION_BLOCKED report | Declare READY/APPROVED from fixtures alone | Actual endpoint + ACL/E2E + assets still required for full DoD |

Implementation: `app/Views/VanHanh/PhongLuuTru.php`, `public/js/PhongLeTan.js`, `public/tainguyen/PhongLeTan.css`. The shared layout only gates existing styles, view and title for `tab=rooms`; no menu/brand/router redesign. CSS is scoped to `#reception-rooms`. Reuse `P.img`, the existing Inter/tokens, and `P.api` when an actual read endpoint becomes available.

The fixture is under `handover/vt02-rooms/`, never loaded by the application. Screenshots of 18 rooms are presentation evidence, not live business evidence. Actual Chrome zoom 125%/150%, live session/role/branch enforcement and asynchronous network races remain unverified.
