# Rà soát nội dung VT03 và VT04 — 23/12/2026

- Branch/HEAD: `fe/my-update` / `a9ca441`; bảo toàn thay đổi có sẵn. Không commit/push.
- Phạm vi: hai tab chăm sóc; tổng quan, tồn kho, phiếu nhập, kiểm kê, biến động kho và drawer liên quan. Dùng skill Frontend; phân công tham chiếu: Định (chăm sóc), Mỹ (kho), Minh (dependency BE). Không tìm thấy workbook `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` trong workspace để đối chiếu hàng gốc.
- Bỏ giải thích kỹ thuật, nhãn thử nghiệm và tab Nháp riêng; giữ trạng thái thật trên phiếu, không đổi Nháp thành Chờ duyệt. Ghi chú thử nghiệm được lọc khi trình bày, giữ phần hướng dẫn nghiệp vụ. Việt hóa nhãn dịch vụ/vật tư; giữ mã định danh.
- Không đổi Sidebar, Headbar, App Shell, Backend, API, Database hoặc luồng ghi/phân quyền.
- PASSED: PHP lint các view kho, Node syntax check các JS liên quan, `git diff --check`.
- PASSED: trình duyệt Chrome 1440×900 trên localhost:8016, đăng nhập kho hiện hành, mở cả năm tab và drawer đại diện; giữ ba phiếu nhập Nháp đúng dữ liệu, không còn tab Nháp riêng.
- PASSED: hai tab/drawer VT03 bằng response fixture trong trình duyệt (không ghi DB); giữ hướng dẫn chăm sóc/sức khỏe, bỏ ghi chú thử nghiệm; không lỗi JavaScript trong ca kiểm này.
- NOT_TESTED: VT03 với phiên thật do tài khoản chăm sóc không đăng nhập được trên môi trường kho hiện hành; không kiểm nghiệp vụ ghi vì nhiệm vụ chỉ chỉnh nội dung. Server tạm kiểm tra đã dừng.
