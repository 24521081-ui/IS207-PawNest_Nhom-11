# VT04 Inventory V1.2 — 21/12/2026

Frontend + Integration reused. Presentation implemented; live integration BLOCKED.

Action statuses describe intervention: SAFE, WATCH, NEED_REPLENISHMENT. A zero available quantity has one status regardless of physical stock; explain the cause in detail. A replenishment signal never creates a receipt or changes quantities.

WarehouseStatus.js owns the 40% policy for inventory, overview, chart and filtering. DECIMAL(16,3) values use scaled BigInt comparisons at the 140% boundary. Validate null, negative, over-reserved, inconsistent quantities and missing unit before classification. Never recalculate an authoritative available quantity to repair an error. Duplicate SKU identities are reported separately.

Fixture counts must derive from the full fixture inventory, never the preview rows. The preview limit adapts to viewport; global filtering/sorting precede pagination. Selection survives paging/sort/panels and clears when search/category/status changes. Header checkbox selects only the current page.

Preview is gated by server adminPreview. Missing API is not an empty inventory or zero stock. No browser storage fallback. The UI model is presentation input, not an approved API DTO. Read-only preview context is not a receipt handoff contract.

Branch security must be established by the eventual server endpoint; menu/preview tests cannot prove authorization. Do not fetch all production data merely to support local filtering: confirm server filtering, counts, sorting, pagination and snapshot semantics before live integration. Pending: supplier assignment, SKU-scoped histories, receipt context and refresh. Database Freeze remains in effect.
