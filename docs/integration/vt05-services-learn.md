# VT05 Dịch vụ V1.2 — Learn

2026-12-22 · `fe/my@acc3085` · [Audit, báo cáo và bằng chứng](../../handover/vt05-services/REPORT.md).

1. **Giữ đúng route thực tế.** Dịch vụ là `branch-dashboard&view=services`, không phải branch-services. Gate theo managementPage để không chạm Overview hoặc view materials dùng chung route; không đổi menu/route vì tên màn mới.
2. **Catalog khác lịch sử sử dụng.** Active/total lấy catalog hiện tại theo nhánh, không đổi theo kỳ. Schema có Dich_Vu_Chi_Nhanh.Dang_Mo cho Grooming, chưa chứng minh trạng thái catalog lưu trú theo nhánh. Unknown không được biến thành active/zero.
3. **Chốt grain trước aggregate.** CT_Dat_DV có Ma_CT_DV/Ma_TC/Ma_DV; count booking hoặc pet thay detail sẽ sai. PC_DV có actual finish nhưng recognition khi thiếu assignment còn cần xác nhận. Lưu trú pet-stay/room-stay/gói/ngày không tương đương.
4. **Chưa có đơn vị chung thì không cộng.** Tổng và stacked chỉ xuất hiện khi nguồn đã xác nhận commonUnit, cả hai nhóm cùng đơn vị và aggregate đủ. Trường hợp khác hiển thị từng nhóm kèm đơn vị; không cộng Grooming với ngày/phòng/gói.
5. **Kỳ lịch không phải hệ số hay last7.** Helper dùng chung có last7, không phải tuần này. FE nhận aggregate/nhãn phạm vi riêng, không tự đổi timezone/cutoff; partial period so phạm vi tương ứng cần Minh chốt trước nối thật.
6. **Scale nằm ngoài filter.** Data bar dùng max toàn nhóm/kỳ; search/filter không phóng đại thanh. Missing max không vẽ scale giả. Zero khác unknown; previous=0 cho growth —, không Infinity.
7. **Màu panel cần kiểm computed style.** Dedicated `.bs-delta.bs-positive/negative/neutral` thắng selector label/span. Tests xác nhận rgb xanh/đỏ/xám; hai cột panel giữ previous #B6C8D5 và current #286594, cùng baseline/scale, không đổi theo growth.
8. **Giá phải giữ cấu trúc nguồn.** Panel hỗ trợ nhiều dòng theo gói/điều kiện và đúng đơn vị; không quy gói giờ thành ngày hoặc dùng giá snapshot booking làm giá catalog.
9. **Chỉ đọc phải bỏ cả renderer demo trên route.** View mới không nạp StaffDemo/Management/AdminConsole, không nút mutation, không storage fallback. Không thay quyền backend; nút demo cũ bị chặn không chứng minh server đã cấp quyền thêm dịch vụ.
10. **Phân biệt UI proof và integration proof.** 90 ca UI/fixture/route-smoke PASS, 226 file source cũ không đổi hash ngoài layout. Checkout chỉ có Auth API; UI_READY / INTEGRATION_BLOCKED, không VERIFIED cho live catalog/usage/period/ACL.
11. **Ghi xung đột accessibility thay vì tự sửa palette.** Neutral #78838B đạt 3.88:1 trên trắng, cần review chữ nhỏ. Palette đã duyệt giữ nguyên; chart màu nhạt luôn có giá trị/nhãn nhưng vẫn cần review non-text contrast.
