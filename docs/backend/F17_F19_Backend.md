# F17 + F19 — Backend lưu trú v1.0

> Để gọi các endpoint hiện hành sau merge, dùng [danh mục API và Core xác thực](../API.md) cùng [bản đồ FE–BE](../../.agents/skills/pawnest-integration/references/feature-map.md). Các kết quả triển khai và kiểm thử theo ngày bên dưới thuộc mốc trong từng mục.

> Cập nhật 14/12/2026 — API Contract 2.0 (Breaking Change): chỉ nhận action tiếng Việt; action tiếng Anh trả 404, không có alias. HTTP, dữ liệu, quyền và nghiệp vụ giữ nguyên. Xem [bảng chuyển đổi](../backend/ActionNaming-v2.md). Kết quả test cũ chỉ là bằng chứng lịch sử.


## Kết quả và phạm vi

Minh giao ngày 12/12/2026, deadline 13/12/2026; Backend Skill 1.0.1 / Integration Skill 1.0.0-rc.1, base `main@7b16000` cùng working tree. Owner/editor source mới: Minh; Mỹ nhận F17, Định nhận F19, Lương nhận PHP contract/biên Auth–pet. **IMPLEMENTED** toàn bộ F17.01–06/F19.01–16 trong yêu cầu. **134 PASSED, 0 FAILED, 0 BLOCKED, 4 nhóm NOT_TESTED**, lần cuối `2026-12-12T15:12:27+07:00`. FE **NOT_CONNECTED**, chưa API_CONNECTED/INTEGRATION_TESTED/ACCEPTED.

19 action HTTP đã kiểm độc lập; API đủ điều kiện **READY_FOR_INTEGRATION ở phạm vi FE gọi API độc lập đã test**, consumer review contract và nối UI còn PENDING. Module booking thực tế và tranh chấp xuyên module **chưa sẵn sàng để chứng nhận tích hợp**. Không có blocker triển khai Backend danh mục/quản trị.

Không tạo booking, phân phòng, giữ phòng, kiểm phòng trống theo thời gian, check-in/out, tính tiền, cọc/voucher/thanh toán/hóa đơn hoặc F07/F20. Khách chọn **loại phòng**, không Ma_Phong vật lý. `Sẵn Sàng` chỉ là trạng thái vận hành; không trả trường hoặc thông báo “còn phòng trống”.

## Tài liệu/source đã đọc

- `AGENTS.md`, `.agents/skills/pawnest-development/SKILL.md`, `.agents/skills/pawnest-integration/SKILL.md`.
- Backend reference thực tế: `references/Nhóm kiến trúc và quy chuẩn lập trình/{architecture,coding-conventions}.md`; `references/Database và Transaction/{database,transaction}.md`; `references/Xác thực phân quyèn/authentication.md`; `references/Quy tắc nghiệp vụ cho codex/business-rules.md`; `references/Kiểm thử và quản lý quyết định codex/{pending-decisions,testing}.md`; `references/API và kết nối Frontend/api-contract.md`; `Service Contract và phối hợp Backend codex/{service-contract,dependency-matrix,integration-contract}.md`.
- Integration references `team-ownership.md`, `feature-map.md`, `transport-auth.md`, `handover.md`, `contract-template.md`. Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx` vắng trong checkout, đã tìm file ẩn; đối chiếu nhóm hàng 13–20 cùng nhiệm vụ F17/F19 Minh/Mỹ/Định, tiêu chí nghiệm thu từ yêu cầu. Deadline lấy từ task, không xác nhận đã đọc ô Excel. Không tìm thấy Use Case/ERD/sơ đồ riêng.
- `docs/NhatKyThucHien-Minh.md`, `docs/backend/F12.01.01.md`, `F14.md`, `F16_F18.md`, `docs/API.md`, `PhanQuyen.md`; Models/Controllers/API F12/F14/F16/F18, Auth/Core/TaiKhoan/AuthController, `config/database.php`, `public/js/Chung.js`.
- `database/01_Tables.sql`, `08_Sample_Data_v3.sql`, các trigger phòng trong `03_Triggers.sql`, ba hàm giờ/chu kỳ24h/phụ thu trong `02_Functions.sql`, `sp_xac_nhan_dat_phong` trong `04_Procedures.sql`. Không CALL nghiệp vụ trong F17/F19.

Live MySQL8.4.11/paw_nest/utf8mb4, PHP8.2.12. SHOW CREATE mười bảng yêu cầu khớp DDL chính thức khi tạo trên instance test; bảng Loai_Phong không có Trang_Thai. Không có gói legacy ngoài 1/24/72/168 ở live tại khảo sát. Mã LP01…03/P0101…P0406/BG11…34. Live chỉ SELECT/metadata/hash, không import/schema/ghi nghiệp vụ hoặc sửa credential. Seed V3/header v4 chưa đồng nhất, dùng source hash báo cáo để đối chiếu hai máy.

## Quyết định Q01–Q22 — CONFIRMED bởi Minh ngày 12/12/2026

| Q | Triển khai thực tế | Source chính | Test |
|---|---|---|---|
| 01 | Khách chọn loại; public không Ma_Phong/kha-dung | LoaiPhong Model | A14 |
| 02 | Sinh LP/P/BG dưới named lock, số string, PK≤20 | sinhMaLuuTru | B01,C04,G10–12 |
| 03 | Role và scope theo Auth DB | ba Controller | B08,C02–05,D01–03,E03,G01–05 |
| 04 | Loai_Phong.NULL nhận Chó và Mèo | loaiThuLuuTru/kiểm loại | A04,F11–14,H03 |
| 05 | NULL giới hạn không bằng0; giá trị khai báo >0 | guards/standard helper | B03,B06,F03–10 |
| 06 | Mỗi nhóm cùng chủ/cùng loài/đủ sức chứa/cân nặng | kiemTraTieuChuanLuuTru | F01–16,B09–12 |
| 07 | Giá theo phòng/gói, không nhân số thú | public giá, không tính tiền | A13,F17 |
| 08 | Ghi/activate gói chỉ1/24/72/168; không sửa/xóa legacy tự động | gioGoiLuuTru | E02,E04,E12 |
| 09 | Public bắt buộc active valid1h; admin chưa giá vẫn có | danhSachLoaiPhong | A11,B02,C10,E01 |
| 10 | Avg dài cao hơn ngắn chỉ warning, không từ chối | canhBaoBangGiaLuuTru | E10 |
| 11 | Phòng mới Sẵn Sàng, không khẳng định trống | themPhong | C04,D08 |
| 12 | Ma_CN phòng bất biến | duLieuLuuTru | C11,G14 |
| 13 | Có lịch chưa kết thúc chặn đổi loại | xuLyPhong | C13–14 |
| 14 | Tiêu chuẩn mới kiểm từng CT thuộc mọi phòng cùng loại, từ chối toàn request khi sai/thiếu | kiemTraAnhHuongTieuChuanPhong | B09–12,G14–15 |
| 15 | Lịch chưa kết thúc chặn bảo trì/ngừng | kiểm lịch/xuLyPhong | D05 |
| 16 | Đang ở chặn vệ sinh/bảo trì/ngừng | kiểm occupancy/xuLyPhong | D04 |
| 17 | Nhánh inactive ẩn public, chặn them/reactivate; staff vẫn xem | public EXISTS/khoaNhanhPhong | A11-LP03,C06,D07,D09 |
| 18 | Không thêm state cho loại; cung cấp theo phòng/nhánh/giá | LoaiPhong Model | B01,A11 |
| 19 | Không DELETE ba bảng, room ngừng/price ngừng áp dụng | allowlist endpoint | G06,E05–07 |
| 20 | So_Gio bất biến khi có bất kỳ CT tham chiếu, kể cả đã hủy | kiểm gói sử dụng | E08–09 |
| 21 | Chưa chọn nhánh có ít nhất một nhánh đủ điều kiện | public EXISTS | A01,A03,A10 |
| 22 | Cleaning/maintenance vẫn catalog, không đồng nghĩa nhận ngay | public room condition | A12,A14,D08 |

**Điểm lệch Q04 cần giữ rõ:** yêu cầu mới nói “thống nhất grooming”, nhưng xác nhận trước của Minh và source F16/F18 thực tế coi NULL grooming là **chưa xác định**. F17/F19 áp dụng quyết định mới **cho Loai_Phong**, không thay grooming hoặc các helper của nó. Test H03 xác nhận grooming không đổi. Lưu trú chỉ ghi `Chó`, `Mèo`, `null`; không ghi literal `Cả Hai` vào Loai_Phong vì trigger phòng hiện xem non-NULL như một loài cụ thể. Chuẩn hóa whitespace tái dùng `chuanHoaTenDichVu()`, phần policy pet lưu trú cần wrapper riêng vì ngữ nghĩa NULL khác.

Quy tắc bổ sung theo task: partial cap-nhat, no-op không UPDATE timestamp; trùng tên theo whitespace chuẩn hóa và collation `utf8mb4_0900_ai_ci`, không tự bỏ dấu; tên loại toàn hệ thống, tên phòng trong cùng chi nhánh (kể cả phòng ngừng). Không có dữ liệu đủ để xác nhận thì bảo thủ trả409 khi sửa tiêu chuẩn; không tự sửa pet/lịch. Các lựa chọn kỹ thuật đã triển khai không tự được gọi là xác nhận của consumer.

## File và kiến trúc

```text
app/Models/LoaiPhong.php                  # PDO/criteria, public catalog, guard/SQL allowlist/sinh mã
app/Models/Phong.php                      # SQL phòng, kiểm lịch/occupancy/ảnh hưởng tiêu chuẩn
app/Models/BangGiaLuuTru.php               # SQL gói giá, used-check và cảnh báo giá chính xác
app/Controllers/LoaiPhongController.php   # validate, type CRUD, transaction F19
app/Controllers/PhongController.php       # role/scope, room CRUD và state machine
app/Controllers/BangGiaLuuTruController.php # price CRUD/state/used-hours/warnings
public/api/loai-phong.php                 # 7 action HTTP danh mục/loại
public/api/phong.php                      # 6 action HTTP phòng nội bộ
public/api/bang-gia-luu-tru.php            # 6 action HTTP giá
test/F17_F19.php                          # runner MySQL/mirror/session riêng, hai PHP server
test/F17_F19_cases.php                    # fixture, HTTP/logic/concurrency/history/regression
docs/backend/F17_F19_Backend.md           # contract tổng hợp và đối chiếu Q01–22
docs/backend/F17_Handover_My.md           # consumer guide F17 cho Mỹ
docs/backend/F19_Handover_Dinh.md         # consumer guide F19 cho Định
docs/backend/F17_F19_Shared_Contract_Luong.md # chữ ký PHP/locking cho Lương/Minh
docs/testing/F17_F19_TestReport.md         # báo cáo nhóm và case chi-tiet
docs/testing/F17_F19-results.json          # expected/actual/schema/hash/cleanup thực tế
docs/NhatKyThucHien-Minh.md                # chỉ append mục F17/F19
```

Không sửa source/báo cáo F12/F14/F16/F18, Auth/PDO/SQL, frontend hoặc router. Model giữ SQL/criteria, Controller validate/guard/điều phối, endpoint kiểm method/action/CSRF/JSON/status. Không thêm framework/Service Layer/dependency. Danh mục nhiều loại dùng **ba SELECT cố định** (types/giá/nhánh), không N+1; public dùng EXISTS để không nhân loại phòng và DISTINCT để không nhân nhánh. Bảng liên kết thú chỉ đọc, không serialize dữ liệu pet/booking ra API.

## Schema mapping và lịch chưa kết thúc

Loai_Phong là chuẩn chung (sức chứa UINT, per-weight DECIMAL6,2, total-weight DECIMAL8,2; nullable, không state). Phong giữ branch/type/name/state/area≤10; Ma_CN immutable. Bang_Gia_Luu_Tru có UNIQUE(type,hours), DECIMAL15,2>0, bool active. Giá theo phòng, không có cột đơn giá mỗi thú.

CT_Dat_Phong trạng thái `Chờ Xác Nhận`, `Đã Giữ Chỗ`, `Đang Lưu Trú` được xem là chưa kết thúc; bổ sung kiểm `Nhan_Phong_Thuc_Te IS NOT NULL AND Tra_Phong_Thuc_Te IS NULL` để không bỏ sót dữ liệu không nhất quán. Không dùng thời gian dự kiến để tự kết thúc. Đang lưu trú nếu CT state đó **hoặc** đã nhận thực tế/chưa trả. Nếu parent Dat_Lich terminal nhưng child chưa kết thúc, thao tác đổi tiêu chuẩn trả409 yêu cầu đối soát, không âm thầm bỏ qua child hoặc tự sửa trạng thái.

Thay đổi tiêu chuẩn khóa các phòng liên quan theo mã, truy vấn mọi CT chưa kết thúc và pets theo tập, nhóm **theo Ma_CT_DP**. Nhóm thiếu pet/type/owner/weight cần thiết không được coi phù hợp. Weight không cần khi cả hai giới hạn đều NULL; nếu khai báo bất kỳ giới hạn thì missing weight là thiếu dữ liệu. Kiểm chủ group từ dữ liệu đọc đối chiếu chủ lịch để không duyệt tiêu chuẩn trên group hỏng; không tạo nghiệp vụ kiểm chủ/booking mới.

Các cột snapshot `Don_Gia_Khi_Dat`, `So_Gio_Goi_Khi_Dat`, `Gia_Gio_Khi_Dat`, `So_Luong_Tinh_Gia`, `So_Phut_Ngoai_Goi` và generated `Tien_Ngoai_Goi/Thanh_Tien` không UPDATE. F19 không hủy/di chuyển lịch hoặc sửa giá lịch sử. Trigger `trg_phong_bu` chỉ chặn bảo trì/ngừng khi CT Đang Lưu Trú; Controller bổ sung vệ sinh, actual check-in chưa trả, và các trạng thái chưa kết thúc khác theo Q.

## Contract HTTP chung

JSON UTF-8, `Cache-Control: no-store`, cùng origin, envelope `success,message,data,csrf_token`. Token string64 ký tự từ Session hiện hữu; không giả định null. POST JSON object có role+CSRF trước ghi; GET public không yêu cầu CSRF header/login. Role từ Auth DB; Ma_CN request chỉ là lựa chọn cần kiểm scope. Không trust Ma_VT/Ma_NV giả trong request. Body ghi ngoài allowlist từ chối toàn bộ.

| HTTP | Ý nghĩa |
|---|---|
| 200 | Đọc/cập nhật/no-op/empty danh-sach thành công, kể cả có warning |
| 201 | Tạo mới thành công, kể cả có warning giá |
| 400 | Thiếu/sai input/array/format/range/field cấm/body không object |
| 401 | Chưa login gọi admin |
| 403 | Sai role/scope/CSRF, nhân viên thiếu nhánh khi cần scope |
| 404 | Mã không có hoặc loại/gói public không đủ điều kiện; action sai |
| 405 | Sai method, header Allow tương ứng |
| 409 | Trùng tên/gói, lịch còn hiệu lực, occupancy, chuyển state sai, dữ liệu group không đủ/không nhất quán, lock bận |
| 500 | Lỗi PDO/server, message chung; không SQL/stack/credential |

Giá/weight trả decimal string hai số lẻ; UINT trả JSON integer, flags bool thật, NULL thật. Name normalize Unicode whitespace, max theo schema. Price/weight ghi nhận string hoặc JSON integer chính xác, không float/exponent/comma/âm/0; nullable chỉ các giới hạn/loại/mô tả. UTC/timezone chưa chốt toàn hệ thống, datetime admin giữ MySQL `YYYY-MM-DD HH:mm:ss`, không giả offset. Unknown query không cấp quyền; chỉ filter đã liệt kê có hiệu lực, không nối giá trị user vào SQL.

### Toàn bộ 19 action chính thức

| Endpoint `/api/` | Method/action | Role | Input | data |
|---|---|---|---|---|
| loai-phong.php | GET danh-sach-cong-khai | Public | filter F17 | TypePublic[] |
| loai-phong.php | GET chi-tiet-cong-khai | Public | ma_loai_phong + filter | TypePublic |
| loai-phong.php | GET chi-nhanh-cung-cap | Public | ma_loai_phong + filter | `{Ma_CN,Ten_CN}[]` |
| bang-gia-luu-tru.php | GET danh-sach-cong-khai | Public | ma_loai_phong + filter | PublicPrice[] |
| loai-phong.php | GET danh-sach | VT05/06 | keyword/type/criteria filters | TypeAdmin[] |
| loai-phong.php | GET chi-tiet | VT05/06 | ma_loai_phong | TypeAdmin |
| loai-phong.php | POST them | VT06 | type them fields | TypeAdmin,201 |
| loai-phong.php | POST cap-nhat | VT06 | Ma_Loai_Phong + partial fields | TypeAdmin |
| phong.php | GET danh-sach | VT02/03/05/06 | ma_cn,ma_loai_phong,trang_thai,keyword | RoomAdmin[] scoped |
| phong.php | GET chi-tiet | VT02/03/05/06 | ma_phong | RoomAdmin scoped |
| phong.php | GET tong-hop | VT02/03/05/06 | room filters | `{Tong_So_Phong_Vat_Ly:int,Theo_Trang_Thai:map<string,int>}` |
| phong.php | POST them | VT05/06 | Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc | RoomAdmin,201 |
| phong.php | POST cap-nhat | VT05/06 | Ma_Phong + partial fields | RoomAdmin |
| phong.php | POST cap-nhat-trang-thai | VT03/05/06 | Ma_Phong,Trang_Thai | RoomAdmin |
| bang-gia-luu-tru.php | GET danh-sach | VT05/06 | ma_loai_phong,so_gio,dang_hoat_dong | PriceAdmin[] |
| bang-gia-luu-tru.php | GET chi-tiet | VT05/06 | ma_bg | PriceAdmin |
| bang-gia-luu-tru.php | POST them | VT06 | Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia | `{Goi_Gia:PriceAdmin,warnings:Warning[]}`,201 |
| bang-gia-luu-tru.php | POST cap-nhat | VT06 | Ma_BG + Ten_Goi/So_Gio/Don_Gia partial | `{Goi_Gia,warnings}` |
| bang-gia-luu-tru.php | POST cap-nhat-trang-thai | VT06 | Ma_BG,Dang_Hoat_Dong bool | `{Goi_Gia,warnings}` |

Mọi action trong bảng đã PASSED HTTP độc lập. Quyền room VT02/03/05 giới hạn Ma_CN từ Auth; nếu client truyền nhánh khác403, không tự đổi thành nhánh mình. Type/price standards global đọc cho VT05 không cần gán nhánh; VT02/03 chỉ nhận standards qua room họ được xem. VT04 chỉ public.

TypeAdmin: Ma_Loai_Phong,Ten_Loai_Phong,Loai_TC_Tiep_Nhan,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da,Mo_Ta,Ngay_Tao,Ngay_Cap_Nhat. TypePublic bỏ hai ngày, thêm `Goi_Gia:PublicPrice[]`, `Chi_Nhanh:{Ma_CN,Ten_CN}[]`.

PublicPrice: Ma_BG,Ma_Loai_Phong,Ten_Goi,So_Gio,Don_Gia. PriceAdmin thêm Dang_Hoat_Dong bool. RoomAdmin: Ma_Phong,Ma_CN,Ma_Loai_Phong,Ten_Phong,Khu_Vuc,Trang_Thai,Ngay_Tao,Ngay_Cap_Nhat,Ten_CN,Chi_Nhanh_Trang_Thai,Ten_Loai_Phong,Loai_TC_Tiep_Nhan,Suc_Chua_Toi_Da,Can_Nang_Toi_Da_Kg,Tong_Can_Nang_Toi_Da,Mo_Ta (mô tả tiêu chuẩn loại). Không pet/client/booking IDs.

Public danh-sach với filter không có kết quả trả200 `[]`; chi-tiet/public-price/branches loại không đủ điều kiện trả404, không bỏ qua kiểm public qua URL trực tiếp. Mẫu và validation consumer cụ thể ở [Mỹ](F17_Handover_My.md), [Định](F19_Handover_Dinh.md). Giá bằng0 bị từ chối trong lưu trú, khác grooming Q14 cho miễn phí.

## Transaction, khóa và tính toán

Controller sở hữu `giaoDichLuuTru`: reject nested, GET_LOCK `paw_nest:f19:write` 5giây, READ COMMITTED, begin → kiểm/lock → ghi → readback → commit; lỗi rollback và finally release. Model không commit con. Tất cả writer F19 dùng gate này; sinh mã so phần số string, LP/BG minimum2digits, P minimum4digits, không tràn số khi tớiVARCHAR20. Không DELETE nên không tái dùng mã theo luồng chuẩn. Writer SQL ngoài contract có thể phá bảo đảm tên/mã; không thêm schema/UNIQUE tên loại chuẩn hóa.

Phòng them/cap-nhat/state: branch qua helper F12 → type → room. Type criteria cap-nhat: type → các room theo mã → CT/group/pet liên quan. Price: type → price. Nội bộ writer F19 serialize bởi gate, tránh race check/insert/used-check; prepared placeholders và field allowlist, bool bind integer khi UPDATE. Runtime test SELECT/LOCK TABLES, INSERT/UPDATE chỉ ba bảng lưu trú, không cấp ghi lịch/history.

Future booking phải thống nhất cùng gate F19 trước khi khóa tài nguyên và dùng cùng PDO; chi tiết contract ở [Lương](F17_F19_Shared_Contract_Luong.md). `sp_xac_nhan_dat_phong` hiện khóa CT rồi room, chưa tuân thủ toàn bộ gate/type/price/snapshot policy này. Không CALL hoặc thay procedure; chưa tuyên bố chống race với booking chưa triển khai. Deadlock/error rollback toàn use case; không retry một phần.

DECIMAL giữ string; perweight6,2/total8,2 và price15,2 theo schema. So giá bình quân bằng `price_long_cents * hours_short > price_short_cents * hours_long`, không division float; trên PHP64bit đã xác minh, tích tối đa < 1.68e17. Tổng cân nặng cộng đơn vị0.01kg, không coi missing là0. Cảnh báo `HIGHER_HOURLY_AVERAGE` có Ma_BG_Ngan/Ma_BG_Dai và message; `MISSING_HOURLY_RATE` chỉ báo chưa công khai, không làm request thất bại. Không tính tiền giao dịch/tối ưu gói.

## Luồng xử lý

GET FE → API method/action/header/session token → Controller public filter hoặc Auth role/scope → Model prepared SQL → `database():PDO` → MySQL → DTO → JSON → `P.api`/consumer. Public không auth guard, admin dùng requireRole trước requireDataScope với mã DB.

POST them/type: endpoint role/CSRF/JSON → validate → gate/TX → check duplicate/sinh mã → INSERT → commit/readback →201. POST room-state: scope → branch/type/room lock → state machine → occupancy/unfinished check → UPDATE →200. POST criteria: kiểm toàn bộ group trước một UPDATE, fail409 không partial. POST price: used-hours/unique check →UPDATE/INSERT → warning exact →commit →200/201 dù có warning. FE reload dữ liệu thật sau success; không tự giả lưu/đổi tiền lịch sử.

## Đề xuất cập nhật Skill và hợp đồng chung

Editor Skill/API index chung của đợt này chưa chốt theo team-ownership. Theo lựa chọn trong yêu cầu, **không ghi trực tiếp Skill**, không tạo bản policy cạnh tranh: đề xuất trong chính mục này để Minh review trước merge.

- Đích `.agents/skills/pawnest-development/references/Quy tắc nghiệp vụ cho codex/business-rules.md`: thêm link tới bảng Q01–Q22 CONFIRMED ở tài liệu này, nêu scope lưu trú, NULL room=both, giữ grooming NULL=unknown; giữ policy ngoài task PENDING.
- Đích `references/Kiểm thử và quản lý quyết định codex/pending-decisions.md`: ghi ngày/người/phạm vi Q; đánh dấu consumer booking/gate và mismatch câu “thống nhất grooming” cần phân biệt scope, không tự supersede grooming.
- Shared service/dependency reference: dẫn các helper **thực tế** trong [Shared Contract](F17_F19_Shared_Contract_Luong.md), phân biệt proposal class cũ chưa có implementation.
- `docs/API.md`: đăng ký liên kết F17/F19 ở đây sau consumer review. Không tự sửa file chung ngoài editor đã xác nhận.

## Git, dependency và merge 13/12

Giữ main@7b16000; source trước task gồm F12/F14/F16/F18 chưa commit và reference đang chuyển thư mục. Không pull/stash/reset/commit/push/merge. Chỉ17 file mới ở cây trên và phần append nhật ký thuộc task. Git diff --stat thông thường không tính untracked mới, không nhầm các deletion Skill có trước là F17/F19.

Conflict chủ yếu nhật ký append và việc editor sau này cập nhật API/Skill; file code mới tách biệt. Protected SHA chứng minh code/test/bằng chứng cũ không đổi. `.agents` trong môi trường read-only và editor chưa chốt; đề xuất đã cụ thể ở trên, không yêu cầu phê duyệt để trì hoãn code đã được giao.

Dependency: Mỹ/Định UI INTEGRATION_REQUIRED; Lương/Minh booking locking/pet ownership IMPLEMENTATION_REQUIRED + INTEGRATION_REQUIRED; xác nhận cả hai máy/schema/timezone/casing Linux và consumer review CONTRACT_REQUIRED. Backend độc lập không bị block. Chưa thử browser/UI E2E, load lớn hoặc booking thật. Trước merge13/12: review diff/hash, consumer đọc đúng tài liệu, nối/test bốn nhóm còn lại, thống nhất editor Skill/API và booking gate trước khi wiring giao dịch. Không thay schema hoặc sửa module người khác để né dependency.
