# VT02–VT06 — Khung cũ, nội dung mới

22/12/2026 · `fe/my@acc3085` + local changes · [Báo cáo và kiểm thử](../../handover/shell-integration/REPORT.md).

1. Yêu cầu mới ưu tiên chrome cũ thay shell riêng của từng thiết kế. Dùng lại Header/account/branch/logo/role card/Footer, nhưng giữ các nhánh dispatch View mới. Không quay lại toàn bộ layout commit cũ vì sẽ mất local integrations.
2. CSS workspace có selector body/Sidebar/Header rất mạnh. Một file chrome nạp cuối, chỉ scope shell ở body.staff-body, giữ màu/kích thước cũ mà không sửa hàng loạt CSS nội dung. Không nạp stylesheet này vào storefront/VT01.
3. Sidebar union phải phân biệt cùng chức năng với cùng route: products/inventory/approvals VT05 là chức năng khác ở các tab cùng workspace; overview và alias report mới là cùng đích canonical. Giữ legacy materials/donations/outbound/orders khi chưa có replacement.
4. staffUrl kế thừa query hiện tại; không reset view/id/filter khi tạo link Sidebar làm Tổng quan trỏ nhầm workspace đang xem. Clear params riêng cho menu, không đổi helper dùng bởi chi tiết nghiệp vụ khác.
5. Renderer Management tiêu thụ data-management của mục active. Bảo toàn managementPage key hiện hữu cho các route fallback; menu label mới không được tự đổi logic renderer.
6. Khung cũ responsive breakpoint900 khác một số script mới breakpoint760. Cho chrome một capture owner để click không chạy hai handler hoặc đổi collapse state sai. Không chạm handler nghiệp vụ/Backend.
7. Kiểm bằng browser: một Header/Sidebar/Footer, logo cũ, active đúng một mục, URL không trùng, click từng menu và tab nội dung, mobile/Escape, console, overflow. PHP render smoke một mình không tìm được lỗi query kế thừa.
8. Kiểm hash trước/sau phân biệt local work từ trước với task mới; không lấy git diff HEAD toàn layout làm diff riêng task. Auth/API/SQL/customer giữ nguyên; kết quả browser preview không chứng minh backend E2E.
