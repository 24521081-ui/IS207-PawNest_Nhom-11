# VT05 Hàng hóa V1.7 — Learn

2026-12-22 · `fe/my@acc3085` · [Audit/report/tests/screenshots](../../handover/vt05-goods/REPORT.md).

1. **Một workspace, giữ route cũ.** Entry products là Hàng hóa; inventory/approvals mở tab tương ứng. Gate theo managementPage trước đổi active về products; không ảnh hưởng overview/services/materials dùng chung route.
2. **UI chỉ đọc cần bỏ renderer demo.** Ngừng StaffDemo/Management/AdminConsole trên workspace thay vì chỉ giấu nút; giữ nguyên code demo và quyền backend của phân hệ khác.
3. **Tồn kho reuse classifier.** WarehouseStatus là nguồn logic presentation của VT04: quantity scaled BigInt, actual/reserved/available nhất quán, min/140% boundary. Không tạo rule 130% riêng. Policy thiếu/invalid → unknown, không safe. Live signoff khác với reuse code.
4. **Pending không đồng nghĩa draft.** Phieu_NH/Phieu_Kiem_Ke có Nháp/Đã Duyệt/Đã Hủy; không tự dịch Nháp thành Chờ duyệt hoặc Đã Hủy thành Từ chối. Issue movement không phải phiếu xuất approval.
5. **Không mô phỏng mutation.** Giao diện confirm/reject có thể review độc lập nhưng submit cuối bị chặn khi thiếu API. Không update tồn/status browser, không fake success. Transaction/ACL/replay/concurrency là gate server chưa test.
6. **Supplier có hai quan hệ riêng.** Assignment supplier hiện tại của SKU khác Nha_Cung_Cap trên chứng từ nhập. Internal transfer không ép supplier. Không suy từ brand hay gán NV kho cố định nếu thiếu policy contact.
7. **Snapshot kiểm kê khác tồn live.** Dùng book/actual trong dòng phiếu, tính signed scaled BigInt; test −0,125 / +0,1 / 0. Không lấy available hiện tại thay book snapshot, không cộng khác đơn vị.
8. **KPI và pending count khác scope page.** KPI theo complete set kỳ/stock; pending tab count branch-wide do nguồn cung cấp, không suy page/kỳ. Source chưa đủ giữ —; confirmed [] mới 0.
9. **Paging theo chiều cao.** Một table header/body, scroll nội bộ, footer ngoài scroll; page size đo viewport, không cố định bảy. Kiểm tất cả ba tab visible và period picker căn phải, tách update label stock để không đẩy dropdown.
10. **Chỉ mốc timeline actual.** Ngay_Cap_Nhat không chứng minh từng transition. Chỉ render mốc có nguồn; không tự tạo event/actor/time.
11. **89 ca UI PASS không bằng E2E.** Test fixture tách handover, hash 228 file giữ nguyên ngoài hai shared edits. Không có API goods trong checkout, live ACL/dữ liệu/approve/reject/concurrency BLOCKED. Trạng thái IMPLEMENTED UI / BLOCKED; không VERIFIED toàn module.
