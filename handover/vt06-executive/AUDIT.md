# VT06 Executive Dashboard V2.4 — audit, 22/12/2026

Branch `fe/my`, HEAD `acc30858afeb4c64d0457dd70137ee43ee288e88`. Không đổi branch/HEAD, commit, push, merge hay database. Baseline worktree đã có nhiều thay đổi: `status-before.txt`, `layout-before.diff`, `KhungVanHanh.before.txt`. Editor trong task: Codex cho phần VT06; layout sửa bằng các nhánh điều kiện VT06, giữ nội dung đã có của các role khác.

Đã đọc ba skill PawNest, ownership/handover, pending decisions, FE conventions, architecture, audit VT05 và source router/guard/layout/component/JS/SQL liên quan. Theo reference Excel hàng 56–61: Định dashboard tổng, Mỹ dashboard chi nhánh, hai FE báo cáo, Minh đối soát/báo cáo, Lương nguồn đơn/trả; review layout Mỹ + Định, quyền/nguồn Minh + Lương. Workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` không có trong checkout, nên chưa xác minh trực tiếp hàng deadline/tiêu chí. Không có tệp HTML/ảnh demo V2.4 đính kèm; triển khai theo design lock dạng văn bản được cung cấp trong phiên.

| Thành phần | Nguồn hiện có | Công thức / xử lý | Audit |
|---|---|---|---|
| Route / quyền VT06 | index.php, requireRole, currentUser | server guard role chính xác; không cấp VT05 | REUSE |
| Header / shell / logo / account / menu | KhungVanHanh, icon, ReceptionShell | shell dùng chung, CSS scope executive-page, menu mới chỉ Tổng quan | PARTIAL |
| Biểu đồ cũ | Management.js + StaffDemo, BranchReportCharts | số mẫu/storage không phải thống kê thật; không nạp trên VT06 | CONFLICT |
| Danh sách chi nhánh | Chi_Nhanh.Ma_CN, Ten_CN | prepared SELECT chỉ hai cột, sau guard VT06; preview không query | REUSE; live NOT_TESTED |
| Bộ lọc / tab / panel / export | chưa có workspace VT06 tương ứng | bốn tab; reload HTML theo filter, giữ tab; CSV tất cả trang | MISSING → UI_IMPLEMENTED |
| Kỳ / cutoff | helper VT05 có bốn kỳ; BE-TIMEZONE PENDING | helper riêng sáu kỳ, clamp tháng/năm nhuận; timezone explicit | PARTIAL; live BLOCKED |
| Doanh thu tổng | Don_Hang, Hoa_Don, Thanh_Toan, views | hàng hóa + Grooming + lưu trú hợp lệ, phân bổ giảm/hoàn, không cộng lại cọc | BLOCKED recognition/refund/voucher/cutoff |
| Giá vốn / lợi nhuận / biên gộp | CT_Don_Hang.Gia_Von_Khi_Ban; Ton_Kho.Gia_Von_Binh_Quan; thiếu cost dịch vụ | lợi nhuận = doanh thu − cost tương ứng; biên = tổng LN / tổng DT | PARTIAL nguồn cost hàng hóa; BLOCKED cost dịch vụ và đối soát |
| Đơn hàng | Don_Hang, hoàn/trả liên quan | số đơn hợp lệ theo mốc ghi nhận; không thay bằng booking count | BLOCKED tập giao dịch/trạng thái/POS |
| Thú cưng phục vụ | Dat_Lich, CT_Dat_DV, CT_Dat_Phong, CT_TC_Dat_Phong | khóa lượt/thú hoàn tất đã xác minh; không đếm service line | BLOCKED định nghĩa lượt/mốc |
| Xu hướng / so sánh CN / bảng tổng hợp | cùng projection doanh thu/cost/đơn/thú | series cùng snapshot, giờ/ngày/tháng đúng kỳ; cùng scale, hỗ trợ âm | BLOCKED nguồn; renderer UI_IMPLEMENTED |
| Grooming / lưu trú / kết hợp | booking/service/stay detail | ba nhóm đếm độc lập cần thống nhất khóa và loại trùng | BLOCKED định nghĩa và completion |
| Heatmap | thời điểm nghiệp vụ thực nhận/sử dụng | group thứ × slot từ timestamp thật; không trải tổng bằng tỷ lệ | BLOCKED timestamp / giờ hoạt động |
| Nhu cầu loại phòng | Loai_Phong, Phong, CT_Dat_Phong | lượt loại phòng / tổng lượt phòng; không phải occupancy | BLOCKED sự kiện/lượt hợp lệ; dùng danh mục thật khi nối |
| Doanh thu HH / sold / AOV / tỷ trọng | Don_Hang, CT_Don_Hang, danh mục/SKU, trả hàng | doanh thu net; sold hợp lệ; AOV = DT HH / đơn HH; tỷ trọng = DT HH / tổng DT | BLOCKED recognition/return/allocation |
| Top 6 / cơ cấu HH | CT_Don_Hang + SKU/SP/danh mục | sort theo metric hiện tại, match ID hai kỳ; tỷ trọng mẫu số toàn bộ HH | BLOCKED nguồn; renderer UI_IMPLEMENTED |
| Khách giao dịch / mới / cũ / tỷ lệ cũ | mã KH của giao dịch hợp lệ và lịch sử toàn hệ thống | first valid transaction trong kỳ = mới; đã có trước kỳ = cũ; cũ / unique KH | BLOCKED validity + lịch sử, không đếm đăng ký |
| Cơ cấu KH / tần suất / tổng hệ thống | cùng giao dịch hợp lệ | distinct KH toàn hệ thống; mỗi KH một nhóm 1/2/3/4/5+; không cộng tổng nhánh | BLOCKED nguồn; server totals không tính lại ở FE |

Không có analytics HTTP endpoint trong checkout (public/api chỉ auth.php). Không kéo endpoint từ bản demo TEMP/branch khác hoặc tự công bố DTO mới đã duyệt. Controller hiện cung cấp projection riêng cho HTML: branch directory nếu live, mọi metric chưa xác minh vẫn thiếu. Không truy vấn transaction history trong task này. Bảng có tên nhánh thật khi directory live thành công và dấu — cho metric thiếu; lỗi directory khác chưa kết nối và khác danh sách rỗng.

Điểm mở cần Minh/Lương xác nhận: BE-TIMEZONE; ghi nhận cọc/hủy/voucher/refund; giá vốn dịch vụ và phân bổ cost; số đơn/lượt thú/service/stay; giao dịch hợp lệ/first purchase và unique toàn hệ thống; nguồn read model cùng snapshot, độ chi tiết, completeness, export ACL. Việc xác minh live DB/schema/ACL dưới session thật vẫn BLOCKED. Không thay đổi policy/SQL/routine/seed/migration để lấp dữ liệu.
