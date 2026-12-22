# VT05 V1.4 — Audit bổ sung trên bản backend mới

2026-12-21. Design prompt mới áp dụng riêng VT05. Branch gốc fe/my@acc30858, runtime export merge/test@1f00e3e, các sửa nội bộ chưa commit được giữ. Owner theo team-ownership: Mỹ dashboard CN, Minh reporting/kho/dịch vụ, Lương order/refund/Auth, Định consumer shell; Excel không có để kiểm deadline trực tiếp. Codex editor theo yêu cầu Minh.

| Requirement | Existing source | Data source | Classification | Action |
|---|---|---|---|---|
| Layout 3 tầng / palette | TongQuanChiNhanh.php / BranchOverview.css | Presentation | PARTIAL | Compact khoảng trắng để vừa laptop, không scale chữ/cắt dữ liệu |
| Header/sidebar | KhungNoiBoMoi + RefinedMenuQuanTri | Identity Ma_CN + session | REUSE | Giữ component và navigation; tên CN lấy bản ghi Chi_Nhanh, không map demo |
| Role/branch | public/index.php exact guard; XacThuc | VT05 session | REUSE | Không nhận ma_cn từ GET để tổng hợp |
| Doanh thu thuần | BaoCaoBanHang / ThongKeBanHang | Doanh số trước hoàn, thu ròng theo từng nguồn | BLOCKED | Không dùng thay revenue; không vẽ line/donut doanh số khác nghĩa |
| Lợi nhuận | giá vốn hàng snapshot / missing service cost | CT_Don_Hang.Gia_Von_Khi_Ban | BLOCKED | Không suy cost dịch vụ, giữ — |
| Đơn hàng | BaoCaoBanHang.banHang | Don_Hang Hoàn Thành + Ngay_Hoan_Thanh, gồm POS/online | REUSE | Aggregate trực tiếp cùng công thức trong read transaction của View; khoảng half-open chính xác |
| Timezone/cutoff | API dat-lich.php, service-lifecycle.md | Asia/Ho_Chi_Minh, DATETIME local +07 | PARTIAL | Kiểm offset DB trước read; cùng reference cho mọi kỳ. Reuse KyBaoCaoChiNhanh |
| Lượt thú hoàn thành | Booking header / detail | Không có completion timestamp ổn định cấp booking/pet | BLOCKED | Không dùng Ngay_Cap_Nhat làm completion |
| Phiếu nhập / kiểm kê | DieuPhoiKho / VanHanhKho | Nháp/Đã Duyệt/Đã Hủy | CONFLICT | Không coi Nháp là Chờ duyệt; chờ policy, không count giả |
| Quá giờ | Service planned MIN union | Planned intake có; completeness actual reception chưa có aggregate contract | BLOCKED | Không tải toàn lịch sử về FE để tự count |
| Tồn thấp | vw_canh_bao_ton_kho | SL_Kha_Dung <= Dinh_Muc_Ton_Toi_Thieu | REUSE | Aggregate distinct SKU cùng snapshot, chi tiết lấy API hiện có khi mở panel |
| Room snapshot | lifecycle phong / CT_Dat_Phong | actual arrival/departure + physical enum | REUSE | Group từng phòng, không count thú; unknown physical states giữ partial |
| Grooming hôm nay | CT_Dat_DV statuses | Đề xuất grouping per booking/pet chưa xác nhận thống nhất trường hợp qua ngày | BLOCKED | Giữ ba trạng thái unavailable, không suy policy mới |
| Staff workload | PC_DV/PC_Luu_Tru | Thiếu ca/swap và duration cleaning/stay | BLOCKED | Giữ —, không giả 8h hoặc tỷ lệ phân rã |
| API mới | Không có aggregate đầy đủ V1.4 | Current approved APIs | MISSING | Không tạo endpoint. Server View read projection nội bộ chỉ cho phần đã xác minh, không đổi contract HTTP |
| Tương tác biểu đồ | Sample demo có renderer riêng | Không có revenue live hợp lệ | PARTIAL | Bổ sung renderer thuần, test bằng harness riêng; không đưa fixture vào route vận hành |

Trước sửa đã đọc 3 Skill, Learn/checkpoint VT05 cũ, runtime routes/layout/helper, SQL/Controller/Service reporting/kho, pending decisions và file prompt mới. Query read projection bổ sung không thay API hoặc policy: cùng WHERE Hoàn Thành/Ngay_Hoan_Thanh của source hiện có, chỉ đưa vào nội bộ View. Freeze đợt này: không POST nghiệp vụ, seed/reset, SQL ghi hay schema change. Bài test mutation ở checkpoint fullstack trước không chạy lại cho đợt VT05 này.
