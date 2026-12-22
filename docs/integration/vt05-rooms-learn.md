# VT05 Phòng lưu trú V1.9 — Learn

2026-12-22 · `fe/my@acc3085` · [Audit/report/tests/screenshots](../../handover/vt05-rooms/REPORT.md).

1. Check actual environment before reusing “backend connected” claims. This checkout has Auth API only; other demo commits in earlier Learn do not establish a room API here. Keep runtime unconnected, with no fixture fallback.
2. An existing VT05 route can still load demo CRUD. Room read-only scope requires both a new view dispatch and excluding its old StaffDemo/Management/AdminConsole scripts. Leave shared route permissions unchanged.
3. Derive VT05 presentation from VT02 gallery/panel while preserving VT02 files. Scoped CSS and a narrow layout diff contain regression risk; no new shell/header/menu.
4. Count physical room IDs from the complete server-authorized branch list. Reject duplicates/mixed branches in presentation input. Client validation does not replace server ACL; the future endpoint must authorize IDs and branch from session.
5. Phong has ready/cleaning/maintenance/inactive status. Occupied requires verified CT_Dat_Phong, never absence/presence inferred from planned time. Unavailable is a display aggregate; unknown must remain unknown. No new DB statuses or checkout-soon threshold.
6. Diary must match Ma_CT_DP AND Ma_TC. History belongs to the selected room and uses completed actual times. Actual diary events do not establish planned care tasks/completion status. Preserve missing-source versus empty distinctions.
7. Test compact density with the full 18-room layout at 1366×768 and 1440×900. Keep one type image stretching over all its rows, five cards across on desktop, three card lines, and global KPIs unchanged by search/filter.
8. Preserve approved color values and report accessibility conflict: amber #B77900 is 3.65:1 against white, insufficient for small text; blue/green/red exceed 4.5:1. Await design approval to adjust amber.
9. Final 45 browser checks and syntax/route-smoke/hash checks passed on test input. Real API/ACL/E2E are BLOCKED; use UI_READY / INTEGRATION_BLOCKED, never VERIFIED. No schema/seed/Auth/business changes were made.
