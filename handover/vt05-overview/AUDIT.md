# VT05 V1.4 — Audit trước triển khai

2026-12-21. Branch `fe/my`, HEAD `acc30858afeb4c64d0457dd70137ee43ee288e88`.
Working tree có sẵn 24 tracked file thay đổi và nhiều file mới; giữ nguyên. Baseline: status-before.txt, layout-before.diff, database-before.json.

Phạm vi: Tổng quan VT05; editor Codex theo task Minh giao. Theo team-ownership hàng 56–61: Mỹ dashboard CN, Định dashboard tổng, Minh báo cáo/đối soát, Lương đơn/trả. Workbook BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx không có trong checkout: chưa đối chiếu trực tiếp deadline/tiêu chí từng ô. Review shell Mỹ + Định; API/branch Minh + Lương.

| Requirement | Existing source | Data source | Classification | Action |
|---|---|---|---|---|
| Route/role/branch | public/index.php branch-dashboard | requireRole VT05 + user.Ma_CN | REUSE | Giữ guard; VT06 không tự có quyền |
| Header/sidebar | KhungVanHanh.php, MenuQuanTri.php, ManagementPages.php | session + branchNames map | PARTIAL | Giữ component; tên nhánh hiện là map hardcode, không coi là nguồn xác thực |
| 3 tầng/4 KPI | Management.js branchDashboard | StaffDemo/storage | CONFLICT | Bypass demo trên riêng dashboard; view mới |
| Doanh thu thuần | vw_doanh_thu_ban_hang | Don_Hang Hoàn Thành/Tong_Tien | BLOCKED | View là doanh số trước hoàn tiền, không đủ doanh thu thuần mọi nguồn |
| Thực thu/cọc | vw_tong_hop_hoa_don | Thanh_Toan thành công | PARTIAL | Không thay thực thu cho doanh thu; chờ chính sách recognition |
| Lợi nhuận gộp | vw_bien_loi_nhuan_sku | Gia_Von_Binh_Quan hiện tại | BLOCKED | —; không suy lịch sử; không mở rộng giá vốn |
| Đơn hàng | Don_Hang / vw_doanh_thu_ban_hang | Hoàn Thành + Ngay_Hoan_Thanh | PARTIAL | Candidate tập trạng thái: Hoàn Thành, chưa có API/đối soát POS/return |
| Lượt thú phục vụ | Dat_Lich, CT_Dat_DV, CT_Dat_Phong, CT_TC_Dat_Phong | Booking/pet identity | BLOCKED | Chờ tập completion đã xác minh; không count service lines |
| Lũy kế / donut | Không có analytics endpoint | Cùng nguồn doanh thu cần duyệt | MISSING | UI thiếu dữ liệu; không sinh chuỗi mẫu trong runtime |
| Phiếu nhập/kiểm kê | Phieu_NH / Phieu_Kiem_Ke | Nháp/Đã Duyệt/Đã Hủy | CONFLICT | Không map Nháp sang Chờ duyệt; chờ lifecycle/API |
| Lịch quá giờ | VT02 ReceptionCalendar / Lifecycle ở bản demo riêng | Checkout hiện không có lifecycle endpoint | BLOCKED | Không lấy lịch storage; không tự grace period |
| SKU dưới định mức | vw_canh_bao_ton_kho, WarehouseStatus.js | SL_Kha_Dung <= Dinh_Muc_Ton_Toi_Thieu | PARTIAL | Reuse policy; cần aggregate/list scope VT05, dedup SKU |
| Grooming hôm nay | VT03 AdminConsole; VT02 room/calendar Learn | Demo không phải nguồn live | BLOCKED | Chờ booking/pet grouping và states loại trừ |
| Phòng hiện tại | vw_thu_cung_dang_luu_tru, ReceptionRoomData.js | CT_Dat_Phong/Phong | PARTIAL | Cần snapshot distinct room + mẫu số bảo trì đã duyệt |
| Khối lượng | PC_DV; assignment Learn | Chưa có nguồn ca/cleaning duration đủ | BLOCKED | Không hardcode 8h hoặc chia thời lượng giả |
| Kỳ/cutoff/timezone | pending-decisions BE-TIMEZONE | Chưa cấu hình business timezone đã xác minh | BLOCKED | UI đổi kỳ đồng bộ trạng thái; helper server test riêng timezone explicit, không nhận làm policy live |
| Endpoint | public/api/auth.php | Auth only | REUSE | Không tạo analytics API; không request endpoint suy đoán |
| VT02/03/04 | Existing workspaces | Bản connected tại TEMP khác checkout | REUSE | Không sửa source các màn; không kéo backend khác branch vào |

Đã đọc AGENTS, ba Skill, frontend conventions, pending decisions, handover, VT02 backend-connected report và source consumer layout. Bản demo riêng `BE/minhforFE@5874f005` không chứng minh checkout có API VT05. Không truy vấn/ghi DB; schema audit chỉ trên SQL source. Không có snapshot transaction live được chứng minh.

Đề xuất chưa duyệt: một read model tổng hợp server-scoped, input period enum + cùng reference timestamp; output status riêng từng metric, current/previous ranges half-open, KPI/series/composition cùng snapshot; operational snapshot độc lập kỳ; panel lazy/paged với object ID kiểm scope server. Không đặt tên URL hoặc triển khai contract. Minh/Lương cần duyệt recognition/refund/voucher/allocation/timezone/ACL trước tích hợp.
