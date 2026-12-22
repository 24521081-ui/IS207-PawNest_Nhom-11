# VT05 Thông tin chi nhánh V1.3 — Learn

2026-12-22 · fe/my@acc3085 · [Audit/report/tests](../../handover/vt05-branch-info/REPORT.md).

1. **Branch-info không là personal profile.** Thêm route whitelist đúng VT05; giữ branch-profile. Menu tám mục là yêu cầu rõ task này; legacy route lookup giữ các entry cũ hoạt động, không xóa permissions.
2. **Ngày tạo khác ngày hoạt động.** Chi_Nhanh có contact/status/address, chưa openingDate/hours. Missing giữ missing; không mặc định giờ08–20 hoặc map Ngay_Tao thành opening date.
3. **Lịch nhóm theo schedule, không lặp7 dòng.** Group cùng giờ/ngày nghỉ, compress contiguous days; nonconsecutive days không dựng range. Hours không quyết định branch activity status, care/stay service availability riêng.
4. **Logged-in user không mặc định manager.** Role/branch chưa chứng minh unique assignment. Source managers missing/empty/multiple có state riêng; không chọn người đầu tiên hoặc lấy profile demo.
5. **Grooming positions là tài nguyên vật lý.** Không count staff/bookings/slot capacity thành số vị trí. Schema không có nguồn thì —, cần owner chọn trường thực tế thay thế.
6. **Warehouse relation không là contact policy.** Kho.Ma_CN UNIQUE có nguồn code/name; Nhan_Vien.Ma_CN chưa là Ma_Kho assignment. Chỉ show staff nguồn xác minh đúng branch, không gán perSKU.
7. **Facility counters thuần catalog.** Rooms unique physical list phải group/sum nhất quán module rooms, không occupancy/use share. Panel chỉ grouped catalog; warehouse panel chỉ info/contact, không operations.
8. **Căn hàng bằng layout.** Three equal flex columns với details flex1 và link inline-flex chevron. Shared h2 specificity từng gây section title sai size; scope `.bi-workspace .bi-section-title`. Viewport720 cần spacing compact, không font nhỏ quá mức.
9. **Copy là thao tác thật có fallback.** Clipboard API nếu available, full payload, denied báo status; absent API không nút giả. Test stub kiểm payload/error khác OS clipboard E2E.
10. **Fixture proof khác live proof.** 76 UI/route checks PASS, 234 file source cũ giữ hash ngoài3 shared edits; runtime no fixture. Live source/assignment/ACL blocked, UI_IMPLEMENTED / LIVE_DATA_BLOCKED, không VERIFIED toàn module. Không DB change/Git publication.
