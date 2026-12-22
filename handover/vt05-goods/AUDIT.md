# VT05 Hàng hóa V1.7 — audit trước triển khai

2026-12-22 · `fe/my@acc3085`, workspace đã dirty. Đọc Skill FE/Integration/BE, ownership, handover, pending decisions, Learn VT04 inventory/receipts/stocktake và source VT05 trước. Excel BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx vắng mặt; không xác minh trực tiếp dòng/deadline. Reference dẫn Mỹ FE hàng hóa/kho; Minh BE tồn/chứng từ, Lương đơn hàng/SKU/Auth (hàng 13–20,21–24,29–31,35,37–42,48–51). Codex editor task và các dispatch/menu label hẹp được yêu cầu; owner review.

| Thành phần | Source thực tế | Khả năng tái sử dụng | Phương án |
|---|---|---|---|
| Danh sách đơn | Don_Hang, CT_Don_Hang; Management/StaffDemo | PARTIAL | UI mới chỉ đọc; API orders absent |
| Chi tiết/timeline đơn | Don_Hang.Ngay_Tao/Ngay_Hoan_Thanh/Ngay_Cap_Nhat | PARTIAL | Chỉ mốc actual nguồn cấp; updatedAt không phải lịch sử các trạng thái |
| Tồn kho chi nhánh | Kho→Ma_CN, Ton_Kho theo Ma_Kho/Ma_SKU | PARTIAL | Chờ read endpoint scope branch và quy tắc multi-warehouse/SKU |
| Giữ chỗ/khả dụng | SL_Giu_Cho; SL_Kha_Dung generated actual-reserved; routine hold/release | REUSE | Giữ giá trị authoritative; WarehouseStatus kiểm nhất quán, không sửa số liệu |
| Định mức/phân loại | Dinh_Muc_Ton_Toi_Thieu; WarehouseStatus.js | REUSE | Module VT04 dùng biên <=minimum / <=140% / >140%, DECIMAL BigInt; không tự áp 130%. Live policy signoff vẫn cần đối chiếu |
| Nhà cung cấp SKU | Không có bảng/quan hệ assignment trong schema đã kiểm | MISSING | Không suy từ brand; hiển thị missing nguồn, không supplier picker |
| Nhân viên kho liên hệ | Nhan_Vien/role/branch có; không có per-SKU contact policy | PARTIAL | Chỉ render contact được nguồn xác định và đúng branch |
| Phiếu nhập | Phieu_NH, CT_PNH; Nha_Cung_Cap text trên chứng từ | PARTIAL | Hiện supplier chứng từ, không lấy supplier hiện tại SKU; nội bộ không ép supplier |
| Phiếu xuất | sp_xuat_kho_don_hang/Bien_Dong_TK không phải phiếu xuất tổng quát | MISSING | Không bịa bảng/endpoint hoặc biến movement thành issue approval |
| Kiểm kê | Phieu_Kiem_Ke, CT_Kiem_Ke(SL_He_Thong,SL_Thuc_Te,Ma_BD_Cuoi) | PARTIAL | Dùng snapshot dòng phiếu để tính lệch chính xác, không dùng tồn hiện tại |
| Phê duyệt | sp_xac_nhan_nhap_kho / sp_xac_nhan_kiem_ke; chỉ Auth API | CONFLICT | Routines không phải HTTP API; chưa ACL/idempotency transaction endpoint. Không gọi trực tiếp |
| Từ chối | Phieu_NH/Phieu_Kiem_Ke chỉ Nháp/Đã Duyệt/Đã Hủy | CONFLICT | Không map Đã Hủy→Từ chối; không thêm cột/status/lý do giả |
| Component UI | VT05 shell, BranchOverview/Employees styles, ReceptionShell, WarehouseStatus | REUSE | Ba tab + KPI/filter/table/paging/panel; dùng source.paths icon hiện có |

Quyết định route: giữ URL có sẵn `branch-dashboard&view=products` làm entry Hàng hóa; đổi đúng label Sản phẩm→Hàng hóa theo prompt. Alias `view=inventory`, `branch-approvals` mở cùng workspace ở tab tương ứng, giữ các liên kết/menu khác và guard router. Chỉ active Hàng hóa trong workspace, không tái thiết kế sidebar. Ngừng renderer demo/storage trên ba entry này. Không sửa source Management/StaffDemo hay permissions.

Phần độc lập được làm: UI/validation, detail theo nguồn presentation, luồng xác nhận/lý do có nút gửi cuối bị chặn rõ khi thiếu API. Không có live binding, mutation, optimistic update, receipt giả hoặc query mới. Pending tab count chỉ dùng tổng branch-wide nguồn cấp, không suy từ page/kỳ hiện tại. Periods dùng snapshot nguồn có nhãn/range xác thực; inventory độc lập thời gian. Freeze toàn bộ DB/Auth/BE. Grain, scope, policy thời gian và API approval/rejection là blocker Minh/Lương cần chốt.
