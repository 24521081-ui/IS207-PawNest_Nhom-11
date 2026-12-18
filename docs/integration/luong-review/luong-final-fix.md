# Final Fix Backend Lương — LR-01 đến LR-06

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

> Các script, JSON, PDF và ảnh kiểm thử nêu tại mốc này được lưu trong bản sao dự phòng ngoài repository. Số liệu nghiệm thu lịch sử được giữ nguyên.

Hoàn tất ngày 17/12/2026 trên `BE/luong`, HEAD `910f7dd1b2ac36aa594ec9b6843196cc39e959e7`. Bảo toàn working tree deadline 11–16/12 và báo cáo Final Review. Không commit, push, merge hoặc stage. Không sửa Database/migration/Procedure/Trigger/Event/view chính thức của Minh. Editor phần BE/FE và tài liệu liên quan: Lương theo yêu cầu trực tiếp; Mỹ/Định nhận bàn giao giao diện, Minh nhận các dependency còn thiếu.

## Trạng thái sáu mục sửa

| Mục | Kết quả | Trước sửa → sau sửa, bằng chứng |
|---|---|---|
| LR-01 | **FIXED** trong hợp đồng đã xác nhận | Đơn thu đủ rồi phát sinh thừa có thể tiếp nhận nhưng bị chặn xuất → tiếp nhận/xuất dùng một điều kiện tài chính. Đủ tiền xác minh + hoàn riêng phần dư hợp lệ được tiếp tục. Thu thiếu, ý định hủy, hoàn do hủy, tiền muộn sau hủy và legacy chưa đủ chứng cứ vẫn chặn. HTTP thử đủ ngay, thiếu rồi đủ, thừa ngay, thừa phát sinh sau Thành Công, replay, ghi chú legacy và thiếu số thực nhận; Chrome hiện đủ tiền + dư chờ hoàn riêng. |
| LR-02 | **FIXED** | Hủy COD/payOS phụ thuộc isolation mặc định và lỗi khóa có thể ra 500 → READ COMMITTED trước begin, cùng PDO, không transaction lồng, rollback và 409 an toàn cho 45000/1205/1213. Đo `performance_schema.events_transactions_current.ISOLATION_LEVEL` khi chính HTTP đang CALL hủy: cả COD/payOS là READ COMMITTED. Timeout thật, lỗi 1213/45000 tiêm trong fixture và các race đều đạt. |
| LR-03 | **FIXED** | Menu legacy/sai H1 → menu kho/đơn về route API thật; legacy redirect sau guard, đúng active/title/breadcrumb. Tổng quan VT05 đọc số phiếu và tồn thấp qua API, không dùng số kho mẫu; phòng/lịch ngoài phạm vi vẫn ghi rõ dữ liệu mẫu. Chrome 1440/390px, menu mobile mở/đóng, URL trực tiếp sai role 403, local preview giữ menu cũ. Không đổi CSS/layout/Design System. |
| LR-04 | **FIXED** | API/filter `<` lệch view `<=` → flag, bộ lọc và tổng quan thống nhất `SL_Kha_Dung <= Dinh_Muc_Ton_Toi_Thieu`. Thử dưới/bằng/trên, 0 hàng, có giữ và ngưỡng 0; toàn bộ tập API qua phân trang bằng view chính thức. UI 0 khả dụng hiện Hết hàng. Không sửa view Minh. |
| LR-05 | **FIXED** cho hướng dẫn và runtime Windows | Composer platform chưa bao phủ upload/Goong → README/reference có điều kiện core/feature, giới hạn HTTP, quyền/dung lượng và cấu hình local. Script chỉ đọc môi trường; GD/fileinfo không bắt buộc toàn app. HTTP PNG thiếu GD 503, đủ GD 200; CLI phát hiện thiếu module và thư mục public sai. Linux **NOT TESTED**, không khẳng định chạy thực tế. |
| LR-06 | **FIXED** | Ví dụ địa chỉ đầu `true`, đổi loại có SKU luôn 409, số entry cũ và ánh xạ sai → ví dụ `false`, chính sách đổi loại có điều kiện đúng source, 19 entry thực tế và đủ 56 ID/nội dung nguyên gốc. So tự động cả hai bảng với bản quyết định; 56/56 khớp. API/PhanQuyen/README và reference ba Skill đồng bộ. Báo cáo cũ giữ bằng chứng trước sửa và có ghi chú thay thế. |

FIXED của LR-01/LR-05 không đồng nghĩa mở hoàn tiền thực, xử lý legacy thiếu bằng chứng hoặc chứng nhận nhà cung cấp/Linux. Các giới hạn này là phần được yêu cầu giữ chặn, không phải giao dịch được đánh dấu thành công giả.

## Quyết định nghiệp vụ và hợp đồng

Lương đã xác nhận LR-01: đủ tiền và khoản dư đã xác minh, ghi riêng, không có lý do chặn khác thì được tiếp nhận/thực xuất. LR-04 cụ thể hóa **A5** bằng `<=`, không đổi ID. [56 quyết định gốc có trạng thái](deadline-16-12-luong.md#ma-trận-56-quyết-định-a1f15) được chép đúng vào [bàn giao 16/12](deadline-16-12-luong.md#ma-trận-56-quyết-định-a1f15) và [Final Review](luong-final-review.md#ánh-xạ-56-quyết-định-ngày-1612): **36 IMPLEMENTED, 12 PARTIAL, 7 BLOCKED, 1 PENDING**. Không dùng việc nghiệp vụ đã được duyệt để suy ra đã triển khai.

`dieuKienTaiChinhDon(PDO $pdo, array $don, bool $khoa=false, bool $banGiao=false): array` ở [ThanhToanDonHang.php:86](../../../app/Models/ThanhToanDonHang.php#L86) trả `{du_dieu_kien,thong_bao,tien_thua,trang_thai_hoan}`. Tiếp nhận và thực xuất gọi chung dưới khóa; DTO chi tiết/đối soát dùng cùng hàm. Điều kiện tài chính không thay quyền, phân công, trạng thái và kiểm đủ hàng.

Online cần đúng một khoản thu Thành Công đủ tổng tiền, gateway/ref và metadata đối soát thực nhận/liên kết. Khi dư, cần đúng một yêu cầu hoàn con khớp tiền dư, Ma_TT_Goc, Request_Key và phương thức; JSON Ghi_Chu phải có `muc_dich=hoan-phan-du` và `ma_tt_goc`. Hoàn do hủy dùng `huy-don`. Metadata dùng cột Ghi_Chu hiện có, không migration. Không tự gán ý nghĩa phần dư cho ghi chú legacy; trường hợp này BLOCKED để tài chính/Minh đối soát. Cả trạng thái thu, số tiền gốc, nguồn và thời điểm Thành Công giữ nguyên, không có API chi tiền. Request_Key hoàn cũ được giữ, không tạo thêm yêu cầu hoàn do gửi lặp.

`batDauGiaoDichDonHang(PDO $pdo): void` kiểm không lồng, SET READ COMMITTED rồi begin; `nemLoiGiaoDichDonHang(Throwable $loi): never` map lỗi nghiệp vụ/khóa sang 409 chung sau rollback. Thứ tự khóa hủy COD: actor/chủ → đơn → tiền → Kho/Ton_Kho trong routine. Ghi kết quả payOS: Khach_Hang → đơn → tiền → routine. Thực xuất giữ thứ tự đơn → tiền → Kho → Ton_Kho theo SKU của hợp đồng Minh. Advisory lock đối soát theo đơn không thay transaction SQL. HTTP gateway ngoài transaction; ý định hủy được ghi trong transaction ngắn dưới khóa đơn để không lọt sau khi thực xuất thắng cạnh tranh. Không tự retry CALL hoặc cả nghiệp vụ.

Các routine dùng lại không đổi: `sp_giu_cho_don_hang`, `sp_huy_don_hang`, `sp_xuat_kho_don_hang`, `sp_xac_nhan_nhap_kho`, `sp_xac_nhan_kiem_ke`, `sp_xac_nhan_hao_hut`, `sp_tinh_voucher`. [Chữ ký/IN/OUT/quyền/lỗi và transaction chi tiết](deadline-16-12-luong.md#kiểm-kê-dependency-v3-của-minh). CLI `doi-soat-payos.php` tiếp tục chỉ chọn đơn online; không đưa POS vào vận chuyển/đối soát online.

## File sửa trong Final Fix

Các file dưới đây được sửa trong lượt fix; manifest tích hợp (`luong-final-fix-manifest.json`) liệt kê **toàn bộ** tracked/untracked cần mang theo, bao gồm công việc kế thừa. Không thể tích hợp chỉ bằng HEAD hoặc vài file controller.

| Phạm vi | File và thay đổi |
|---|---|
| LR-01/02 Model | [ThanhToanDonHang.php:50](../../../app/Models/ThanhToanDonHang.php#L50): mục đích hoàn JSON, RC/error helper, điều kiện tài chính chung. |
| LR-01/02 Controllers | [DonHangController.php:131](../../../app/Controllers/DonHangController.php#L131): DTO/tiếp nhận/hủy COD; [ThanhToanDonHangController.php:76](../../../app/Controllers/ThanhToanDonHangController.php#L76): đối soát thu thừa, ý định hủy có khóa, RC/rollback. |
| LR-01/04 Service | [DieuPhoiKho.php:138](../../../app/Services/DieuPhoiKho.php#L138): ngưỡng; [điều kiện xuất:393](../../../app/Services/DieuPhoiKho.php#L393): cùng điều kiện tài chính. |
| LR-01 FE | [DonHangVanHanh.js:21](../../../public/js/DonHangVanHanh.js#L21), ThanhToanDon.js:7 (`ThanhToanDon.js`), [Kho.js:45](../../../public/js/Kho.js#L45): thông báo tiền, nhãn hết hàng. |
| LR-03 route/layout/menu | [index.php:618](../../../public/index.php#L618), [ManagementPages.php:27](../../../app/Views/Components/ManagementPages.php#L27), [MenuQuanTri.php:13](../../../app/Views/Components/MenuQuanTri.php#L13), [KhungVanHanh.php:148](../../../app/Views/layouts/KhungVanHanh.php#L148): route/active/title/breadcrumb, không nạp controller demo ở đơn thật. |
| LR-03/04 JS | [Management.js:90](../../../public/js/Management.js#L90): kho tổng quan qua API/phân trang/loading/error; [Chung.js:400](../../../public/js/Chung.js#L400): menu responsive ở các màn thật không nạp AdminConsole. |
| LR-05 | [LuuAnh.php:31](../../../app/Services/LuuAnh.php#L31): fileinfo thiếu trả 503 thay vì lỗi class; [kiem-tra-moi-truong.php](../../../scripts/kiem-tra-moi-truong.php): CLI chỉ đọc, chọn feature; [README](../../../README.md#yêu-cầu-runtime-theo-tính-năng). |
| Kiểm thử | kiem-thu-kho.py (`kiem-thu-kho.py`): bật performance_schema cho fixture, sửa fixture thanh toán đã xác minh đúng metadata; kiem-thu-final-fix.py (`kiem-thu-final-fix.py`), kiem-thu-giao-dien-final-fix.py (`kiem-thu-giao-dien-final-fix.py`) mới. Không sửa routine SQL nguồn. |
| Tài liệu | docs/API.md, docs/PhanQuyen.md, README.md, deadline-16-12-luong.md, luong-final-review.md, JSON quyết định/bằng chứng/manifest và báo cáo này. docs/API_Auth.md không cần đổi hợp đồng do LR-01–LR-06; thay đổi hiện có trong file là công việc kế thừa. |
| Reference Skill | Backend: environment, transaction, service-contract, pending-decisions. FE: frontend-conventions. Integration: feature-map. Không thay hướng dẫn/nguồn ngoài phạm vi này. |

Composer.json/lock giữ nguyên dependency đã có ở đầu lượt fix; không thêm GD/fileinfo/cURL thành bắt buộc toàn ứng dụng. Composer platform chỉ chứng nhận các requirement đã khai báo, script kiểm feature bổ sung phần còn thiếu. `composer validate` đạt với cảnh báo license chưa khai báo; không tự chọn license thay nhóm.

## Endpoint, route và Postman

Không thêm endpoint HTTP mới trong Final Fix. [API hiện hành](../../API.md#điều-kiện-tài-chính-sau-lr-01-và-transaction-lr-02) có JSON đầy đủ. Request chính:

| Method/endpoint | JSON/response và quyền |
|---|---|
| POST `don-hang.php?action=tiep-nhan&id=DH` | `{}`; VT02/VT05 đúng CN/phân công. 200 có Ma_DH/Trang_Thai/Ma_NV_Ho_Tro/tai_chinh; thiếu điều kiện 409. |
| POST `kho.php?phan_he=xuat-hang&action=ban-giao&id=DH` | `{"ban_giao":"khach","hang_nguyen_ven":true}` cho PTG03, hoặc van-chuyen. VT04 đúng CN/phân công, VT05 CN, VT06 hệ thống. Response chi tiết có tai_chinh, ledger; chỉ một lần xuất. |
| POST `don-hang.php?action=huy-don&id=DH` / `van-hanh-huy` | `{"reason":"Lý do"}`; VT01 chính chủ / VT02–VT05 đúng CN/phân công. Hủy sau xuất 409. 45000/1205/1213 → rollback/409, không lộ SQL. |
| POST `thanh-toan.php?action=mo-lien-ket|kiem-tra&id=DH` | `{}`; VT01 chính chủ. Có tai_chinh bổ sung. Webhook có chữ ký qua action webhook-payos, không Session/CSRF, phải đối soát Backend. |
| GET `kho.php?phan_he=ton-kho&action=danh-sach&tinh_trang=ton-thap&page=1` | items/has_more/page, Canh_Bao theo `<=`. Phạm vi Session; VT06 có thể chọn ma_cn. |

Mẫu tài chính: `{"du_dieu_kien":true,"thong_bao":"Đã thanh toán đủ. Tiền thừa 1000.00 đang chờ hoàn riêng.","tien_thua":"1000.00","trang_thai_hoan":"Cần Hoàn Tiền"}`. Không công bố Ghi_Chu nội bộ trong DTO.

Postman: nối **DB thử riêng**, lấy token qua thông-tin-ca-nhan, login và cập nhật token; giữ cookie cùng hostname. POST gửi `X-CSRF-Token`, JSON object. Đối chiếu chi tiết đơn và ledger trước/sau tiếp nhận/xuất/hủy; gửi lại cùng request_key/body khi mất phản hồi checkout, không tạo đơn mới để thử thanh toán. Không tự gửi webhook công khai hoặc chuyển tiền thật; dùng cổng loopback của script. URL chuẩn VT05: `branch-kho`, `quan-ly-don-mua`, `quan-ly-chi-tiet-don-mua&id=...`; hai đường legacy còn consumer được redirect, không xóa alias.

## Kiểm kê entry API

Đếm file entry `.php` thực sự có trong public/api, không gộp số action lịch sử với số endpoint hiện hành:

| Owner | Entry PHP |
|---|---|
| Lương — 12 | anh, dia-chi, don-hang, gio-hang, khach-hang, kho, nhan-vien, quan-tri-san-pham, san-pham, thanh-toan, thu-cung, xac-thuc |
| Minh — 7 | bang-gia-luu-tru, chi-nhanh, danh-muc-dich-vu, dich-vu, loai-phong, phong, ton-kho |

Tổng **19**. kho.php là API điều phối nội bộ của Lương, ton-kho.php công khai của Minh tiếp tục tồn tại. Không tạo file wrapper/alias API mới.

## Kiểm thử và bằng chứng

Windows, PHP 8.2.12, MySQL 8.4.11 biệt lập, schema/routine/trigger 01–06 + sample 08, event scheduler OFF. Cổng HTTP/SDK giả lập chỉ loopback, tối đa 4 worker PHP với phiên riêng. Fixture kiểm datadir trước khi chạy; không ghi DB 3306 hoặc DB dùng chung. Các trigger sleep/lỗi chỉ ở instance fixture và được dọn. Script tự tạo fixture nếu không truyền đường dẫn, dọn process khi xong.

| Bộ kiểm | Kết quả và giới hạn |
|---|---|
| HTTP/DB hồi quy (`kiem-thu-final-fix-hoi-quy.json`) | **48/48 PASSED**: sáu role/CN, CRUD chứng từ, nhập/giá vốn/duyệt lặp/rollback, snapshot/giữ hàng, hao hụt, xuất, POS báo giá/voucher, giỏ/COD. |
| HTTP/DB Final Fix (`kiem-thu-final-fix.json`) | **55/55 PASSED**: LR-01 (kể cả metadata legacy không hợp lệ trả BLOCKED 409), RC thực, lock timeout thực, lỗi 1213/45000, xuất/hủy COD và payOS, tiếp nhận/hủy, webhook đồng thời, webhook/hết hạn, CLI hết hạn, checkout tranh nhả SKU cuối, ngưỡng/view, route/quyền và upload/runtime. Lỗi 1213 được **tiêm bằng trigger SIGNAL**, không tuyên bố tái hiện deadlock tự nhiên. |
| Chrome hồi quy kho (`giao-dien-final-fix-hoi-quy.json`) | **16/16 PASSED**: xem/tìm tồn, form nhập/duyệt, kiểm kê, hao hụt, bàn giao, POS báo giá, bàn phím modal và mobile. |
| Chrome Final Fix (`giao-dien-final-fix.json`) | **15/15 PASSED**, 1440/390px: route/menu/title/breadcrumb thật, menu mobile, thông báo tiền thừa, hết hàng, tổng quan cảnh báo API, không tràn trang/exception JS. |
| Tài liệu | Hai bảng đúng **56/56 ID và câu quyết định**; 19 file entry khớp danh mục, link nội bộ hiện hành kiểm trong phạm vi sửa. |
| Kỹ thuật | PHP lint **10 file**, Node syntax **5 file**, Python AST **4 script**, git diff --check đạt. Composer platform đạt; validate chỉ cảnh báo license. CLI core thiếu GD vẫn đạt, đủ feature đạt; thiếu module/đường upload sai phát hiện đúng. |

Các lần chạy chưa đạt lúc xây fixture/thu bằng chứng được sửa trước lượt cuối: UTF-8 console Windows; key fixture không đủ dài; dòng DELIMITER phải đứng riêng; assertion UI phải khớp đúng chữ hoa/thường và chờ document mới. Báo cáo JSON là **lượt cuối thành công**, không dùng lần lỗi fixture để kết luận app hỏng hoặc gán PASS. Điều chỉnh menu preview sau kiểm được lint và kiểm HTTP local development riêng: 200, không thêm mục đơn không được preview hỗ trợ. Không thay báo cáo nghiệm thu lịch sử.

Chạy lại:

```powershell
python -X utf8 scripts/kiem-thu-kho.py --bao-cao docs/integration/kiem-thu-final-fix-hoi-quy.json
$env:PAWNEST_FINAL_BROWSER='1'
python -X utf8 scripts/kiem-thu-final-fix.py
php scripts/kiem-tra-moi-truong.php
```

Chrome bổ sung dùng Python requests/websocket-client và Chrome local. Muốn chạy suite UI kho cũ: giữ fixture bằng --giu-moi-truong rồi dùng kiem-thu-giao-dien-kho.py với moi-truong.json trong TEMP; copy giao-dien.json sang tên báo cáo mới, giữ báo cáo cũ. Cookie, log gateway và session fixture chỉ ở TEMP, không đưa vào Git. Những process fixture giữ lại để chạy Chrome đã được tắt sau nghiệm thu.

Gmail, Goong, payOS thật, runtime Linux, vận hành cron/webhook môi trường đích **NOT TESTED**. POS hoàn tất và cạnh tranh với writer POS **BLOCKED**, không được ghi là đã test giao dịch POS thành công. Không có chi hoàn, thanh toán tiền thật hoặc webhook công khai.

## Dependency và bàn giao

Tiếp tục giữ nguyên: chốt POS tiền mặt/payOS, giảm thủ công VT05/VT06 (VT02 không được giảm), phân công VT04/mốc đã chuẩn bị, thực thu COD tại quầy, liên kết kiểm kê–hao hụt/định giá tổn thất, chứng từ sửa sai sau duyệt, hoàn tiền thực, hủy toàn hệ thống VT06, quyền đọc giá vốn, audit tài khoản và ngoại lệ hồ sơ offline. Không tự tạo schema, writer PHP tồn kho, hồ sơ khách lẻ dùng chung hoặc trạng thái giả để mở các phần này.

Minh cần cung cấp chữ ký IN/OUT, điều kiện/lỗi/quyền, transaction/khóa và replay cụ thể cho các dependency trên. Legacy hoàn tiền cần hợp đồng đối soát/phân loại trước khi mở; không backfill tự động từ ghi chú tự do. **Không đề xuất hoặc áp dụng thay đổi schema mới trong LR-01–LR-06**; các yêu cầu thiết kế tương lai vẫn ở bàn giao 16/12.

Mỹ kiểm thông báo tài chính, phiếu/báo giá, cảnh báo tồn và input hợp lệ sau lỗi; Định nhận route VT05/menu/breadcrumb/mobile và file chung Chung.js. Phần phòng/lịch/dashboard ngoài kho vẫn dữ liệu mẫu, đã ghi rõ, không tự triển khai ngoài phân công. Minh nhận mẫu metadata hoàn con và bằng chứng giữ/xuất/hủy để dùng cùng hợp đồng tài chính. Đây là nội dung bàn giao trong repo, không gửi tin/email cho thành viên khác.

## Tính nguyên vẹn và đề nghị tích hợp

`database/` trùng HEAD. SHA-256 01_Tables: `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`; 04_Procedures: `64296708cf672992baa239bcbe12805c32ccc2f60255228b2c7e3d81945d6ee4`. Không sửa cấu hình local; bốn tên database/mail/goong/payos.local.php được ignore, không track, không đọc/in secret. Manifest chỉ chứa tên file, trạng thái Git và hash SQL/source; không cookie/credential/dump/session.

LR-01–LR-06 đã đủ bằng chứng cho **review tích hợp** trong phạm vi đã sửa; không còn cần chờ quyết định thu thừa hoặc ngưỡng tồn thấp. Chưa thực hiện merge. Reviewer cần mang đủ cả tracked và untracked trong manifest, review file chung và chạy hồi quy sau tích hợp với source Minh/Mỹ/Định. Các chức năng còn BLOCKED/PENDING phải giữ chặn khi tích hợp; nghiệm thu dịch vụ thật và môi trường đích là bước riêng.
