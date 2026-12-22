# VT05 Báo cáo thống kê V1.8 — Learn

2026-12-22 · `fe/my@acc3085` · [Audit/report/tests/screenshots/CSV](../../handover/vt05-reports/REPORT.md).

1. **Audit theo đúng checkout.** Auth là API HTTP duy nhất ở đây. TongQuanChiNhanh là projection nội bộ partial, không tự thành report API; runtime khác trong Learn không chứng minh endpoint hiện tại.
2. **Historical cost có nguồn nhưng chưa đủ chứng minh.** CT_Don_Hang.Gia_Von_Khi_Ban tồn tại; nhận định “không có snapshot cost” cũ cần sửa theo schema cụ thể. Cột nullable/returns/recognition chưa đối soát thì không fill cost bằng current average. Service cost không tự phân bổ.
3. **Một bộ aggregate cho mọi view.** Interval totals = activity totals, goods = business goods, service rows = grooming uses/revenue, room shares = boarding total. Nếu dữ liệu đồng thời có nhưng không khớp, chặn snapshot thay vì vẽ số mâu thuẫn. Missing không đồng nghĩa zero.
4. **Money != cash/deposit, gross != net profit.** Revenue/cost cần recognition/voucher/refund/allocation rõ. Profit=revenue-cost; margin positive revenue denominator. Ratio growth dùng điểm %, ordinary growth previous0/null → —; cost change neutral.
5. **Signed charts chung thang.** Straight three-series line min/max bao gồm âm; stacked profit âm về trái zero, cost dương bên phải, không normalize100%. Chart labels có đơn vị và tooltip keyboard, không bóp méo loss thành segment dương.
6. **Heatmap grain phải count once.** 7 ngày×6 khung, giữ năm màu FINAL. Source xác nhận slot/grain/giờ phục vụ; không repeat cùng detail nếu kéo dài nhiều slot. Matrix sum grooming KPI.
7. **Room shares không là occupancy.** Donut dùng type actual IDs và use counts; occupancy dùng room-time used/available từ source đủ. Denominator thiếu/0 unknown, không occupied-now thay period.
8. **Dynamic categories giữ identity.** Màu hash ID ổn định qua kỳ, không hardcode Cozy/Nest/Suite hay invent category Chăm sóc. Legend scroll khi dài, không gộp/bỏ category. Zero/negative values không tạo fake donut.
9. **Top5 và stock tách nghĩa.** Rank theo quantity hoặc revenue, chung max/leader blues; sold quantity khác SKU count. Current stock không nhân theo kỳ; reuse WarehouseStatus policy và không low-sales→stagnant inference.
10. **Khách hàng là unique source aggregate.** New/returning disjoint, frequency bucket sum total. Activity overlaps không được sum thành global. First eligible branch transaction/frequency grain cần BE policy, không chứng minh bằng client totals.
11. **CSV dùng cùng dataset, không chỉ page.** UTF8 BOM, quote escaped, formula-safe text, branch/tab/period/range/units + all table/chart aggregates. Chỉ ready/complete/source-authorized model; client flag không là ACL. Real export server scope còn BLOCKED.
12. **Không sửa shell ngoài phạm vi.** Giữ route branch-reports/VT05 guard, không load demo scripts. Shared sidebar khác order prompt ghi CONFLICT, không reorder/xóa các entry của các màn hoàn thiện để làm đẹp screenshot.
13. **Bằng chứng đúng phạm vi.** 117 UI/fixture/download/route checks PASS và 231 source files nguyên hash ngoài hai shared edits. Chưa live data/ACL/E2E; UI_IMPLEMENTED / LIVE_INTEGRATION_BLOCKED, không VERIFIED toàn module. Không DB change/dependency install/Git publication.
