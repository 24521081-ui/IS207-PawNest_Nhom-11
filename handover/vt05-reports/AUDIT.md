# VT05 Báo cáo V1.8 — Session A / source audit

2026-12-22 · `fe/my@acc3085`, worktree dirty từ các task trước. Codex editor task, chỉ dispatch/layout và nhãn reports hẹp; FE Mỹ/Định review, Minh báo cáo/đối soát, Lương orders/returns/Auth theo team-ownership hàng 56–61. Workbook Excel không có: chưa đối chiếu trực tiếp deadline/dòng nghiệm thu. Đọc Skill FE/Integration/BE, handover/ownership/pending decisions, Learn VT05 overview/runtime/services/goods, source SQL/views và consumers.

| Chỉ tiêu/component | Nguồn / grain / điều kiện | Đơn vị / khả dụng | Phân loại và phương án |
|---|---|---|---|
| Route/ACL/layout | branch-reports → ManagementPages/KhungVanHanh, requireRole VT05 | Server Ma_CN; live report endpoint absent | REUSE shell, giữ route/guard; branch ACL export phải test trên nguồn thật |
| Menu | MenuQuanTri có các mục khác thứ tự tám mục prompt | Không có thông tin chi nhánh route | CONFLICT; giữ shell/menu hiện có để không sửa các màn unrelated, đổi nhãn reports thành Báo cáo thống kê; ghi khác biệt |
| Revenue | Don_Hang hoàn thành/Ngay_Hoan_Thanh/Tong_Tien; Dat_Lich/CT_Dat_DV/CT_Dat_Phong/Hoa_Don/Thanh_Toan | VND, cần recognition/voucher/refund/mixed allocation | PARTIAL; vw_doanh_thu_ban_hang là sales trước refund, không nhận cash/deposit làm revenue |
| Goods cost | CT_Don_Hang.Gia_Von_Khi_Ban, So_Luong; Tra_Hang/CT_Tra_Hang | VND historical; null khác 0 | PARTIAL; source mới xác nhận có snapshot cột, không dùng Gia_Von_Binh_Quan hiện tại hay khẳng định snapshot đã đầy đủ |
| Service cost | Dinh_Muc_Vat_Tu_DV/PC_DV/Bien_Dong_TK không chứng minh total historical service cost | VND, chưa contract allocation | MISSING; không tự cost payroll/utilities hoặc formula phân bổ |
| Profit/margin/series/activities | Cùng nguồn doanh thu/cost đã đối soát, revenue-cost và profit/revenue | Signed VND / %, cùng branch/time snapshot | PARTIAL; presentation kiểm totals/time-bucket identity, âm thật; live query absent |
| Grooming use/heatmap | CT_Dat_DV Ma_CT_DV/Ma_TC/Ma_DV; PC_DV actual times | Grain/time recognition/bucketing cần chốt; 7 ngày ×6 khung prompt | PARTIAL; không double count spanning slot; heatmap chỉ render source đầy đủ đúng scope/giờ phục vụ |
| Boarding use/donut | CT_Dat_Phong + CT_TC_Dat_Phong, Loai_Phong | Room-stay/pet-stay chưa chốt | PARTIAL; types dynamic, total must match stay count, không suy occupancy |
| Occupancy | Phong/Ma_CN/status, actual stay intervals | room-time used/available chưa có operational denominator | MISSING; không chia occupied-now hoặc lượt theo room capacity |
| Service revenue/table | Same eligible completed detail grain, snapshot allocation | VND/count | PARTIAL; missing policy→unknown, không đếm booking thay lượt |
| Goods sales/rank/category/table | CT_Don_Hang + SKU→San_Pham→Danh_Muc_SP, historical cost/returns | Sold quantity ≠ unique SKU; category actual ID | PARTIAL; source aggregate before join; no fake category regrouping |
| Current stock | Ton_Kho→Kho→Ma_CN + WarehouseStatus | Current actual/reserved/available/minimum, outside historical period | REUSE classifier (40% current policy module); unknown policy remains unknown |
| Customers/new/return | Khach_Hang unique ID + branch eligible orders/bookings history | disjoint first-before/during period, definition pending | PARTIAL; totals/partition/frequency consistency checks, no customer transactions downloaded |
| Customer activity table | distinct customer per activity | Groups may overlap across activity | PARTIAL; do not sum table rows to unique global KPI |
| Export | No existing trusted analytics export endpoint found | CSV all aggregates, not page | MISSING; small UTF-8 CSV projection available only complete explicit exportAuthorized input; no endpoint invented |
| Charts | BranchAnalytics.js cumulative 2-series/fixed-3 donut; reports require interval 3-series/dynamic categories | Incompatible exact helpers | PARTIAL; reuse SVG approach/DOM/style pattern in isolated new renderer, preserve old source |
| Periods | KyBaoCaoChiNhanh today/last7/month/previousMonth | quarter/year absent, BE-TIMEZONE PENDING | PARTIAL; do not extend shared helper or invent policy; UI consumes independent period aggregate/range labels |

Planned files: new BaoCaoChiNhanh.php / BranchReports.js / BranchReportCharts.js / BranchReports.css, scoped KhungVanHanh dispatch, reports label only in ManagementPages, handover + Learn. No new library/backend/query/contract/DB/schema/seed. Session B continues UI with isolated test aggregates; Session C live report/export ACL remains BLOCKED. API in checkout public/api/auth.php only; runtime from merge/test elsewhere is not evidence for this checkout.
