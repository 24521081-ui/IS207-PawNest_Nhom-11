# Bàn giao khôi phục PA3-B / S2

24/12/2026 · merge/desktop_final_v2 · 0eff2c5ae13e7054959d1427eb8bd7de3d2ce70f. Không commit, push, reset, revert, xóa staging hay backup. Đầu phiên có 57 M, 7 D, 15 untracked, cả UI/CSS. Giữ thay đổi có sẵn. Phần Master Prompt cuối tệp recovery chỉ là placeholder. Theo các quyết định trong phần 4 của recovery.

## 20h35 +07 · khôi phục

MySQL 8.4.11, scheduler ON. PDO mặc định paw_nest (54 bảng). Script fullstack chọn pn_s2 (52), không đổi cấu hình. Cũng có pn_restore_241226, pn_baseline, pn_pa3b, pn_clean, pn_check và pn_demo_install. Bản cũ và generator trong %TEMP%\PawNest-PA3B-241226 (baseline.sql, restore.sql, gen.php, seed2.php, tests2.php, audit.log). Chưa chạy migration, chưa ghi DB. Mới thêm file này.

| Checkpoint | Trạng thái tiếp nhận | Bằng chứng | Thiếu |
|---|---|---|---|
| Backup and Baseline | IMPLEMENTED_NOT_VERIFIED | dump và schema phục hồi | checksum |
| Database PA3-B | IMPLEMENTED_NOT_VERIFIED | 52 bảng pn_s2 | so DDL |
| SQL Objects Synchronization | IN_PROGRESS | 02–06, 10 view | so SHOW CREATE |
| Backend Reintegration | IN_PROGRESS | diff app và API | hồi quy |
| Product Catalog Final | IMPLEMENTED_NOT_VERIFIED | 07, PRODUCT_CATALOG_FINAL | đối chiếu nguồn |
| Sample Data S2 | IMPLEMENTED_NOT_VERIFIED | 08, pn_s2 | 09 và số dòng |
| Mirrored TEST/DEMO | IN_PROGRESS | chuan-bi-s2.php | so ca, mốc thật |
| Legacy Sample Cleanup | IN_PROGRESS | 7 file D | rà dependency |
| End-to-End Verification | IN_PROGRESS | log cũ ở TEMP | xác nhận độc lập |
| Clean Installation | IMPLEMENTED_NOT_VERIFIED | pn_demo_install | kiểm bằng bộ hiện tại |
| Final Reporting | IN_PROGRESS | 3 bảng tổng hợp | báo cáo cuối |

Tiếp theo kiểm 09_Verify_Data.sql chỉ đọc trên pn_s2, so backup và staging. Chỉ cài kiểm thử bằng php scripts/cai-dat-s2.php với tên pn_ mới. Tuyệt đối không nạp lại 07/08, 00 hoặc migration cũ vào schema có dữ liệu. Bộ 08 là snapshot một lần. Giữ PA3-B 52 bảng, Ca_Lam duy nhất, 29 nhân viên, 24 SP / 44 SKU / 4 kho, S2 tháng 7–12, lịch tới 31/12. Không ghi sự kiện tương lai. CN01 TEST 24/12, CN02 DEMO 25/12 10h40, không reset chéo. Không đổi UI/KPI.

## 20h39 +07 · trước kiểm tra cài sạch

Đã kiểm 54/54 checksum paw_nest và pn_restore_241226, restore.sql đúng phép đổi schema và tắt event trong baseline.sql. Preflight chỉ đọc có 8 phiếu nhiều nhãn, không nâng cấp tại chỗ. pn_s2 79.689 dòng, khớp 52/52 bảng trong overview, 31/31 mục 09 bằng 0, hash đúng 29/29. 07 đối chiếu mã, giá, quy cách trên nguồn D:/08_Sample_Data_v3.sql. DDL khớp pn_demo_install trước sửa. Không chạy gen.php hoặc seed2.php vì ghi đè toàn bộ 08. Chưa ghi DB. Tiếp theo sao lưu pn_s2 ở %TEMP%/PawNest-Recovery-241226, đo view chậm, thử 05/09 trên schema mới bằng php scripts/cai-dat-s2.php pn_recovery_241226. Chỉ đồng bộ view sau khi so đủ 7.047 hóa đơn. Không đổi KPI.

## 20h42 +07 · kiểm tra trên bản cài riêng

Đã lưu %TEMP%/PawNest-Recovery-241226/pn_s2_before.sql (12.123.909 byte). scripts/cai-dat-s2.php pn_recovery_241226 chạy 39,169 s, 35/35 mục của 09_Verify_Data.sql bằng 0. Chuẩn bị 2 chi nhánh trên bản riêng. View 05 với hai truy vấn con vẫn quét lặp nên thay bằng hai nhóm theo khóa nguồn. Truy vấn mới 0,247 s khớp hash 7.047 dòng cũ (112,769 s). Đã siết scripts/chuan-bi-s2.php về mã chi tiết, nhiệm vụ trùng và G2 quá giờ. Tiếp theo thử lại lệnh chuẩn bị trên pn_recovery_241226, so SHOW CREATE, kiểm 09 và HTTP. Chưa thay pn_s2.

## 20h44 +07 · đồng bộ và trước HTTP

pn_recovery_241226 và pn_s2 cùng đạt 35/35, SHA-256 checksum 52 bảng thử không đổi khi chuẩn bị lần hai. Đã áp dụng đúng CREATE OR REPLACE VIEW vw_tong_hop_hoa_don trên cả hai, không nạp lại 05 toàn bộ. Trên pn_s2 checksum dữ liệu trước/sau bằng nhau, kết quả view 0,304 s, hash giữ nguyên. 109 SHOW CREATE khớp sau chuẩn hóa. Bản cũ ở %TEMP%/PawNest-Recovery-241226/before-view.sql. Ca 26/12 có cặp đổi ở cả hai CN. HTTP tiếp theo qua runner.php ở thư mục Recovery, chỉ ghi pn_recovery_241226. Không chạy lại nhóm ghi khi đã có giao dịch.

## 20h46 +07 · API và đối soát

E2E bằng PHP cURL trên 127.0.0.1:8217, tiến trình thử đã đóng, log test.log, test2.log, test3.log, http.log trong %TEMP%/PawNest-Recovery-241226. Đăng nhập 29 NV và 4 khách. Đã thử CN01 DL8101/8140, DL8249–51 là lịch mới của CN01, DH3366/3367, TH0068, KK0012/13 và PNTEST01. Mã các ca cố định không được chạy ghi lại. CN02 giữ hash 9f98aad58a53440041aa810963a9458d57976a657253c86b7b33100866a2130b trên 15 truy vấn. 35/35 sau ghi và trên pn_s2. Tiếp theo kiểm tra ca theo mốc thật, clean install cuối với view mới, README và báo cáo. Cấm đổi giờ và tự hoàn tất CN02 trước 10h40.

## 20h48 +07 · trước cài sạch cuối

Thêm scripts/kiem-tra-ca-s2.php chỉ đọc. php scripts/kiem-tra-ca-s2.php pn_s2 CN01 và CN02 đều 20/20 theo giờ hiện tại. G2 chưa bắt đầu. Đã lưu bản TEN_NHAN_VIEN_MAU.sql trong thư mục Recovery rồi bỏ khỏi database/samples sau rà dependency. Chỉ còn liên kết lịch sử trong spec và manifest. Tiếp tục php scripts/cai-dat-s2.php pn_verify_241226 trên tên mới để xác minh 05 cuối, không nhập đè bản trước. Kết quả install.log trong thư mục Recovery.

## 20h50 +07 · bộ cài cuối

pn_verify_241226 đạt 35/35 trước và sau chuẩn bị, 30,671 s, 79.502 dòng ban đầu, 79.689 sau chuẩn bị. pn_demo_install bên Astra đã có một dòng AUDIT thử nên không dùng làm baseline. Cài mới khớp 109 SHOW CREATE và số dòng từng bảng của pn_s2 sau hai lần chuẩn bị. Hash checksum không đổi 6bbd1cd913100be640f26d5d85da5ba10779fc15cdd12b5a5e48fb130c9e057f. Tiếp theo smoke Chrome 6 vai trò chỉ trên bản riêng pn_verify_241226, lint và báo cáo.

## 20h58 +07 · Chrome và tài liệu

Chrome headless trên pn_verify_241226, port 8218 đã đóng. 6/6 trang hiện đúng vai trò, browser3.log và browser-php3.log. 6 phản hồi 401 kiểm phiên khách và 1 phản hồi 401 khi xóa cookie chuyển vai trò trong lúc tải trang 3, không 5xx. Lint 20 PHP, 23 JS, 3 PowerShell. Đã cập nhật README.md, database/README.txt, FINAL_SAMPLE_DATA_OVERVIEW.md. Tiếp theo xác minh lệnh khởi chạy ở phiên PowerShell có ExecutionPolicy mặc định Restricted, khóa báo cáo và kiểm trạng thái Git.

## 21h01 +07 · sửa khởi động Windows

Đã tái hiện HTTP 500 session_start do đường dẫn có dấu trên lệnh demo. Sửa scripts/chay-demo-{fullstack,kho,vt03}.ps1 dùng %TEMP%/PawNest-Sessions/<schema>/<port>, cập nhật hai README. Đã thử lệnh trong database/README.txt, VT02 8015 trang 1–3 và DL8101 HTTP 200, VT04 8016 tồn kho 200, VT03 8028 DL8142 200. Tất cả máy chủ do phiên recovery tạo đã dừng. Giữ các server cũ. Không dùng file PID cũ để dừng tiến trình mới.

## 21h03 +07 · kết quả bàn giao

Đọc [báo cáo thực thi](FINAL_IMPLEMENTATION_REPORT.md) trước khi tiếp tục. Mốc này thay cho phân loại lúc tiếp nhận. Git vẫn ở merge/desktop_final_v2 và HEAD 0eff2c5ae13e7054959d1427eb8bd7de3d2ce70f. 57 M, 8 D, 18 untracked. Không stage, commit hoặc push.

| Checkpoint | Trạng thái cuối | Bằng chứng | Phần còn thiếu |
|---|---|---|---|
| Backup and Baseline | VERIFIED | 54/54 checksum, 2.764 dòng và cấu trúc bản phục hồi, event tắt có chủ ý | Dump bổ sung pn_s2_before.sql mới kiểm hash |
| Database PA3-B | VERIFIED | pn_s2, pn_verify_241226 có đúng 52 bảng, 98 FK | Không nâng cấp tại chỗ 54 bảng do 8 phiếu trộn nhãn |
| SQL Objects Synchronization | VERIFIED | 6 function, 26 trigger, 13 procedure, 10 view, 2 event, không lệch SHOW CREATE | Không áp lại 05 trên pn_s2 |
| Backend Reintegration | VERIFIED | HTTP, phân quyền, chống lặp, launch 8015/8016/8028 | Giới hạn theo ca trong báo cáo |
| Product Catalog Final | VERIFIED | 6 nhóm, 24 SP, 44 SKU, 176 cặp, đối chiếu nguồn | 5 nhãn mẫu giả định |
| Sample Data S2 | VERIFIED | 79.689 dòng, khớp 52 bảng, 35/35 truy vấn không lỗi | Giữ nguyên 07/08 |
| Mirrored TEST/DEMO | IN_PROGRESS | 17 lịch mỗi nơi, 20/20 kiểm tra theo mốc tối, CN02 không đổi sau thử CN01 | G2 CN01 nằm ngày 25, CN02 chưa đến mốc thực |
| Legacy Sample Cleanup | VERIFIED | 7 file đã xóa và 1 script đổi tên cũ, không có dependency runtime | Giữ fixture lịch sử có tham chiếu |
| End-to-End Verification | VERIFIED | Luồng CN01, 6 vai trò Chrome, 35/35 sau thử, launcher thực tế | Không bao gồm chuyển trạng thái CN02 sáng 25 |
| Clean Installation | VERIFIED | pn_verify_241226 30,671 giây, so với pn_s2, chuẩn bị lặp không đổi | Không chạy lại trên schema này |
| Final Reporting | VERIFIED | README, catalog, demo accounts, tổng quan, báo cáo và checkpoint | Ghi kết quả buổi sáng khi có bằng chứng |

**Việc kế tiếp theo giờ thực**. Mở máy chủ bằng lệnh trong [README](README.txt). Đúng 10h40 ngày 25/12/2026 theo MySQL +07 chạy từng lệnh dưới. Nếu lệnh đầu lỗi thì dừng, đọc ngoại lệ và kiểm mã liên quan. Không sửa giờ, không reset và không chạy lệnh CN01 để chuẩn bị CN02.

```powershell
php scripts/chuan-bi-s2.php pn_s2 CN02
php scripts/kiem-tra-ca-s2.php pn_s2 CN02
```

Xác minh DL8201 chờ 90.000 đ, DL8202 đang làm, DL8203 đã giao, DL8204 chưa nhận, DL8240 còn 125.000 đ, L3 có 2/4 việc xong và một phát sinh. Sau 14h giao DP8242 cho NV0012 trước việc 17h. Cập nhật trạng thái theo kết quả thật. Nếu G2 đã quá 12h, không dùng script để khởi động bù. Tránh tái chạy runner.php và các script thử ghi trên hai bản đã có chứng từ. Không thay pn_s2 bằng pn_recovery_241226.

## Stabilization A • Bảo toàn 24/12/2026
merge/desktop_final_v2 @ 0eff2c5, trước sửa 57 M, 8 D, 18 untracked. Excel Kế hoạch dòng 4,9,14–20,23–73,90–92 (Lương đơn/auth, Định lịch, Mỹ kho/dashboard, Minh dữ liệu và tích hợp). 8015 trên pn_s2, PHP web và MySQL +07, CLI +01. 79.714 dòng (+25), 52 bảng, 35/35 kiểm tra, CN02 trước demo 20/20. Chi tiết từng bảng, tồn, phiếu, giao dịch, schema, file nguồn trong %TEMP%\PawNest-Stabilize-241226\before.json và before.csv. SHA256 dump s2.sql b79cc02e2dd78a4833a962fffeba3da66b335bcccf23fa0697b8aaf84f214c37. Bản thử pn_stab_241226 khớp checksum 52 bảng, tắt hai event trên bản thử. CN02 fingerprint 5209434396b74d8b53fdd29ae701a7cdc8671febcd051f33e454df2226a87fed.
CN01 có 560 online, 402 POS gồm DH3366/3367. DL8101 đã giao, DL8140 chưa giao. Chưa sửa code hay SQL. baseline.api gồm 3 mẫu/URL, Chrome undefined.jsonl ghi nhận 12 request lịch sử trong lúc mở lịch. F01–12 đang xử lý. Tiếp tục B theo FINAL_STABILIZATION_REPORT.md, đọc git status --short và php scripts/kiem-tra-ca-s2.php pn_s2 CN02. Không nạp lại dump/seed, chạy chuẩn bị sáng, chỉnh giao dịch thật hoặc lặp test ghi. Chỉ thử ghi CN01 bản thử.

## Stabilization B • Correctness
Đã triển khai F02 (thiếu action hủy toàn lịch, VongDoiDichVuController, ThaoTacDichVu, ReintegrationReceptionLive/Calendar), F08 (consumer kéo 164 trang và bỏ trống số dư, DieuPhoiKho, Movements.php, ReintegrationWarehouseMovements), F09 (lịch xuyên ngày bị rơi khỏi đồ thị, BaoCaoController, ThongKeBanHang, BaoCaoBanHang, ReintegrationOverviewLive, ReintegrationBranchOverview.css), F10 (lọc cứng online, DonHangController/DonHang và ReintegrationBranchOrders), F11 (nhãn gốc che trạng thái tài chính, VongDoiDichVu, Chung, LichDat, ReintegrationBranchBookings và lịch). Không đổi SQL Object/index. Probe chỉ đọc pn_stab_241226, 3275 dòng K01, DH3367 còn 33, khác CN bị 403, 962 đơn, 8 kỳ biểu đồ 81–298 ms, hôm nay 1.850.000. Giữ KPI theo lịch giao kỳ, kể cả hóa đơn ngoài kỳ, biểu đồ ưu tiên mốc lập trong kỳ rồi mốc dịch vụ thực có. Chưa nghiệm thu UI/test ghi. Tiếp C, xem %TEMP%\PawNest-Stabilize-241226\frozen.jsonl và baseline.api, sao lưu source trước sửa tại original, dump và giới hạn như A. Không lặp ghi.

## Stabilization C • Hiệu năng
F01/F12 triển khai ở KhungVanHanh.php, Chung.js, DesktopAppShell, ReintegrationReceptionLive/Calendar/Assignment, ReintegrationOverviewLive, VongDoiDichVu và DieuPhoiKho. EXPLAIN ANALYZE đọc DL8104 quét 567 thú, 567+566 vòng con, 17,9 ms. Đã đọc theo tập mã trang. compare.php 100+36+1+100 dòng API các trường cũ khớp. speed.api mẫu đầu tuần 81 ms, VT05 tháng 141 ms, báo cáo VT06 1950 ms. VT04 gộp chi tiết theo trang, đã sửa thứ tự tải Chung.js. Dùng cleanbefore.jsonl làm chuẩn Chrome riêng qua 8223 và original (loại frozen/undefined do sai cổng hoặc lẫn request), phân công đúng là le-tan-lich-dat&tab=assignments. Chưa thử ghi. Bản thử và ràng buộc như A, không đổi SQL. Tiếp D, E rồi php scripts/kiem-tra-ca-s2.php pn_s2 CN02.

## Stabilization D • UI
Đã triển khai F03 giờ theo source.reception.hours từ chinhSachGrooming, F04 thẻ/tip theo chiều rộng, F05 showModal cho chính dialog và bỏ tiêu đề ghi chú lặp, F06 WarehouseStatus định dạng chính xác phần nghìn và đơn vị, F07 QR SVG từ báo giá chuyển khoản khi bật demo. File chính ReintegrationReceptionCalendar/Assignment/Payment và CSS, CareWorkspace, DesktopStaffContent, Kho (DieuPhoiKho, các JS Warehouse, BranchGoods, ExecutiveSupply), KhungVanHanh. Chưa nghiệm thu. Giữ nguyên DB, backup và giới hạn ở A. E chạy Chrome và API đọc trước, sau đó mới thử ghi một lần trên CN01 pn_stab_241226, đọc lại chứng từ trước khi tiếp tục. Không dùng script sáng.
