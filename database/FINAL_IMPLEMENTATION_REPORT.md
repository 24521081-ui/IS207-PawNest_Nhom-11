# Bàn giao PA3-B và S2 ngày 24/12/2026

**Dùng `pn_s2` để trình diễn.** Cấu hình PDO mặc định trên máy này vẫn mở `paw_nest` 54 bảng. Đã chạy và kiểm tra riêng các trình khởi động S2. Tất cả máy chủ do phiên kiểm thử mở đã dừng. Không thay cấu hình local. Thời gian trong báo cáo theo UTC+7.

## Chạy và chuẩn bị DEMO

Từ gốc repo, trên máy đã có `pn_s2`, không cài lại.

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\scripts\chay-demo-fullstack.ps1 -Database pn_s2 -Port 8015
```

Mở [đăng nhập](http://localhost:8015/index.php?trang=dang-nhap). Dùng hồ sơ trình duyệt riêng theo vai trò. Mật khẩu đồ án `12345678`. Xem [29 nhân viên và 4 khách](DEMO_ACCOUNTS.md), [catalog nguồn](PRODUCT_CATALOG_FINAL.md), [52 bảng, kho và mã từng ca](FINAL_SAMPLE_DATA_OVERVIEW.md), [cài đặt và phục hồi](README.txt), [checkpoint](IMPLEMENTATION_CHECKPOINT.md).

**Lúc 10h40 ngày 25/12/2026**, trước khi thao tác CN02, chạy từng lệnh. Nếu có lỗi, kiểm tra mã được báo và trạng thái thật, giữ nguyên dữ liệu.

```powershell
php scripts/chuan-bi-s2.php pn_s2 CN02
php scripts/kiem-tra-ca-s2.php pn_s2 CN02
```

Kiểm tra tối 24/12 chỉ xác nhận trạng thái đã đến hạn và kế hoạch. Chưa chạy bước sáng 25/12. Không tua giờ. G2 chỉ bắt đầu từ 10h đến trước 12h. Lúc 10h40 dự kiến còn hai việc sáng của DL8245 và DL8246. Hoàn tất việc 14h của DP8242, sau đó giao NV0012 trước 17h. Ca của NV0009 kết thúc 15h. Không dùng lệnh chuẩn bị như lệnh reset sau thao tác. Mốc CN01 tối 24/12 nằm ngoài giờ 08h–20h nên G2 và G5–G7 đã được Astra xếp ngày 25/12. CN01 chưa có G2 đang chạy trong ngày 24.

| Nhóm | CN01 Thảo Điền | CN02 Phú Nhuận | Kết quả hoặc mốc cần đạt |
|---|---|---|---|
| G1, G2 | DL8101, DL8102 | DL8201, DL8202 | Xong chờ 90.000 đ, đang làm 10h–12h |
| G3, G4 | DL8103, DL8104 | DL8203, DL8204 | Đã bàn giao, trễ hẹn chưa tiếp nhận |
| G5–G8 | DL8105–08 | DL8205–08 | 12h30, 14h, 16h ngày 25 và hai dịch vụ ngày 26 |
| L1, R3 | DL8140–41 | DL8240–41 | Trả phòng 09h30, lượt đầu còn 125.000 đ, hai phòng chờ vệ sinh |
| L2–L4 | DL8142–46, DP8142 | DL8242–46, DP8242 | 5 phòng đang ở, L3 xong 2/4 việc và một nhật ký độc lập |
| R1, R2 | PBF010110, DL8147–48 | PBF020110, DL8247–48 | A010 trống, A008–A009 giữ chỗ |
| S1 | NV0004 ↔ NV0005 | NV0011 ↔ NV0012 | Đổi ca ngày 26/12 |
| K1–K4 | K01 | K02 | SKU011, 022, 032, 042 có 45, 9, 4, 0 đơn vị khả dụng với ngưỡng 8 |
| K5–K7 | PN0005, KK0012, KK0013 | PN0035, KK0025, KK0026 | Nháp nhập, kiểm khớp và lệch +1. Kiểm kê trước khi nhập |
| O1–O5 | DH0001–04, DH0561 | DH0961–64, DH1491 | Online chờ, đang chuẩn bị, hoàn thành, hủy và POS hoàn thành |

CN01 đã trả hai phòng. CN02 tối 24/12 có 7 phòng đang ở, 2 giữ, 9 trống, chưa có hai việc dọn. Không coi trạng thái dự kiến trong bảng là kết quả đã xảy ra. Chạy `php scripts/kiem-tra-ca-s2.php pn_s2 CN01` trước khi thử CN01. Kiểm tra này so với kịch bản ban đầu và có thể báo lệch sau khi nhân viên thao tác.

## Khôi phục và phạm vi

Nền `merge/desktop_final_v2` tại `0eff2c5ae13e7054959d1427eb8bd7de3d2ce70f`. Khi tiếp nhận đã có 57 file sửa, 7 xóa và 15 chưa theo dõi. Phân chia dưới đây dựa trên trạng thái đó và dấu vết trong thư mục tạm. Git không gắn tác giả cho từng thay đổi chưa commit. Tệp yêu cầu chỉ chứa placeholder ở cuối cho Master Prompt. Đã dùng phần recovery có các quyết định được phê duyệt, đối chiếu repo và MySQL.

- Đã tra sheet Kế hoạch trong `D:/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, các hàng 4–12, 13–20, 21–55, 56–61, 62–73, 90–92. Minh điều phối database, dịch vụ, kho, tiền và báo cáo. Lương phụ trách Auth, SKU, đơn và trả hàng. Mỹ, Định nhận dữ liệu theo màn. Đợt này sửa SQL, CLI, lệnh khởi động cùng tài liệu thuộc phạm vi bàn giao. Không sửa UI, CSS, bộ lọc, biểu đồ hoặc công thức KPI.
- **Có sẵn khi tiếp quản** gồm SQL 00–09, migration tiền kiểm và kiểm kê, 07/08, mô hình PA3-B, bộ cài, chuẩn bị hai chi nhánh, bổ sung ca, ba launcher, bảng số liệu, catalog và tài khoản. Các diff có sẵn ở Views, JS và CSS được giữ nguyên.
- Backend có sẵn gồm controller QuanTriSanPham, VongDoiDichVu và API `quan-tri-san-pham.php`. Các model DoiGioGrooming, NhiemVuLuuTru, PhanCaChamSoc, PhanCongLeTan, ThaoTacDichVu, TiepNhanDatLich, VongDoiDichVu dùng nguồn ca, tiếp nhận, bàn giao và nhật ký mới. SanPham, VanHanhKho và service DieuPhoiKho xử lý thông tin nhãn, giá SKU, phiếu nhập và kiểm kê. ThanhToanDemo kiểm tra thư viện QR.
- **Thực hiện tiếp** gồm đối chiếu backup, schema, catalog, dữ liệu, tối ưu 05, nâng kiểm tra 09 và CLI cài đặt từ 31 lên 35 mục, sửa CLI chuẩn bị và thêm CLI kiểm tra ca chỉ đọc. Script chuẩn bị nạp đúng các lớp lỗi nghiệp vụ, giới hạn G2 trong khung, cập nhật đúng mã chi tiết, dừng khi nhiệm vụ trùng mã hoặc đổi phòng, thú hay giờ. Sửa ba launcher để PHP đọc được thư mục session trên Windows với đường dẫn dự án có dấu. Cập nhật README, tổng quan, checkpoint và báo cáo. Không sửa thêm MVC sau khi các ca API đạt kết quả bên dưới.

## Database và dữ liệu

MySQL Community 8.4.11, PHP 8.2.12. PA3-B có **52 bảng, 98 FK, 6 function, 26 trigger, 13 procedure, 10 view và 2 event**. Scheduler ON, hai event dọn giỏ và kết thúc chiến dịch ENABLED trên S2. Không còn Ky_Nang_Ca_Lam, Tiep_Nhan_Dat_Lich, Ban_Giao_Dat_Lich. Năm trường tiếp nhận và bàn giao nằm trong Dat_Lich. Nhat_Ky_Luu_Tru phân biệt nhiệm vụ và phát sinh. Ca_Lam là nguồn ca duy nhất, không giới hạn kỹ năng riêng cho 16 nhân viên chăm sóc. San_Pham có một Ma_NCC bắt buộc, Don_Gia_Nhap_Mac_Dinh thuộc Phien_Ban_SP.

| Chi nhánh | Lịch nền + case | Online + POS | Nhập | Kiểm kê | Trả | Tồn thực / giữ / khả dụng |
|---|---:|---:|---:|---:|---:|---:|
| CN01 Thảo Điền | 1.095 + 17 | 560 + 400 | 30 | 13 | 20 | 1.005 / 5 / 1.000 |
| CN02 Phú Nhuận | 1.000 + 17 | 530 + 380 | 30 | 13 | 20 | 1.006 / 6 / 1.000 |
| CN03 Quận 7 | 855 | 460 + 340 | 24 | 12 | 15 | 800 / 0 / 800 |
| CN04 Bình Thạnh | 754 | 399 + 296 | 24 | 12 | 12 | 680 / 0 / 680 |
| Tổng | 3.738 | 3.365 | 108 | 50 | 67 | 3.491 / 11 / 3.480 |

`pn_s2` có 79.689 dòng. Đếm trực tiếp khớp cả 52 dòng bảng trong tổng quan. Có 420 khách, 567 thú, 7.047 hóa đơn, 10.896 thanh toán, 11.315 biến động, 7.538 nhiệm vụ và 269 phát sinh. Mỗi CN có 1 lễ tân, 4 chăm sóc, 1 kho, 1 quản lý. Tổng 29 người tính cả VT06. Lịch ca có đủ 184 ngày mỗi CN từ 01/07 đến 31/12, tổng 2.210 ca. Giao dịch S2 chốt tới 24/12.

Đã kiểm SHA-256 nguồn theo PRODUCT_CATALOG_FINAL.md và đối chiếu trường nguồn của 6 nhóm, 24 sản phẩm, 44 SKU, 6 dịch vụ, 12 gói giá, không lệch. 44/44 giá nhập mẫu bằng vốn tham chiếu. Có 4 kho, 176 cặp, 18 phòng và 6 dịch vụ mở mỗi CN, giá chung. 8 nhà cung cấp gồm 5 nhãn giả định theo tài liệu, nguồn không khai báo ảnh sản phẩm/SKU.

## Đối chứng và nghiệm thu

| Thử nghiệm | Kết quả quan sát |
|---|---|
| Backup nguồn | 54/54 checksum khớp giữa paw_nest và pn_restore_241226, cùng 2.764 dòng. Bảng, view, routine, trigger khớp. Nội dung và chu kỳ hai event khớp, bản phục hồi DISABLED. |
| Nâng cấp tại chỗ | **BLOCKED**. Preflight trên bản phục hồi tìm 12 dòng kỹ năng cũ, 3 tiếp nhận, 0 bàn giao, 101 nhật ký và 8 phiếu nhập trộn nhãn. Không chia chứng từ, không chạy DDL migration cũ. Đã có trạng thái Chờ Duyệt trong 01 và 04. |
| Cài sạch cuối | `pn_verify_241226` chạy 01–09 trong 30,671 s. 79.502 dòng trước case. 35/35 mục bằng 0 trước và sau chuẩn bị. 109 SHOW CREATE khớp pn_s2 sau chuẩn hóa tên schema, AUTO_INCREMENT và thời điểm STARTS. |
| Chuẩn bị lần hai | Trên hai bản riêng, chạy lại CN01 và CN02 trong cùng giai đoạn thời gian. Checksum cả 52 bảng trước và sau không đổi. 20/20 kiểm tra theo mốc tối cho từng CN trên pn_s2 và bản cài cuối. |
| Hiệu năng view | Đọc 7.047 hóa đơn theo Ma_HD từ 112,769 s xuống 0,304 s trên pn_s2. SHA-256 của tất cả cột theo thứ tự không đổi, `70b57a21ded6a26072e16c505e46fd142c4a8b1221b6178b2d69ea58358c5546`. Chỉ thay view vw_tong_hop_hoa_don bằng cách gom theo từng khóa nguồn, giữ nguyên điều kiện trạng thái và dấu tiền. |
| Đối soát | 35/35 trên pn_s2 và pn_recovery_241226 sau khi thử ghi, gồm FK, sổ tồn, ca, phòng, thu và hoàn, mốc tương lai. 09_Test_Cases trả 0, 20.000, 30.000, 40.000 và 126.000, hai truy vấn lệch đơn và hóa đơn đều rỗng. |
| Tài khoản và quyền | 29/29 password_verify và thông tin tài khoản khớp tài liệu. HTTP đăng nhập 29 NV và 4 khách, kiểm vai trò và CN cho 29 NV cùng 2 khách. Trái quyền và CSRF sai 403, truy cập lịch ngoài phạm vi 404, bàn giao thiếu tiền 409. |
| Booking và chăm sóc | CN01 mới DL8249 xác nhận cọc và phân công, DL8250 hủy giữ, DL8251 kết hợp đã cọc chờ duyệt. L3 có 4 việc, 3 sự kiện. Thử ở model có rollback chặn chuyển phòng hoặc trả khi đang làm, xác nhận lặp không thêm nhật ký. Đổi ca thành công, gửi phiên cũ 409. |
| Thanh toán | DL8101 và DL8140 mỗi lịch có đúng một lần thu thêm 90.000 và 125.000 đ dù gửi lặp, đã bàn giao. Xác nhận dọn P0101 trả 200. Đọc 5 phiếu F53 và báo cáo VT05, VT06 trả 200. |
| Kho và catalog | KK0012 không có biến động, KK0013 một AUDIT +1 dù duyệt lặp. PNTEST01 một RECEIPT +2. Phiếu trộn nhãn và đổi nhãn SP01 đã nhập bị chặn 409. VT06 lấy 8 nhãn, tạo và xóa SP0025, cập nhật giá nhập SKU011 trên bản thử. |
| Đơn, hoàn và POS | DH3366 thu 110.000 đ, một ORDER_OUT −1. TH0068 hoàn 110.000 đ và một RETURN_IN +1 dù gửi lại. POS DH3367 thu 105.000 đ, trả cùng mã khi lặp, một POS_OUT −1. Chỉ mô phỏng. |
| Tách nhánh | Hash dữ liệu CN02 qua 15 truy vấn trên bản thử không đổi sau luồng CN01. Không reset, không thử ghi nghiệp vụ trên CN02. Checksum 52 bảng pn_s2 không đổi sau tối ưu và sau thử launcher. |
| HTTP và trình duyệt | 286 phản hồi trong http.log của bản thử, không 5xx. Chrome headless trên bản cài cuối hiện đúng 6 trang san-pham, le-tan-phan-cong, care-stays, warehouse-inbound, branch-employees, system-products. Có 6 yêu cầu phiên khách 401 và 1 yêu cầu trang 3 trả 401 khi xóa cookie chuyển vai trò. Thử lại giữ phiên VT02, trang 1–3 đều 200. Chưa kiểm toàn bộ thao tác qua giao diện. |
| Launcher | Đã tái hiện 500 session_start trên 8015 do đường dẫn có dấu. Sau sửa, VT02 đọc DL8101 ở 8015, VT04 đọc tồn ở 8016, VT03 đọc DL8142 ở 8028, đều 200 trên pn_s2. |
| Cú pháp | PHP lint 20 file, JS 23 file qua Node 24 của VS Code, PowerShell parser 3 file. git diff --check sạch. |

## Dấu vết và giới hạn

- Thư mục `%TEMP%/PawNest-PA3B-241226` có baseline.sql, restore.sql, gen.php, seed2.php, script và log trước. Generator xuất toàn tệp và không có điểm nối tiếp an toàn. Không chạy lại. SHA-256 của 08 đang dùng là `fd865addd5436292b277cb5d3061807dec5114bfa85e1909f503eaf088ebb2f7`.
- `%TEMP%/PawNest-Recovery-241226` có pn_s2_before.sql, before-view.sql, install.log, test.log, test2.log, test3.log, http.log, browser3.log và browser-php3.log. Dump S2 trước sửa view có SHA-256 `851422f7137a68e81965e028714ffa8d21c94d41eb4e1c9432b83c4f67c53401`. Chưa phục hồi riêng dump S2 này. Đã kiểm phục hồi của bản nền 54 bảng. Các tệp tạm có thể bị Windows dọn, không đưa session hoặc dump vào Git.
- Các schema cũ pn_baseline, pn_pa3b, pn_clean, pn_check, pn_demo_install được giữ nguyên. pn_demo_install đã duyệt KK0013, nhiều hơn một biến động so với cài mới. Chưa xác nhận schema của từng tiến trình PHP cũ chạy trước phiên. Không dùng các cổng cũ làm bằng chứng cho pn_s2.
- 7 file đã ở trạng thái xóa trước khi tiếp quản gồm `database/08_Sample_Data_v3.sql` và trong `scripts/` có `bo-sung-nhan-su-demo-vt03.php`, `du-lieu-demo-cham-soc.php`, `kiem-tra-demo-fullstack.php`, `tao-demo-fullstack.php`, `tao-demo-kho.php`, `tao-nhiem-vu-luu-tru-demo.php`. Bỏ thêm `database/samples/TEN_NHAN_VIEN_MAU.sql` sau khi lưu bản khớp SHA trong thư mục Recovery. Script này chỉ đổi tên tài khoản cũ. Giữ các fixture lịch sử còn được tài liệu hoặc script khác tham chiếu, loại khỏi luồng nạp. Không sửa báo cáo lịch sử.
- Không chạy thử tương lai, không chứng nhận thanh toán thật, tải đồng thời toàn hệ thống hoặc môi trường khác. Không commit, push hay stage. Cuối phiên 57 sửa, 8 xóa, 18 chưa theo dõi, xem kiểm tra cuối trong checkpoint.
