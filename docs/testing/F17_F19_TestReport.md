# F17 + F19 — Kiểm thử độc lập

Ngày12/12/2026, lần cuối `2026-12-12T15:12:27+07:00`, base `main@7b16000` + working tree. **138 mục: 134 PASSED, 0 FAILED, 0 BLOCKED, 4 NOT_TESTED**. Implementation IMPLEMENTED, HTTP độc lập PASSED; FE/booking thật NOT_CONNECTED/NOT_TESTED. Không ACCEPTED toàn hệ thống.

[F17_F19-results.json](F17_F19-results.json) lưu từng case: ID/function/input/role/steps/expected/actual/evidence/status; metadata/schema/source SHA-256 và cleanup. [Backend](../backend/F17_F19_Backend.md), [Mỹ](../backend/F17_Handover_My.md), [Định](../backend/F19_Handover_Dinh.md), [Lương](../backend/F17_F19_Shared_Contract_Luong.md).

## Cách chạy và môi trường

```powershell
& 'C:\xampp\php\php.exe' test/F17_F19.php 'C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe'
```

PHP8.2.12 64bit, MySQL8.4.11. Runner kế thừa cấu trúc helper F16/F18 bằng file riêng, không sửa/ghi đè test/bằng chứng cũ. Instance MySQL riêng trong `%TEMP%/PawNest-F17_F19-<random>` ở loopback cổng tạm khác live, event OFF; tạo46 bảng từ DDL repository vào DB mới; cài `trg_phong_bu` từ SQL chính thức **chỉ trên test**. Không import live, không CALL giữ chỗ/đặt lịch. Các trigger/routine live khác chỉ đọc metadata/source, không tuyên bố đã chạy hết routines.

Source HTTP mirror byte-identical; hai PHP server/cookie jar khác nhau cho concurrency. Runtime user SELECT/LOCK TABLES; INSERT/UPDATE chỉ Loai_Phong/Phong/Bang_Gia_Luu_Tru; không quyền ghi lịch/pet/chi nhánh/history. Root fixture riêng có loại NULL/dog/cat/limits, ready/clean/maintenance/stopped rooms, active/inactive branches, active/inactive/missinghour/legacy6h packages, held/canceled/occupiedbooking và snapshot. Không tạo/sửa tài khoản demo live; accounts/passwords test ngẫu nhiên, chỉ ở instance/mirror config tạm.

Live đọc schema10 bảng, type/publicsnapshot, metadata trigger/routines, legacyhours và hashes. DDL cả10 bảng so với script đều true, live không legacy giờ ngoài tập; count/SHA-256 mọi bảng trước/sau bằng nhau. Không password/hashaccount/config trong log báo cáo; hashes dữ liệu là digest, không dump thông tin cá nhân. Source F12/F14/F16/F18/Auth/SQL và bằng chứng cũ được protected SHA.

Cleanup cuối: setup_failure=null, cleanup_failure=null, temporary_processes_stopped=true, temporary_files_removed=true, live_business_writes=false. Runner kiểm realdatadir trước SHUTDOWN, dừng hai PHP server, chỉ dọn path thật nằm trong thư mục riêng. Instance live không bị stop/reset/import. JSON evidence có token/cookie của fixture đã dọn, không phiên nghiệp vụ live.

## Expected và actual theo nhóm

| Nhóm | Expected | Actual |
|---|---|---|
| A01–A14 | Catalog public đúngscope/criteria, NULLboth, activehour bắt buộc, không Ma_Phong/availability | Guest/VT01, count/weight/combinedfilters, branchesdistinct, invaliddetail404, maintenancecatalog, active-supportedprices sort đều đạt |
| B01–B12 | Type CRUD/validation, no-state, criteria tác động group từngCT | Không tự tạo giá/phòng, null khác thuộc tính bị bỏ qua, duplicate409, VT05chỉ đọc, activegroups haiCT không gộp, unsafe/thiếu cân nặng/parentinconsistent409, no partial |
| C01–C14 | Room roles/scope/default/immutable/typechange | Sixroles, foreign403, branch404/409, type404, duplicate409, area10, nohoursroomcreate, unfinishedtypechange409, free-roomtypechange200 |
| D01–D09 | Cleaningrole/stategraph/occupied/unfinished/summary/inactivebranch | VT03two-state only, occupancy blockscả ba trạng thái đích, pendingblocksmaint/stop, invalidstate409, no-opstamp, summaryphysicalscoped, inactive-read200/create409 |
| E01–E12 | Price CRUD/active/unique/usedhours/warnings/history | Supported1/24/72/168, price>0, inactiveunique409, hourlywarning+publichide, reactivation, canceledhistorylocksSoGio, exactwarning0.25/24 vs0.01/1, legacyread/noimplicitfix |
| F01–F17 | Pure criteria group, unequalweights/NULLlimits/missing/sameowner/species, sharedhelpersTX | Boundarycapacity/individual/total; dog/cat/both/mixedowner/khác loài/thiếu cân nặng; free reading DB helpers, caller TX retained, nestedwriterblocked |
| G01–G18 | Auth/scope/CSRF/JSON/overposting/injection/concurrency/rollback/integrity/lint | Two201distinctID; samehours201/409; sameroomnormalized201/409; rollback/lockrelease; protectedhistory including generatedsnapshot; safe500fault; catalog3SELECT;11 PHP lint |
| H01–H04 | Auth/F12/F14/F16/F18 regression và NULLgrooming unchanged | ReadAPI/quyền/session/logout đúng, SKU01/CN01=25.000 fixture; groomingNULL vẫn unknown không khớpdog |
| LIVE-NO-WRITES | DB live nguyên trạng trong thời gian test | All table count/hash equality |
| PROTECTED-FILES | Source/evidence cũ nguyên byte | SHA-256 equality |

Những lỗi phát hiện trong khảo sát là lệch mô tả Q04 grooming so với source trước và giới hạn trigger/SP so với policy mới, không lỗi test runtime. Đã tách scope NULL và thêm guard ở module mới; không sửa grooming/schema/SP. Đợt chạy này đạt các ca đã thực hiện; không suy ra PASS cho UI/booking hoặc load lớn.

## Chưa chạy

| ID | Status | Lý do |
|---|---|---|
| INTEGRATION-MY-UI | NOT_TESTED | Mỹ chưa nối public UI thật |
| INTEGRATION-DINH-UI | NOT_TESTED | Định chưa nối admin UI thật |
| INTEGRATION-LUONG-BOOKING | NOT_TESTED | Booking/pet ownership/giá snapshot consumer chưa triển khai trong task |
| INTEGRATION-CROSS-MODULE-LOCKING | NOT_TESTED | Chưa có writer booking cùng gate/lock contract để testrace xuyênmodule |

Ghi nhận rõ: regression là smoke các phần đang phụ thuộc và SHA protection, không chạy lại toàn bộ suite cũ hoặc gán kết quả134ca này cho mọi module. Không suy phòng trống từ catalog. UI XSS text/render thực tế, mobile, nhiều trình duyệt, tải lớn và thủ công Console live chưa chạy. Không kiểm thêm routines/tính phí/check-in/out ngoài phạm vi.

## Minh kiểm thủ công

Chạy run.bat hoặc PHP docroot public với sessiondir writable như tài liệu F17. PublicURLs:

```text
http://localhost:8000/api/loai-phong.php?action=public-list
http://localhost:8000/api/loai-phong.php?action=public-detail&ma_loai_phong=LP01&ma_cn=CN01
http://localhost:8000/api/loai-phong.php?action=available-branches&ma_loai_phong=LP01
http://localhost:8000/api/bang-gia-luu-tru.php?action=public-list&ma_loai_phong=LP01
```

Console read-only cùng origin: `await fetch('/api/loai-phong.php?action=public-list&loai_tc='+encodeURIComponent('Mèo')).then(r=>r.json())`. Live LP01Cozy capacity1 per5.00/total5.00, LP02Nest capacity2 per15.00/total20.00, LP03Suite capacity3 per35.00/total50.00; NULLspecies nhận cảdog/cat. Đây là snapshot Model/live đã xác minh, không HTTP live đã chạy. ActualHTTP testcase dùng fixture khác và ghi trong JSON.

Accounts demo **email/role/nhánh được xác minh bằng SELECT**, không thử mật khẩu hoặc thay mật khẩu: admin@pawnest.test/admin2@pawnest.test VT06 scope global, ql01@pawnest.test VT05CN01, cs01@pawnest.test VT03CN01, lt01@pawnest.test VT02CN01. Tự dùng tài khoản được cấp để login, không lấy credential từdocs. VT01 dùng tài khoản được cấp của Minh, chưa xác minh email cụ thể trong đợt này; guest không login. Không tạo account demo mới trên live.

Kịch bản quyền: Guest/VT01 public200/admin401 hoặc403; VT06 đọc types/rooms/prices; VT05 loại/giá-read200/global-write403 vàroomown200/foreign403; VT03roomread+cleanown200/maintenance403; VT02roomread200/write403; VT04roomadmin403. Thao tác ghi dùng runner MySQL riêng; không thay state/price live để test. Browser chưa cóUI nên URLAPI+Console chỉ đọc/manualAuth theo quyền có sẵn.

```sql
SELECT Ma_Loai_Phong,Ten_Loai_Phong,Loai_TC_Tiep_Nhan,Suc_Chua_Toi_Da,
       Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da FROM Loai_Phong ORDER BY Ma_Loai_Phong;
SELECT p.Ma_Loai_Phong,c.Ma_CN,c.Ten_CN,COUNT(*) AS So_Phong_Vat_Ly_Chua_Ngung
FROM Phong p JOIN Chi_Nhanh c ON c.Ma_CN=p.Ma_CN
WHERE p.Trang_Thai<>'Ngừng Hoạt Động' AND c.Trang_Thai='Hoạt Động'
GROUP BY p.Ma_Loai_Phong,c.Ma_CN,c.Ten_CN;
SELECT Ma_BG,Ma_Loai_Phong,So_Gio,Don_Gia,Dang_Hoat_Dong
FROM Bang_Gia_Luu_Tru ORDER BY Ma_Loai_Phong,So_Gio;
SELECT Ma_CT_DP,Ma_Phong,Trang_Thai,Nhan_Phong_Thuc_Te,Tra_Phong_Thuc_Te,
       Don_Gia_Khi_Dat,So_Gio_Goi_Khi_Dat,Gia_Gio_Khi_Dat,Thanh_Tien
FROM CT_Dat_Phong;
```

CountSQL là phòng vật lý chưa ngừng, **không phòng trống**. Nếu lệch public, kiểm active1h/branch/criteria;400 sửa input,403kiểm role/scope/CSRF,409đọcmessage/đối soátlịch,500kiểm serverlog không gửicredential. Không thay dữ liệu để ép testPASS.

## Danh sách case chi tiết

Case ID, expected/actual/status và bằng chứng đầy đủ nằm trong JSON đi kèm; bảng dưới là bản trích xuất từ đúng lần chạy cuối, không tự gán trạng thái.

| ID | Role | Mục tiêu | Expected | Actual / evidence tóm tắt | Status |
|---|---|---|---|---|---|
| A01 | Guest/pure | Guest public catalog | ["LP01","LP02","LP08"] | [{"Ma_Loai_Phong":"LP01","Ten_Loai_Phong":"Loại 1","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":"10.00","Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Goi_Gia":[{"Ma_BG":"BG01","Ma_Loai_Phong":"LP01","… (đầy đủ trong JSON) | PASSED |
| A02 | VT01 | VT01 public catalog | 200 | Same guest/customer DTO | PASSED |
| A03 | Guest/pure | Exact branch scope | ["LP01","LP02"] | CN02 exact; CN03 empty | PASSED |
| A04-Chó | Guest/pure | NULL accepts both species | ["LP01","LP02"] | ["LP01","LP02"] | PASSED |
| A04-Mèo | Guest/pure | NULL accepts both species | ["LP01","LP08"] | ["LP01","LP08"] | PASSED |
| A05 | Guest/pure | Count only filter does not assume weight | ["LP01","LP02","LP08"] | Count only | PASSED |
| A06 | Guest/pure | Per-pet weight filter | ["LP02"] | Unlimited weight accepted | PASSED |
| A07 | Guest/pure | Total-weight filter | ["LP02"] | Total only | PASSED |
| A08 | Guest/pure | Combined filters | ["LP01"] | [{"Ma_Loai_Phong":"LP01","Ten_Loai_Phong":"Loại 1","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":"10.00","Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Goi_Gia":[{"Ma_BG":"BG01","Ma_Loai_Phong":"LP01","… (đầy đủ trong JSON) | PASSED |
| A09 | Guest/pure | Empty list | [] | [] | PASSED |
| A10 | Guest/pure | No duplicate branch | ["CN01","CN02"] | [{"Ma_CN":"CN01","Ten_CN":"Chi nhánh CN01"},{"Ma_CN":"CN02","Ten_CN":"Chi nhánh CN02"}] | PASSED |
| A11-LP03 | Guest/pure | Hide inactive branch | 404 | Direct public type/price404 | PASSED |
| A11-LP04 | Guest/pure | Hide no rooms | 404 | Direct public type/price404 | PASSED |
| A11-LP05 | Guest/pure | Hide only stopped rooms | 404 | Direct public type/price404 | PASSED |
| A11-LP06 | Guest/pure | Hide missing hourly | 404 | Direct public type/price404 | PASSED |
| A11-LP07 | Guest/pure | Hide inactive hourly | 404 | Direct public type/price404 | PASSED |
| A12 | Guest/pure | Cleaning and maintenance still cataloged | 200 | {"Ma_Loai_Phong":"LP02","Ten_Loai_Phong":"Loại 2","Loai_TC_Tiep_Nhan":"Chó","Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":null,"Tong_Can_Nang_Toi_Da":null,"Mo_Ta":null,"Goi_Gia":[{"Ma_BG":"BG05","Ma_Loai_Phong":"LP02","Ten_Go… (đầy đủ trong JSON) | PASSED |
| A13 | Guest/pure | Public prices active and supported hours sorted | [1,24,72,168] | [{"Ma_BG":"BG01","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 1","So_Gio":1,"Don_Gia":"30000.00"},{"Ma_BG":"BG02","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 24","So_Gio":24,"Don_Gia":"250000.00"},{"Ma_BG":"BG03","Ma_Loai_Phong":"LP0… (đầy đủ trong JSON) | PASSED |
| A14 | Guest/pure | No room identifiers/availability/private fields | Public projection | Only type/standards/prices/branches | PASSED |
| B01 | VT06 | VT06 create type defaults | 201 | {"Ma_Loai_Phong":"LP09","Ten_Loai_Phong":"Loại mới","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":"10.00","Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Ngay_Tao":"2026-12-12 15:12:17","Ngay_Cap_Nhat":"… (đầy đủ trong JSON) | PASSED |
| B02 | VT06 | Admin includes unconfigured type | 200 | Admin yes/public no | PASSED |
| B03-Can_Nang_Toi_Da_Kg | VT06 | Reject invalid type field | 400 | All400 | PASSED |
| B03-Loai_TC_Tiep_Nhan | VT06 | Reject invalid type field | 400 | All400 | PASSED |
| B03-Suc_Chua_Toi_Da | VT06 | Reject invalid type field | 400 | All400 | PASSED |
| B03-Ten_Loai_Phong | VT06 | Reject invalid type field | 400 | All400 | PASSED |
| B03-Tong_Can_Nang_Toi_Da | VT06 | Reject invalid type field | 400 | All400 | PASSED |
| B04 | VT06 | Normalized duplicate type | 409 | 409 | PASSED |
| B05 | VT06 | Reject total less than individual | 400 | 400 | PASSED |
| B06 | VT06 | Partial NULL distinct from omitted | NULL and name retained | {"Ma_Loai_Phong":"LP09","Ten_Loai_Phong":"Loại mới","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":null,"Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Ngay_Tao":"2026-12-12 15:12:17","Ngay_Cap_Nhat":"202… (đầy đủ trong JSON) | PASSED |
| B07 | VT06 | Reject immutable/type field overposting | 400 | All400 | PASSED |
| B08 | VT05 | VT05 type read yes write no | 200/403 | Read200/write403 | PASSED |
| B09 | VT06 | Compatible standards checked per booking, not global pet count | 200 | {"Ma_Loai_Phong":"LP01","Ten_Loai_Phong":"Loại 1","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":"11.00","Tong_Can_Nang_Toi_Da":"16.00","Mo_Ta":null,"Ngay_Tao":"2026-12-12 15:12:16","Ngay_Cap_Nhat":"20… (đầy đủ trong JSON) | PASSED |
| B10-Can_Nang_Toi_Da_Kg | VT06 | Incompatible proposed standard blocks entire update | 409 | 409, unchanged row | PASSED |
| B10-Loai_TC_Tiep_Nhan | VT06 | Incompatible proposed standard blocks entire update | 409 | 409, unchanged row | PASSED |
| B10-Suc_Chua_Toi_Da | VT06 | Incompatible proposed standard blocks entire update | 409 | 409, unchanged row | PASSED |
| B10-Tong_Can_Nang_Toi_Da | VT06 | Incompatible proposed standard blocks entire update | 409 | 409, unchanged row | PASSED |
| B11 | VT06 | Missing pet weight prevents unsafe standards change | 409 | 409 missing weight | PASSED |
| B12 | VT06 | Parent terminal does not silently dismiss active child | 409 | 409 inconsistent parent | PASSED |
| C01 | VT06 | VT06 all rooms | 11 | 11 | PASSED |
| C02-VT02 | VT02 | Staff scope from Auth | CN01 only, foreign403 | 8 scoped rooms | PASSED |
| C02-VT03 | VT03 | Staff scope from Auth | CN01 only, foreign403 | 8 scoped rooms | PASSED |
| C02-VT05 | VT05 | Staff scope from Auth | CN01 only, foreign403 | 8 scoped rooms | PASSED |
| C03 | VT04 | VT04 cannot room admin | 403 | 403 | PASSED |
| C04 | VT05 | VT05 create own room, default ready | 201 | {"Ma_Phong":"P0402","Ma_CN":"CN01","Ma_Loai_Phong":"LP01","Ten_Phong":"Phòng mới","Khu_Vuc":"A","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:18","Ten_CN":"Chi nhánh CN01","Ch… (đầy đủ trong JSON) | PASSED |
| C05 | VT05 | VT05 cannot create foreign | 403 | 403 | PASSED |
| C06-CN04 | VT06 | Create branch constraints | 409 | 409 | PASSED |
| C06-CN404 | VT06 | Create branch constraints | 404 | 404 | PASSED |
| C07 | VT06 | Missing type | 404 | 404 | PASSED |
| C08 | VT05 | Duplicate normalized room same branch | 409 | 409 | PASSED |
| C09 | VT06 | Same room name different branch | 201 | {"Ma_Phong":"P0403","Ma_CN":"CN02","Ma_Loai_Phong":"LP01","Ten_Phong":"Phòng mới","Khu_Vuc":"A","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:18","Ten_CN":"Chi nhánh CN02","Ch… (đầy đủ trong JSON) | PASSED |
| C10 | VT05 | Type without price can have physical room | 201 | {"Ma_Phong":"P0404","Ma_CN":"CN01","Ma_Loai_Phong":"LP09","Ten_Phong":"Chưa có giá","Khu_Vuc":"A","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:18","Ten_CN":"Chi nhánh CN01","… (đầy đủ trong JSON) | PASSED |
| C11-Khu_Vuc | VT05 | Room immutable/invalid fields | 400 | 400 | PASSED |
| C11-Ma_CN | VT05 | Room immutable/invalid fields | 400 | 400 | PASSED |
| C11-New_Ma_Phong | VT05 | Room immutable/invalid fields | 400 | 400 | PASSED |
| C11-Ngay_Tao | VT05 | Room immutable/invalid fields | 400 | 400 | PASSED |
| C11-Trang_Thai | VT05 | Room immutable/invalid fields | 400 | 400 | PASSED |
| C12 | VT05 | Rename and area update | 200 | {"Ma_Phong":"P0402","Ma_CN":"CN01","Ma_Loai_Phong":"LP01","Ten_Phong":"Tên sửa","Khu_Vuc":"B","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:19","Ten_CN":"Chi nhánh CN01","Chi_… (đầy đủ trong JSON) | PASSED |
| C13 | VT06 | Cannot change type with unfinished, even past planned date | 409 | 409 old planned date not expiry | PASSED |
| C14 | VT05 | Can change type without unfinished | 200 | {"Ma_Phong":"P0402","Ma_CN":"CN01","Ma_Loai_Phong":"LP02","Ten_Phong":"Tên sửa","Khu_Vuc":"B","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:19","Ten_CN":"Chi nhánh CN01","Chi_… (đầy đủ trong JSON) | PASSED |
| D01 | VT03 | VT03 cleaning transitions | Ready <-> Cleaning | {"Ma_Phong":"P0102","Ma_CN":"CN01","Ma_Loai_Phong":"LP01","Ten_Phong":"A002","Khu_Vuc":"A","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:16","Ngay_Cap_Nhat":"2026-12-12 15:12:19","Ten_CN":"Chi nhánh CN01","Chi_Nha… (đầy đủ trong JSON) | PASSED |
| D02-Bảo Trì | VT03 | VT03 forbidden transitions | 403 | 403 | PASSED |
| D02-Ngừng Hoạt Động | VT03 | VT03 forbidden transitions | 403 | 403 | PASSED |
| D03 | VT03 | VT03 cannot activate maintenance/stopped or touch foreign | 403 | All forbidden403 | PASSED |
| D04-Bảo Trì | VT06 | Occupancy blocks disruptive state | 409 | 409 occupied | PASSED |
| D04-Ngừng Hoạt Động | VT06 | Occupancy blocks disruptive state | 409 | 409 occupied | PASSED |
| D04-Đang Vệ Sinh | VT06 | Occupancy blocks disruptive state | 409 | 409 occupied | PASSED |
| D05-Bảo Trì | VT05 | Unfinished booking blocks state | 409 | 409 unfinished | PASSED |
| D05-Ngừng Hoạt Động | VT05 | Unfinished booking blocks state | 409 | 409 unfinished | PASSED |
| D06 | VT05 | VT05 transitions / invalid transition / no-op | 200/409 | {"Ma_Phong":"P0402","Ma_CN":"CN01","Ma_Loai_Phong":"LP02","Ten_Phong":"Tên sửa","Khu_Vuc":"B","Trang_Thai":"Sẵn Sàng","Ngay_Tao":"2026-12-12 15:12:18","Ngay_Cap_Nhat":"2026-12-12 15:12:19","Ten_CN":"Chi nhánh CN01","Chi_… (đầy đủ trong JSON) | PASSED |
| D07 | VT06 | Inactive branch cannot reactivate | 409 | 409 inactive branch | PASSED |
| D08 | VT05 | Status summary scoped / not availability | counts only | {"Tong_So_Phong_Vat_Ly":10,"Theo_Trang_Thai":{"Sẵn Sàng":8,"Đang Vệ Sinh":1,"Bảo Trì":0,"Ngừng Hoạt Động":1}} | PASSED |
| D09 | VT05 | Inactive branch staff read; create rejected | Read200/write409 | Read200/create409 | PASSED |
| E01 | VT06 | Create mandatory hourly package makes type public | 201 | {"Goi_Gia":{"Ma_BG":"BG61","Ma_Loai_Phong":"LP09","Ten_Goi":"Gói 1","So_Gio":1,"Don_Gia":"10000.00","Dang_Hoat_Dong":true},"warnings":[]} | PASSED |
| E02-168 | VT06 | Supported hours | 201 | {"Goi_Gia":{"Ma_BG":"BG64","Ma_Loai_Phong":"LP09","Ten_Goi":"Gói 168","So_Gio":168,"Don_Gia":"10000.00","Dang_Hoat_Dong":true},"warnings":[]} | PASSED |
| E02-24 | VT06 | Supported hours | 201 | {"Goi_Gia":{"Ma_BG":"BG62","Ma_Loai_Phong":"LP09","Ten_Goi":"Gói 24","So_Gio":24,"Don_Gia":"10000.00","Dang_Hoat_Dong":true},"warnings":[]} | PASSED |
| E02-72 | VT06 | Supported hours | 201 | {"Goi_Gia":{"Ma_BG":"BG63","Ma_Loai_Phong":"LP09","Ten_Goi":"Gói 72","So_Gio":72,"Don_Gia":"10000.00","Dang_Hoat_Dong":true},"warnings":[]} | PASSED |
| E03 | VT05 | VT05 price read yes write no | 200/403 | 200/403 | PASSED |
| E04-Don_Gia | VT06 | Invalid package input | 400 | All400 | PASSED |
| E04-So_Gio | VT06 | Invalid package input | 400 | All400 | PASSED |
| E05 | VT06 | Unique hours includes inactive | 409 | Both409 | PASSED |
| E06 | VT06 | Disabling hourly warns and hides only catalog | Warning + public404 | {"Goi_Gia":{"Ma_BG":"BG61","Ma_Loai_Phong":"LP09","Ten_Goi":"Gói 1","So_Gio":1,"Don_Gia":"10000.00","Dang_Hoat_Dong":false},"warnings":[{"code":"MISSING_HOURLY_RATE","message":"Thiếu gói 1 giờ đang áp dụng; loại phòng ch… (đầy đủ trong JSON) | PASSED |
| E07 | VT06 | Reactivation recalculates public | 200 | {"Ma_Loai_Phong":"LP09","Ten_Loai_Phong":"Loại mới","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":null,"Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Goi_Gia":[{"Ma_BG":"BG61","Ma_Loai_Phong":"LP09","Te… (đầy đủ trong JSON) | PASSED |
| E08 | VT06 | Used package may change price, not hours | 200/409 | Canceled history still prevents hour edit; snapshot exact | PASSED |
| E09 | VT06 | Package immutable IDs | 400 | 400 | PASSED |
| E10 | VT06 | Higher average is warning, not failure | 201+warning | {"Goi_Gia":{"Ma_BG":"BG66","Ma_Loai_Phong":"LP10","Ten_Goi":"Gói 24","So_Gio":24,"Don_Gia":"0.25","Dang_Hoat_Dong":true},"warnings":[{"code":"HIGHER_HOURLY_AVERAGE","Ma_BG_Ngan":"BG65","Ma_BG_Dai":"BG66","message":"Giá b… (đầy đủ trong JSON) | PASSED |
| E11 | VT06 | Unused hourly edit warns losing hourly | 200+missing hourly | {"Goi_Gia":{"Ma_BG":"BG07","Ma_Loai_Phong":"LP04","Ten_Goi":"Gói 1","So_Gio":24,"Don_Gia":"10000.00","Dang_Hoat_Dong":true},"warnings":[{"code":"MISSING_HOURLY_RATE","message":"Thiếu gói 1 giờ đang áp dụng; loại phòng ch… (đầy đủ trong JSON) | PASSED |
| E12 | VT06 | Legacy hours retained/admin visible, invalid update rejected | 400 edits; deactivate allowed | Legacy kept; invalid hours not activated | PASSED |
| F01-capacity-equal | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F02-capacity-over | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["SUC_CHUA"]} | PASSED |
| F03-equal-individual | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F04-over-individual | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["CAN_NANG_TUNG_CON"]} | PASSED |
| F05-equal-total | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F06-over-total | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["TONG_CAN_NANG"]} | PASSED |
| F07-unlimited-individual | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F08-unlimited-total | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F09-unlimited-both | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F10-missing-weight | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":false,"Ly_Do":["THIEU_CAN_NANG"]} | PASSED |
| F11-dog-only | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F12-cat-only | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["LOAI_THU"]} | PASSED |
| F13-mixed-species | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["KHAC_LOAI"]} | PASSED |
| F14-mixed-owner | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":true,"Ly_Do":["KHAC_CHU"]} | PASSED |
| F15-missing-owner | Guest/pure | Pure standard group check | false | {"Phu_Hop":false,"Du_Du_Lieu":false,"Ly_Do":["THIEU_CHU_HOAC_LOAI"]} | PASSED |
| F16-different-weights | Guest/pure | Pure standard group check | true | {"Phu_Hop":true,"Du_Du_Lieu":true,"Ly_Do":[]} | PASSED |
| F17 | Guest/pure | Helpers type/room/price validity and caller TX | No side effects/ownership | All helpers verified; caller TX retained | PASSED |
| G01 | Guest/pure | Guest admin401 | 401 | All401 | PASSED |
| G02-type-writer-VT01 | VT01 | Only VT06 type writes | 403 | 403 | PASSED |
| G02-type-writer-VT02 | VT02 | Only VT06 type writes | 403 | 403 | PASSED |
| G02-type-writer-VT03 | VT03 | Only VT06 type writes | 403 | 403 | PASSED |
| G02-type-writer-VT04 | VT04 | Only VT06 type writes | 403 | 403 | PASSED |
| G02-type-writer-VT05 | VT05 | Only VT06 type writes | 403 | 403 | PASSED |
| G03-state-VT01 | VT01 | State roles denied | 403 | 403 | PASSED |
| G03-state-VT02 | VT02 | State roles denied | 403 | 403 | PASSED |
| G03-state-VT04 | VT04 | State roles denied | 403 | 403 | PASSED |
| G04 | VT03 | Missing branch assignment denies staff scope | 403 | 403 | PASSED |
| G05 | VT06 | CSRF missing/invalid | 403 | Both403 | PASSED |
| G06 | Guest/pure | Method/action contract | 405/404 | 405/404 | PASSED |
| G07 | VT06 | Malformed JSON body | 400 | All400 | PASSED |
| G08 | Guest/pure | Invalid query arrays/types/missing | 400 | All400 | PASSED |
| G09 | Guest/pure | SQL injection cannot broaden | Empty/404 | Empty/404 | PASSED |
| G10 | VT06 | Concurrent IDs | Two201 distinct IDs | [{"Ma_Loai_Phong":"LP11","Ten_Loai_Phong":"Parallel A","Loai_TC_Tiep_Nhan":null,"Suc_Chua_Toi_Da":2,"Can_Nang_Toi_Da_Kg":"10.00","Tong_Can_Nang_Toi_Da":"15.00","Mo_Ta":null,"Ngay_Tao":"2026-12-12 15:12:22","Ngay_Cap_Nhat… (đầy đủ trong JSON) | PASSED |
| G11 | VT06 | Concurrent same hours | 201/409 | [201,409] | PASSED |
| G12 | VT06 | Concurrent normalized room name | 201/409 | [201,409] | PASSED |
| G13 | VT06 | Rollback after required failure | No row/TX/lock leak | Rollback clean | PASSED |
| G14 | VT05 | Reject whole request with forbidden fields | 400, unchanged | All hashes unchanged | PASSED |
| G15 | Guest/pure | No history mutation / generated snapshot preserved | All history hashes same | {"ct_dat_phong":{"count":4,"sha256":"83e2e86e440285eacc8493dbf632114a48d251b91435647c2e8f38aeec3a1e3d"},"ct_tc_dat_phong":{"count":5,"sha256":"2e2857a5c3204b5ae701ae499b4fecb0bcac7a3b1edb082889ac5c6a892dad6c"},"cthd":{"c… (đầy đủ trong JSON) | PASSED |
| G16 | Guest/pure | Database failure is safe500 | 500 | {"success":false,"message":"Máy chủ không thể xử lý yêu cầu.","data":null,"csrf_token":"8ff391f029271f4b77c83cd7edb00ed5c496f5185ae7c26db52b6cf1761a496e"} | PASSED |
| G17 | Guest/pure | Catalog has constant three queries, not N+1 | 3 | {"types":4,"select_queries":3} | PASSED |
| G18 | Guest/pure | PHP syntax all new files | Eleven linted | Eleven PHP files syntax valid | PASSED |
| H01 | Guest/pure | F12 regression | 200 | F12 public/admin unchanged | PASSED |
| H02 | Guest/pure | F14 regression | 25.000 | F14 unchanged | PASSED |
| H03 | Guest/pure | F16/F18 regression and NULL semantics | NULL unknown; public/admin work | F16/F18 read intact; NULL unknown preserved | PASSED |
| H04 | Guest/pure | Authentication me/logout/me | 200/200/401 | Auth unchanged | PASSED |
| INTEGRATION-CROSS-MODULE-LOCKING | — | — | Real consumer UI/booking follows contract | After merge and consumer wiring required | NOT_TESTED |
| INTEGRATION-DINH-UI | — | — | Real consumer UI/booking follows contract | After merge and consumer wiring required | NOT_TESTED |
| INTEGRATION-LUONG-BOOKING | — | — | Real consumer UI/booking follows contract | After merge and consumer wiring required | NOT_TESTED |
| INTEGRATION-MY-UI | — | — | Real consumer UI/booking follows contract | After merge and consumer wiring required | NOT_TESTED |
| LIVE-NO-WRITES | — | — | — | {"before":{"bang_gia_luu_tru":{"count":12,"sha256":"40dcad6348bd44fc8ae223cf5c15e4e8b78fcd8d2b2429669bf41937520be0b2"},"bien_dong_tk":{"count":197,"sha256":"531864e50f0942f46382018c68a9442cbeb5490945d5c3886c775144523cdc3… (đầy đủ trong JSON) | PASSED |
| PROTECTED-FILES | — | — | — | {"app/Models/ChiNhanh.php":"d3e72261dc2f020e5d0726f921de882287815b38c9c1b7bd4427fa2ebc509a81","app/Controllers/ChiNhanhController.php":"435299ace576f966906c4e249efada7b0678f649b9bae9e0ced3c1f08b6e01c9","public/api/chi-nh… (đầy đủ trong JSON) | PASSED |
