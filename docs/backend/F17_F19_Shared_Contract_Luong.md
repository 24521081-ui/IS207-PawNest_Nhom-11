# Minh/Lương — PHP contract lưu trú F17/F19 v1.0

> Cập nhật 14/12/2026 — API Contract 2.0 (Breaking Change): chỉ nhận action tiếng Việt; action tiếng Anh trả 404, không có alias. HTTP, dữ liệu, quyền và nghiệp vụ giữ nguyên. Xem [bảng chuyển đổi](../backend/ActionNaming-v2.md). Kết quả test cũ chỉ là bằng chứng lịch sử.


Các hàm dưới **đã có implementation và PASSED độc lập** (F01–F17, B09–12, E08, G13/G17 trong [TestReport](../testing/F17_F19_TestReport.md)). Không gọi HTTP nội bộ. Nguồn HTTP/quyết định [Backend](F17_F19_Backend.md); đây là giao diện PHP consumer, không khai báo class Service chưa tồn tại.

## Dependency Core từ bản merge fullstack

Consumer PHP dùng [Core xác thực hiện hành](../API_Auth.md#hợp-đồng-php-của-core-xác-thực) để xác thực và kiểm phạm vi trước khi gọi các helper lưu trú. Trong bản chuẩn hóa, exception nghiệp vụ của lưu trú là `LoiLuuTru`; chữ ký, DTO, điều kiện khóa và quy tắc transaction bên dưới vẫn áp dụng. Các class trong Shared Service Contract tiếp tục ở trạng thái đề xuất. [Đối chiếu và kiểm thử](../integration/luong-review/backend-vietnamese-naming-post-merge.md)

## Import và điều kiện chung

Caller ở `app/Controllers` tương lai:

```php
require_once __DIR__ . '/../Models/Phong.php';
require_once __DIR__ . '/../Models/BangGiaLuuTru.php';
$pdo = database();
$type = layThongTinLoaiPhong('LP02', $pdo);
$price = layGiaTheoGio('LP02', $pdo);
$result = kiemTraTieuChuanLuuTru($type, [
    ['Ma_KH'=>'KH01', 'Loai'=>'Chó', 'Can_Nang_Kg'=>'6.00'],
    ['Ma_KH'=>'KH01', 'Loai'=>'Chó', 'Can_Nang_Kg'=>'7.00']
]);
// Ví dụ shape input; Ma_KH/pet phải đọc/xác minh từ DB trong booking, không tin body FE.
```

Read helpers không phụ thuộc Session/request/JSON, không tự role guard, không ghi/CALL/giữ chỗ/mở/commit transaction. Caller chịu auth/action/owner/scope. PDO optional null dùng `database()` hiện có; khi caller có TX phải truyền đúng instance. `lock=true` đòi TX caller, không tự mở. Cột decimal giữ string2số lẻ, flagsbool, NULL đúng nghĩa theo loại.

Mã string chuẩn từ DB hoặc qua `maLuuTru()`: không rỗng, UTF-8≤20, không control. DTO type/room/price là snapshot; không bảo đảm giá/type/phòng không đổi sau khi đọc. Helper condition nhận row đầy đủ từ getter, không truyền mảng thiếu field hoặc giả dữ liệu FE.

## Chữ ký đã triển khai

| File | Chữ ký đầy đủ | Input/output và nghĩa |
|---|---|---|
| Models/LoaiPhong.php | `layThongTinLoaiPhong(string $id, ?PDO $pdo=null, bool $lock=false): array` | TypeAdmin đầy đủ; không có thì 404; optional FOR UPDATE dưới caller TX |
| Models/LoaiPhong.php | `kiemTraLoaiPhongTonTai(string $id, ?PDO $pdo=null): bool` | false chỉ khi mã không có, không nuốt DB lỗi |
| Models/Phong.php | `layThongTinPhong(string $id, ?PDO $pdo=null, bool $lock=false): array` | RoomAdmin kèm standards/branch state; không có thì 404; optional lock |
| Models/Phong.php | `kiemTraPhongTonTai(string $id, ?PDO $pdo=null): bool` | Mã tồn tại |
| Models/Phong.php | `kiemTraPhongThuocChiNhanh(array $room, string $branch): bool` | So mã nhánh chuẩn DB, không cấp quyền caller |
| Models/Phong.php | `kiemTraPhongHoatDong(array $room): bool` | Branch active + room chưa Ngừng Hoạt Động; **maintenance/cleaning vẫn true**, không nói bookable/empty |
| Models/LoaiPhong.php | `kiemTraSucChuaPhong(array $type, int $count): bool` | Count>0 và≤capacity; count thiếu/0 không phù hợp |
| Models/LoaiPhong.php | `kiemTraCanNangTungThuCung(array $type, ?string $weight): bool` | Một weight kg string≤9999.99; NULL limit không giới hạn; NULL weight false khi có per-limit |
| Models/LoaiPhong.php | `kiemTraTongCanNang(array $type, ?string $total): bool` | Tổng weight kg≤999999.99; NULL total-limit không giới hạn; NULL total false khi có limit |
| Models/LoaiPhong.php | `kiemTraLoaiThuCungPhuHopPhong(array $type, string $species): bool` | Chó/Mèo; NULL tiếp nhận của type nhận cả hai, unknown species false |
| Models/LoaiPhong.php | `kiemTraTieuChuanLuuTru(array $type, array $pets): array` | Group danh-sach có Ma_KH/Loai/Can_Nang_Kg; trả `{Phu_Hop:bool,Du_Du_Lieu:bool,Ly_Do:string[]}` |
| Models/BangGiaLuuTru.php | `layBangGiaTheoLoaiPhong(string $id, bool $activeOnly=true, ?PDO $pdo=null): array` | PriceAdmin[] theo giờ/mã; type không có thì 404; có thể đọc legacy giờ để quản lý |
| Models/BangGiaLuuTru.php | `layThongTinGoiLuuTru(string $id, ?PDO $pdo=null, bool $lock=false): array` | PriceAdmin, không có thì 404; optional FOR UPDATE dưới TX |
| Models/BangGiaLuuTru.php | `layGiaTheoGio(string $id, ?PDO $pdo=null): array` | Active valid1h PriceAdmin;409 nếu không có; caller đã xác minh type tồn tại |
| Models/BangGiaLuuTru.php | `kiemTraGoiGiaHopLe(array $price, string $typeId): bool` | Đúng type, active, supported1/24/72/168, giá>0; không tính tiền |
| Models/LoaiPhong.php | `kiemTraLoaiPhongDuDieuKienCongKhai(string $id, ?string $branch=null, ?PDO $pdo=null): bool` | Có public catalog record tại nhánh hoặc ít nhất một nhánh; missing/notpublic false; không kha-dung |
| Models/Phong.php | `kiemTraPhongCoLichChuaKetThuc(string $id, ?PDO $pdo=null): bool` | Child3state active hoặc actual nhận-chưa trả; room đã tồn tại là precondition, false nếu không active row |
| Models/Phong.php | `kiemTraPhongDangLuuTru(string $id, ?PDO $pdo=null): bool` | Child Đang Lưu Trú hoặc actual nhận-chưa trả, không dựa Phong.Trang_Thai |
| Models/BangGiaLuuTru.php | `kiemTraGoiGiaDaDuocSuDung(string $id, ?PDO $pdo=null): bool` | Bất kỳ CT tham chiếu; không bỏ qua completed/canceled; precondition price tồn tại |

Tổng hợp nhiều thú: không cộng số thú của các booking khác nhau; truyền từng group của cùng CT. Ma_KH các pet phải cùng nhau, loài phải Chó/Mèo và cùng loài. Hàm pure chỉ so dữ liệu caller cung cấp, **không xác minh ownership thật trên DB**. Khi có bất kỳ giới hạn cân nặng cần cân nặng từng pet; missing không bằng0 và Phu_Hop=false, Du_Du_Lieu=false. Nếu cả limitNULL, weight không cần để kiểm criteria; vẫn cần owner/species/count. Hàm không chứng nhận đủ điều kiện **đặt phòng**, chỉ criteria.

`Ly_Do` là mã: SUC_CHUA, DU_LIEU_THU, THIEU_CHU_HOAC_LOAI, LOAI_THU, THIEU_CAN_NANG, CAN_NANG_KHONG_HOP_LE, CAN_NANG_TUNG_CON, TONG_CAN_NANG, KHAC_CHU, KHAC_LOAI. Boolean Phu_Hop=false khi có bất kỳ lỗi; Du_Du_Lieu mô tả thiếu/sai dữ liệu cần kiểm, không thay cho Phu_Hop.

PriceAdmin: Ma_BG,Ma_Loai_Phong,Ten_Goi string; So_Gio int; Don_Gia string2decimal; Dang_Hoat_Dongbool. TypeAdmin: ID/name/pet/limits/description/timestamps, không state. RoomAdmin có branch/type/state/area/timestamps và standards, không dữ liệu cá nhân. Giá gói theo phòng, không nhân count pets. Không tối ưu gói hoặc tính phí thực tế.

Exception: `LoiLuuTru extends RuntimeException`, getCode400/404/409 theo điều kiện; `PDOException` propagate, không thànhfalse/empty/0; `LogicException` khi lock/TX/allowlist sai; `TypeError` khi PHP caller sai kiểu. Getter missing khác limitNULL/price missing. HTTP adapter che PDO thành500 chung; consumer không trả rawPDO message cho FE. Helper predicate precondition mã tồn tại dùng riêng existence/getter trước, không coi false là DB đã đọc thành công nếu có exception.

## Hàm query/ghi nội bộ và quyền transaction

Query thực tế có `danhSachLoaiPhong(array $filters=[], bool $public=false, ?PDO $pdo=null):array` (public nonempty ba SELECT cố định), `danhSachPhong(array $f=[], ?PDO $pdo=null):array`, `danhSachBangGiaLuuTru(array $f=[], ?PDO $pdo=null):array`. Filter phải được caller validate theo contract HTTP hoặc `boLocLuuTru()` ở Controller khi dùng trong adapter; không gọi admin query rồi trả cho public thiếu guard.

`kiemTraAnhHuongTieuChuanPhong(string $typeId,array $proposed,PDO $pdo):void` yêu cầu TX, khóa rooms/activebooking/pets, ném409 nếu unsafe/missing/parentterminal inconsistency; không sửa group. Controller đã khóa type và gate trước gọi. `canhBaoBangGiaLuuTru(string $typeId,PDO $pdo):array` đọc active validpackages, trả warningstruct, không tự sửa giá.

Write internals: `themLoaiPhong(array $input,PDO $pdo):string`, `themPhong(array $input,PDO $pdo):string`, `themGoiGiaLuuTru(array $input,PDO $pdo):string`, `capNhatLuuTru(string $entity,string $id,array $input,array $current,PDO $pdo):void`. Chỉ dùng sau guard/validation/locks của Controller F19; không phải API bypass role cho caller tùy ý. `sinhMaLuuTru(string $entity,PDO $pdo):string` yêu cầu TX + gate, entity type/room/price allowlist. `giaoDichLuuTru(callable $work,?PDO $pdo=null):array` tại Controller sở hữu transaction, cấm nested; không gọi nó trong TX booking đã mở.

Guard thuần `maLuuTru`, `soNguyenLuuTru`, `soThapPhanLuuTru`, `loaiThuLuuTru`, `tenLuuTru` kiểm format/schema; `donViNhoLuuTru` chỉ nhận decimal canonical hai số lẻ do guard/DB trả, chuyển cents/0.01kg. Metadata SQL `bangLuuTru`, `truongPhongLuuTru`, `dieuKienLichLuuTruChuaXong` không nhận identifier user. `trungTenLuuTru` kiểm duplicate trong writer gate, không mở TX.

## Quy ước khóa cho module đặt lịch tương lai

F19 gate `GET_LOCK('paw_nest:f19:write',5)` trước transaction READ COMMITTED; từ chối TX lồng, cùng PDO, finally RELEASE_LOCK. Sinh mã/trùng tên/trùngtype-hours/criteria/used-check serialize giữa writer F19. Gate chưa thay thế row lock; chỉ writers tuân thủ contract được bảo đảm, SQL ngoài module có thể vượt qua.

**CONTRACT_REQUIRED / IMPLEMENTATION_REQUIRED cho booking:** trước khi tạo/sửa/cancel/checkin/out booking có thể ảnh hưởng quản trị, hai owner thống nhất dùng cùng gate F19 trước bất kỳ lock/TX phòng. Sau đó cùng PDO: branch F12 → type (mã ổn định) → các physical rooms theo mã → price → booking details/pets; kiểm lại branch/state/type/criteria/giá và snapshot ngay dưới khóa, giữ tới commit/rollback. Criteria cap-nhat của F19 giữ type→rooms→activeCT/pets; gate chung loại tranh chấp vòng trong nhóm. Booking nhiều branch/type cần chốt thứ tự/idempotency đầy đủ, chưa wiring.

Stored procedure `sp_xac_nhan_dat_phong` hiện khóa CT trước room và giữ chỗ, khác thứ tự toàn contract này; **chưa CALL hoặc sửa SP trong task**. Owner booking phải refactor/wrap bằng khóa đầu vào đúng và drain cursor nếu CALL, không tự ghép rồi tuyên bố race-free. Auth register có TX riêng, không nhúng vào TX booking. Booking phải khóa tài nguyên trước tạo CT, không chỉ khóa khi SP xác nhận sau khi lịch đã được tạo. Kiểm actual/unfinished lại khi admin cap-nhat.

F19 test thực tế hai server chứng minh them ID/duplicate-name/duplicate-hours giữa writers F19, và kiểm TX caller/rollback. `INTEGRATION-CROSS-MODULE-LOCKING` NOT_TESTED; không chứng nhận chống xung đột với module booking chưa triển khai. Không giữ named lock/TX chờ người dùng/thanh toán, không tự retry CALL giữa TX. Quy ước triển khai booking cuối cùng cần Minh/Lương review trước ghép.

## Ownership, NULL và dependency Auth

Loại phòng NULL nhận cả chó và mèo theo Q04; grooming NULL tiếp tục unknown theo xác nhận trước của Minh, không đổi helper grooming. Phòng khác loài vẫn cấm dù loại nhận cảhai. Owner/pet phải đọc từ Lương khi booking: yeuCauDangNhap/nguoiDungHienTai để lấy Ma_KH actor, đọc Thu_Cung theo DB, kiểm belongs/current active, không tin Ma_KH/Ma_TC/weight trong request; staff flow phải chốt actor/scope riêng. Chưa triển khai lookupService giả hoặc petCRUD.

Chưa có helper allocation/availabilityrange/createbooking/hold/checkin/checkout/tínhtiền vì ngoài F17/F19. Không đánh dấu stub IMPLEMENTED. F17 chỉ catalog standards/prices; F19 thay cấu hình không sửa snapshot `CT_Dat_Phong` hoặc generated fields. Consumer cần các cột giá/giờ snapshot hiện có khi xác nhận giao dịch, không dùng giá master mới để tính lại lịch cũ.

Prompt Lương/Minh:

> Đọc docs/backend/F17_F19_Shared_Contract_Luong.md cùng Backend/TestReport. Require Model Phong/BangGiaLuuTru, dùng PDO caller và row standards đầy đủ. Lưu trúNULLtype=both, groomingNULLunknown giữ nguyên. Puregroup check không thay xác minh owner/pet DB. Không dùng predicatecatalog/room-enabled như kha-dung. Booking tương lai cần review cùnggate/thứtựrowlocks/snapshot trước wiring; không gọi HTTP nội bộ hoặcControllerwriter trong TX đang mở. Chạy INTEGRATION-LUONG-BOOKING/CROSS-MODULE-LOCKING khi có consumer thật.
