# F53 — Hóa đơn và bill phần sản phẩm — Lương

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

> Các script, JSON, PDF và ảnh kiểm thử nêu tại mốc này được lưu trong bản sao dự phòng ngoài repository. Số liệu nghiệm thu lịch sử được giữ nguyên.

Mốc nghiệm thu local: 18/12/2026. Nhánh `BE/luong`, HEAD nền `910f7dd1b2ac36aa594ec9b6843196cc39e959e7`. Working tree đã có nhiều thay đổi deadline 13–16/12 và F48–F50 trước đợt này; giữ nguyên, không commit/push/merge. Báo cáo cũ đang ở `luong-review/`, không khôi phục các đường dẫn cũ đã được người dùng di chuyển.

Đã triển khai phiếu bán hàng **nội bộ, chỉ đọc** cho đơn sản phẩm trực tuyến đủ điều kiện. Có API danh sách đơn và điều kiện xem phiếu, API chi tiết, trang HTML được bảo vệ, in A4/80 mm và Save as PDF. Không có API lập/sửa/xóa hóa đơn mới, không gọi routine ghi khi xem/in. POS và COD thiếu hợp đồng xác minh vẫn BLOCKED. Phiếu dựng động không phải hóa đơn điện tử hoặc bản lưu trữ bất biến.

## Đối chiếu phạm vi và nguồn

- `AGENTS.md`, ba Skill Backend/Frontend/Integration và các reference ownership, coding conventions, service contract, transaction, pending decisions, frontend conventions, feature map.
- Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, sheet Kế hoạch, hàng **54**, chức năng Hóa đơn và bill: Minh BE, Định FE; yêu cầu chi tiết và tổng khớp, nút xem/in, bố cục không sidebar. SHA256 Excel `18bf412edcd2e9bc9aa6e457eac005d2805ebf5f5d242caade1446e6feaeada1`. Prompt F53 giao trực tiếp cho Lương phần sản phẩm và FE liên quan; Minh tiếp tục sở hữu Database, routine và tài chính, Định review mẫu chung, Mỹ review điểm vào đơn mua.
- [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) và [Activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b) đã đọc qua connector. Metadata sửa gần nhất trả về `2026-12-11T03:47:48.785Z`. Activity mô tả kiểm điều kiện, tổng hợp và lập một lần, khách xem từ đơn/lịch. Tab Use Case hiện đọc chưa có hợp đồng F53 chi tiết riêng; quyết định A1–A15 trong prompt là căn cứ cho reader sản phẩm này.
- [Deadline 15/12](deadline-15-12-luong.md), [16/12](deadline-16-12-luong.md), [Final Fix](luong-final-fix.md), [F48–F50](F48_F50_luong.md) và source hiện tại. Giữ LR-01, các writer kho/thu tiền và các điểm chặn trả/hoàn tiền trước đó.
- V3 có sẵn `Hoa_Don`, `CTHD`, snapshot `Don_Hang`/`CT_Don_Hang`, `Thanh_Toan`, ledger `Bien_Dong_TK` và yêu cầu `Tra_Hang`. Không sửa SQL/schema/routine/trigger/event/view.

## Ma trận đúng 15 quyết định F53

ID dưới đây thuộc F53, độc lập với A1–F15 của deadline 16/12. DONE chỉ áp dụng phần có source và bằng chứng local; PARTIAL không có nghĩa đã nghiệm thu nhà cung cấp thật.

| ID | Quyết định gốc | Trạng thái | Source, bằng chứng và giới hạn |
|---|---|---|---|
| A1 | Loại hóa đơn | DONE | Nhãn phiếu nội bộ/không phải hóa đơn điện tử trong DTO và HTML. Không tích hợp thuế. |
| A2 | Phạm vi | PARTIAL | Hợp đồng đọc/layout chung; trực tuyến đủ điều kiện đã mở. POS BLOCKED. Không đụng Grooming/lưu trú. |
| A3 | Thời điểm phát hành bill online | PARTIAL | Kiểm hoàn thành, mốc nhận hợp lệ, thực xuất đủ, số tiền gốc và thu payOS đã đối soát; LR-01 cho phần dư riêng. COD còn BLOCKED xác minh thực thu. |
| A4 | Thời điểm phát hành bill POS | BLOCKED | Điều kiện POS trả BLOCKED, chi tiết 409, không dựng bill từ báo giá hoặc trạng thái giả. |
| A5 | Quyền khách hàng | DONE | VT01 từ Session, SQL ràng buộc chủ đơn; giả Ma_KH không mở quyền. API/HTML sai chủ 404. |
| A6 | Quyền nhân viên | DONE | VT02/VT05 cùng CN, VT06 hệ thống; VT03/VT04 403. Guard áp dụng cả URL HTML. Không mở quyền ghi hoặc giá vốn. |
| A7 | Nguồn dữ liệu | PARTIAL | Tên SKU, số lượng, giá, giảm giá và phí từ giao dịch gốc. Giá hiện hành/SKU ngừng bán không ảnh hưởng. Snapshot chi nhánh và hồ sơ khách pháp lý bất biến còn PENDING. |
| A8 | Nội dung phiếu bán hàng | DONE | Có nhãn PawNest, CN, mã/ngày/khách, SKU/dòng/tổng, voucher, thanh toán, dư/trả/hoàn riêng. DTO whitelist loại giá vốn và metadata bí mật. Thông tin chưa lưu hiển thị rõ. |
| A9 | Định dạng in | DONE | Cùng DTO, A4 và 80 mm; Chrome xuất PDF nhiều trang, tên dài/tiếng Việt, không tràn ô, không chồng header. Chưa thử máy in nhiệt vật lý. |
| A10 | Lưu PDF | DONE | `window.print()`, Save as PDF trình duyệt; không thêm thư viện PDF cho ứng dụng. |
| A11 | Tính toàn vẹn | DONE | Chỉ GET, transaction READ ONLY ngắn. Đối chiếu toàn bộ cột 11 bảng nghiệp vụ trước/sau xem và in lặp không đổi. |
| A12 | Trả hàng và hoàn tiền | DONE | Reader tách yêu cầu trả, hoàn Đã Hoàn Tiền có mốc xác nhận, Cần Hoàn Tiền và dư LR-01; giữ tổng bán gốc. Không triển khai writer nhận/trả/hoàn. |
| A13 | Đơn đã hủy | DONE | Chi tiết đơn theo API/quyền cũ; điều kiện phiếu false, chi tiết phiếu và HTML 409. Tương tự đơn chưa hoàn tất/chưa đủ tiền. |
| A14 | Database | DONE | Dựng động bằng SELECT, dùng mã hóa đơn đã phát hành khớp tổng nếu có, còn lại Ma_DH. Không cấp số/lưu HTML/PDF khi vận hành. Không coi phiếu động là bản lưu bất biến. |
| A15 | POS BLOCKED | BLOCKED | Model/scope/DTO/layout có đường đọc chung; điểm chặn POS giữ nguyên đến khi Minh cấp hợp đồng hoàn tất bán. FE thông báo rõ, không báo bán thành công. |

## Nguồn từng trường và điều kiện

| Nội dung | Nguồn thực tế | Quy tắc |
|---|---|---|
| Mã tham chiếu | `Hoa_Don.Ma_HD`, `Ngay_Lap` nếu Đã Phát Hành và Tong_Tien khớp đơn; nếu chưa có dùng `Don_Hang.Ma_DH` | Không gọi routine lập hoặc tự cấp số. Nội dung bill vẫn dựng từ đơn, không giả làm bản sao nguyên trạng CTHD đã lưu. Lệch tổng hóa đơn: PENDING/409. |
| Đơn, CN, kênh, ngày | `Don_Hang.Ma_DH/Ma_CN/Kenh_Ban/Ngay_Tao/Ngay_Hoan_Thanh` | Hoàn Thành chưa đủ; mốc nhận phải có, >= ngày đặt và ledger xuất, <= NOW. |
| Bàn giao | `donDaXuatDuHang()`; ledger ORDER_OUT của đơn/kho cùng CN | Mỗi SKU phải thực xuất đủ cả thực tế và giữ; không gọi lại xuất. |
| Khách/người nhận | `Don_Hang.Ten_Nguoi_Nhan/SDT_Nguoi_Nhan/Dia_Chi_Giao_Hang` | Dữ liệu đã lưu trên đơn, không thay bằng hồ sơ khách hiện tại. NULL hiển thị Chưa lưu. Đây là thông tin người nhận, chưa có snapshot hồ sơ pháp lý người mua riêng. |
| Tên, SKU, SL, đơn giá, thành tiền | `CT_Don_Hang.Ma_SKU/Ten_Hang_Khi_Dat/So_Luong/Don_Gia_Khi_Dat` | Phép nhân và kiểm tổng bằng DECIMAL SQL; không JOIN giá/tên hiện hành. Không lọc SKU ngừng hoạt động. |
| Tiền hàng, phí, giảm | `Don_Hang.Tien_Hang/Phi_Giao/Giam_Tien_Hang/Giam_Phi_Giao/Ma_Voucher/Tong_Tien` | Tổng các dòng phải khớp tiền hàng; giảm nằm trong khoản gốc. Không tính lại voucher/giá hiện tại hoặc tự phân bổ giảm. |
| CN và liên hệ | `Chi_Nhanh.Ten_CN/Dia_Chi/Phuong_Xa/Tinh_Thanh/SDT/Email`, `NOW()` | Thông tin tại thời điểm tra cứu, có nhãn hạn chế. V3 chưa có snapshot CN tại ngày bán. |
| Thanh toán gốc | `Thanh_Toan` một khoản Thanh Toán, Thành Công, payOS, đúng phương thức/tổng; metadata do luồng đối soát hiện hành lưu | Dùng chung evaluator LR-01. Có mốc xác nhận không ở tương lai. Không HTTP đối soát hoặc ghi thêm khi xem phiếu. |
| Thực nhận và thừa | Số nguyên `da_nhan` đã lưu trong `Ghi_Chu` đối soát; phần dư khớp khoản hoàn LR-01 | Chỉ xuất giá trị tiền đã xác minh, không xuất JSON ghi chú/link/gateway reference/request key. |
| Yêu cầu trả | `Tra_Hang.Ma_TH/Trang_Thai/Ngay_Tao` từ cùng đơn | Không suy rằng yêu cầu hoặc trạng thái Hoàn Thành của trả hàng là bằng chứng đã chi tiền. |
| Khoản hoàn | `Thanh_Toan.Loai_GD='Hoàn Tiền'`, Ma_TT_Goc, Ma_TH, số tiền, trạng thái và mốc | Hoàn trả phải nối đúng khoản Thanh Toán thành công cùng đơn/phương thức và phiếu trả cùng đơn; tổng hoàn trả không vượt tổng bán gốc. Khoản dư không Ma_TH phải qua toàn bộ guard LR-01. |

Các số tiền DTO là chuỗi DECIMAL có hai chữ số lẻ. `tien_thuc_nhan` lấy từ số nguyên VND đối soát theo hợp đồng payOS đang có; không dùng float. Tổng hoàn bằng `SUM/CAST DECIMAL` tại SQL. HTML định dạng bằng tách/nhóm ký tự, không gọi helper `tien()` cũ dùng float. JS F53 không tính lại tiền.

`Đã Hoàn Tiền` chỉ được hiển thị là đã hoàn nếu có `Thoi_Diem_TT` hợp lệ; `Cần Hoàn Tiền` được hiển thị chờ hoàn. Khoản hoàn sai nguồn, trạng thái lạ, thiếu xác nhận hoặc vượt tổng làm phiếu PENDING/BLOCKED. Reader có thể đọc lịch sử hợp lệ đã lưu, nhưng không tạo quyền/contract ghi hoàn mới.

## API và HTML thực tế

Giữ 19 entry API hiện có; thêm ba action GET vào `/api/don-hang.php`. Envelope giữ `success/message/data/csrf_token`. GET không cần body hoặc CSRF header; vẫn cần cookie Session. Không gửi Ma_KH làm căn cứ quyền.

| Method | URL | Input / Output |
|---|---|---|
| GET | `/api/don-hang.php?action=danh-sach-phieu-ban-hang` | `q`, `page` 1–9999, `tu_ngay/den_ngay` YYYY-MM-DD theo ngày đặt, `ma_cn`, `kenh_ban` Trực Tuyến/POS. Trả 20 đơn trong phạm vi + điều kiện xem, `has_more/page`; dòng không đủ điều kiện không có nội dung bill. |
| GET | `/api/don-hang.php?action=dieu-kien-phieu-ban-hang&id=Ma_DH` | `{Ma_DH,dieu_kien:{cho_phep,trang_thai,ly_do}}`, gồm cả trường hợp chưa sẵn sàng. |
| GET | `/api/don-hang.php?action=chi-tiet-phieu-ban-hang&id=Ma_DH` | Chỉ trả DTO đầy đủ khi điều kiện đúng; còn lại 409. |
| GET | `/index.php?trang=danh-sach-phieu-ban-hang` | Danh sách đơn và điều kiện phiếu, cùng bộ lọc và scope với API. |
| GET | `/index.php?trang=phieu-ban-hang&id=Ma_DH&kho_in=a4` | HTML đã guard; `kho_in=80` chọn bill 80 mm. Không trả dữ liệu phiếu trong HTML lỗi. |

Danh sách có cả các đơn chưa có phiếu để giải thích điều kiện và POS/COD BLOCKED. Đây không phải danh sách hóa đơn pháp lý đã phát hành. Nút Xem/In chỉ hiện trên dòng đủ điều kiện.

Request mẫu: GET URL trên, **không có JSON Request body**. Ví dụ response điều kiện trong fixture:

```json
{"success":true,"message":"Đã kiểm tra điều kiện xem phiếu.","data":{"Ma_DH":"HD00016","dieu_kien":{"cho_phep":true,"trang_thai":"SAN_SANG","ly_do":"Đã thanh toán đủ. Tiền thừa 1000.00 đang chờ hoàn riêng."}},"csrf_token":"<token của Session>"}
```

DTO chi tiết, ví dụ rút gọn các dòng và thông tin nhận hàng:

```json
{
  "Ma_DH":"HD00001",
  "dieu_kien":{"cho_phep":true,"trang_thai":"SAN_SANG","ly_do":"Đã thanh toán đủ."},
  "loai":"PHIEU_BAN_HANG_NOI_BO",
  "ma_phieu":"HDEXIST",
  "nguon_ma_phieu":"Hoa_Don",
  "hoa_don_da_luu":{"Ma_HD":"HDEXIST","Ngay_Lap":"2026-12-18 01:00:00"},
  "don_hang":{"Ma_DH":"HD00001","Ma_CN":"CN01","Kenh_Ban":"Trực Tuyến","Trang_Thai":"Hoàn Thành","Ngay_Tao":"2026-12-18 01:00:00","Ngay_Hoan_Thanh":"2026-12-18 01:00:00","Ma_Voucher":null,"Tien_Hang":"499999.00","Phi_Giao":"30000.00","Giam_Tien_Hang":"9999.25","Giam_Phi_Giao":"0.75","Tong_Tien":"519999.00"},
  "chi_nhanh":{"Ma_CN":"CN01","Ten_CN":"PawNest Thảo Điền","Dia_Chi":"Địa chỉ chi nhánh hiện tại","Phuong_Xa":"An Khánh","Tinh_Thanh":"TP. Hồ Chí Minh","SDT":null,"Email":null,"Thoi_Diem_Doc":"2026-12-18 01:00:00"},
  "khach_hang":{"Ten_Nguoi_Nhan":"Người nhận đã lưu","SDT_Nguoi_Nhan":"0901234567","Dia_Chi_Giao_Hang":"Địa chỉ gốc có dấu"},
  "items":[{"Ma_SKU":"HDS000","Ten_Hang_Khi_Dat":"Tên đã lưu lúc đặt","So_Luong":2,"Don_Gia_Khi_Dat":"100000.25","Thanh_Tien":"200000.50"}],
  "thanh_toan":{"Ma_TT":"THD00001","Phuong_Thuc_TT":"Trực Tuyến","Trang_Thai":"Thành Công","Thoi_Diem_TT":"2026-12-18 01:00:00","tien_thanh_toan_goc":"519999.00","tien_thuc_nhan":"519999.00","tien_thua":"0.00","da_hoan":"0.00","cho_hoan":"0.00"},
  "tra_hang":[],"hoan_tien":[],"ghi_chu":["Phiếu nội bộ, không phải hóa đơn điện tử. Tổng bán gốc giữ nguyên; hoàn trả trình bày riêng."]
}
```

`items` thực tế trả đầy đủ mọi dòng; ví dụ trên lược bớt dòng thứ hai. `hoan_tien` có `{Ma_TT,Ma_TT_Goc,Ma_TH,So_Tien,Trang_Thai,Thoi_Diem_TT,loai}` với `loai=tra-hang|hoan-phan-du`. `tra_hang` trả header `{Ma_TH,Ma_DH,Trang_Thai,Ly_Do,Ngay_Tao}`. Không có metadata xác thực hay giá vốn.

Response lỗi: `success:false`, `data:null`, thông báo nghiệp vụ an toàn. HTTP 400 bộ lọc/id sai; 401 chưa đăng nhập/hết phiên; 403 sai role hoặc yêu cầu lọc CN khác; 404 đơn ngoài chủ/CN; 405 sai method (`Allow: GET`); 409 đơn chưa đủ điều kiện hoặc dependency BLOCKED/PENDING; 500 lỗi máy chủ đã ẩn SQL. Endpoint điều kiện trả 200 với `cho_phep:false` khi đơn trong phạm vi nhưng chưa đủ điều kiện.

## Ma trận quyền

| Tác vụ | VT01 | VT02 | VT03 | VT04 | VT05 | VT06 | Chưa đăng nhập |
|---|---|---|---|---|---|---|---|
| Đọc điều kiện/danh sách/phiếu và HTML | Chính chủ | Cùng CN Session | 403 | 403 | Cùng CN Session | Toàn hệ thống | 401 |
| Xem nội dung bill chưa đủ điều kiện | 409 | 409 | 403 | 403 | 409 | 409 | 401 |
| Ghi đơn/tồn/voucher/tiền bằng F53 | Không có | Không có | Không có | Không có | Không có | Không có | Không có |

F53 VT02 đọc phiếu mọi đơn trong CN theo A6; không dùng phân công tiếp nhận làm quyền đọc phiếu. Các action tiếp nhận/hủy/giao cũ vẫn giữ kiểm phân công riêng; không nới quyền hủy VT06. VT01 lọc CN chỉ thu hẹp các đơn của mình; không cho đọc các đơn của khách khác.

## Chữ ký và transaction

- Controller: `nguoiDocPhieuBanHang(): array`, `boLocPhieuBanHang(array $query,array $nguoiDung): array`, `xuLyPhieuBanHang(string $hanhDong,array $query): array`.
- Service: `duLieuPhieuBanHang(PDO $pdo,array $don,bool $chiDieuKien=false): array`. Chỉ dùng trong snapshot do Controller sở hữu; DTO điều kiện chung cho danh sách/API/SSR/nút FE.
- Model: `docDonPhieuBanHang(PDO,string,array): array`, `danhSachDonPhieuBanHang(PDO,array,array): array`, `docDongPhieuBanHang(PDO,string): array`, `docChiNhanhPhieuBanHang(PDO,string): array`, `docHoaDonDaLuu(PDO,string): ?array`, `docTaiChinhPhieuBanHang(PDO,string): array`, `tongHoanPhieuBanHang(PDO,string): array`.
- Tái sử dụng `donDaXuatDuHang`, `docMocNhanVaHanTra`, `cacYeuCauCuaDon`. Tách evaluator `danhGiaTaiChinhDon(array $don,array $giaoDich,bool $banGiao=false): array` từ helper tài chính hiện có; `dieuKienTaiChinhDon(PDO,array,bool=false,bool=false)` giữ nguyên chữ ký và quy tắc mặc định. F53 chỉ tách các khoản hoàn trả sau khi kiểm nguồn hợp lệ trước khi đánh giá khoản thu/dư gốc. Không làm các cửa tiếp nhận/xuất bỏ qua hoàn trả hoặc ý định hủy.
- Mỗi request F53 tự sở hữu `REPEATABLE READ, READ ONLY`, từ chối transaction lồng, chỉ SELECT/không FOR UPDATE, commit snapshot trước render; rollback nếu có lỗi. Không giữ transaction suốt lúc xem, nhập hoặc in; không gọi HTTP trong snapshot. Không thay READ COMMITTED/thứ tự khóa của các writer kho/đơn.
- **Routine hiện có, không gọi từ F53:** `sp_lap_hoa_don_don_hang(IN hd VARCHAR(20),IN dh VARCHAR(20))`: khóa Don_Hang, đòi Hoàn Thành, ghi Hoa_Don/CTHD, đánh dấu Đã Phát Hành; lỗi 45000 Đơn chưa hoàn thành, duplicate Ma_DH/Ma_HD hoặc trigger bảo vệ. Không có output DTO hoặc kiểm thanh toán/giao đầy đủ bên trong. Quyền thực thi SQL thuộc kết nối BE theo cấu hình Minh; F53 không cấp quyền CALL. Caller phải chốt transaction/khả năng retry riêng trước khi mở writer, hiện ngoài scope reader.

## File thêm/sửa trong đợt F53

Thêm BE/FE: `app/Models/HoaDon.php`, `app/Services/PhieuBanHang.php`, `app/Controllers/HoaDonController.php`, `app/Views/CuaHang/HoaDon/PhieuBanHang.php`, `public/js/HoaDon.js`, `public/tainguyen/HoaDon.css`.

Sửa phần liên quan: `app/Models/ThanhToanDonHang.php` (tách evaluator, không đổi policy mặc định), `app/Controllers/DonHangController.php`, `public/api/don-hang.php`, `public/index.php`, `public/js/Chung.js`, `public/js/DonHang.js`, `public/js/DonHangVanHanh.js`, `public/js/GiaoTra.js`. Không đổi layout/CSS chung; CSS phiếu ghi đè header sticky **trong phiếu** để không chồng nội dung lúc in.

Thêm kiểm thử: `scripts/kiem-thu-hoa-don.py`, `scripts/kiem-thu-giao-dien-hoa-don.py`; sửa `scripts/kiem-thu-giao-tra.py` thêm đường dẫn báo cáo CLI để hồi quy không ghi đè bằng chứng lịch sử đã di chuyển. Bổ sung `dong_moi_truong()` ở `scripts/kiem-thu-kho.py`, dùng lại trong các runner F53/giao-trả/`kiem-thu-final-fix.py`: kiểm cổng/datadir rồi SHUTDOWN đúng MySQL fixture trước khi dừng launcher Windows, tránh để lại tiến trình con. Không dừng DB dùng chung hoặc các fixture có trước phiên này. Tài liệu/ref cập nhật được liệt kê trong `F53_luong-manifest.json`; manifest ghi hash file thực tế, không coi mọi diff có sẵn là do F53.

## Kết quả kiểm thử và cách chạy

MySQL **8.4.11 biệt lập**, schema/routine V3 chính thức, cổng động khác 3306, event scheduler OFF, PHP local riêng, dữ liệu tổng hợp. Không ghi DB chung, không giao dịch thật, không mở webhook công khai.

| Bộ kiểm thử | Kết quả | Bằng chứng |
|---|---|---|
| F53 HTTP/DTO/SQL | 29/29 PASSED | JSON (`kiem-thu-F53-luong.json`) |
| F53 Chrome/giao diện/PDF | 25/25 PASSED | JSON (`giao-dien-F53-luong.json`) |
| LR-01–LR-05 + payOS giả lập | 55/55 PASSED | JSON (`kiem-thu-F53-hoi-quy-LR.json`) |
| F48–F50 giao/trả | 51/51 PASSED | JSON (`kiem-thu-F53-hoi-quy-giao-tra.json`) |
| Kho/COD/checkout | 48/48 PASSED | JSON (`kiem-thu-F53-hoi-quy-kho.json`) |

Kiểm tra gồm: đủ/thiếu/chưa xác minh tiền, chưa xuất/chưa hoàn tất/hủy/COD/POS; sai mốc nhận, sai loại thu, lệch giá gốc, pending cancel; LR-01 thừa chờ hoàn; hoàn đã xác nhận và chờ hoàn, sai nguồn/thiếu ngày/vượt tổng; SKU đổi giá/ngừng hoạt động; mã hóa đơn có sẵn; chủ/role/CN/API/HTML/query giả/hết phiên/method/filter/phân trang; XSS và không lộ metadata; xem/in lặp không thay đổi 11 bảng nghiệp vụ.

Chrome thật kiểm nút ở chi tiết khách/VT02/VT05/VT06, chọn khổ, gọi print, CSS ẩn công cụ và lặp header bảng, 80 dòng tên dài tiếng Việt, không tràn ô/chồng header, mobile 390 px và không exception JS. PDF kiểm số trang và MediaBox A4/80 mm. PDF A4 fixture (`phieu-a4-fixture.pdf`), PDF 80 mm fixture (`phieu-80-fixture.pdf`), ảnh A4 (`phieu-a4-fixture.png`), ảnh 80 mm (`phieu-80-fixture.png`). Đây là **bằng chứng tổng hợp**, không phải kho lưu hóa đơn của ứng dụng. Hash/số trang thực tế trong JSON UI.

PHP lint 8 file PHP chịu ảnh hưởng, Node `--check` 5 JS, Python syntax 5 runner và `git diff --check` trong phạm vi F53. Không sửa Database; hash SQL trong các báo cáo khớp source gốc. Goong thật/payOS thật: **NOT TESTED**. Máy in vật lý và nghiệm thu thiết kế của Mỹ/Định: **NOT TESTED**, không đánh đồng với Chrome PDF.

```powershell
python -X utf8 scripts/kiem-thu-hoa-don.py --giao-dien
python -X utf8 scripts/kiem-thu-final-fix.py --bao-cao docs/integration/kiem-thu-F53-hoi-quy-LR.json
python -X utf8 scripts/kiem-thu-giao-tra.py --bao-cao docs/integration/kiem-thu-F53-hoi-quy-giao-tra.json
python -X utf8 scripts/kiem-thu-kho.py --bao-cao docs/integration/kiem-thu-F53-hoi-quy-kho.json
```

Các script tự tạo/dừng MySQL/PHP fixture. Cần PHP/mysql/mysqld trong PATH, Python requests/websocket, Chrome Windows và Node cho syntax. `--giu-moi-truong` chỉ dành debug, người chạy phải dừng fixture mình tạo; không trỏ DB chung. Không cần thư viện PDF cho runtime hoặc kiểm thử.

## Postman và in

1. Đăng nhập bằng API `xac-thuc.php?action=dang-nhap` theo contract hiện hành, giữ cookie jar. Dùng tài khoản fixture nếu kiểm thử; không ghi thử vào DB chung.
2. GET danh sách với `page=1`, lọc mã/ngày/CN/kênh. Kiểm `dieu_kien.cho_phep`; dòng chưa đủ điều kiện có lý do, không có dữ liệu bill.
3. GET điều kiện và chi tiết cùng `id`. Đối chiếu tiền chuỗi DECIMAL, đủ dòng SKU, gốc/hoàn riêng; thử sai chủ và CN, VT03/VT04, hết phiên và POST để xác nhận 404/403/401/405.
4. Mở HTML bằng trình duyệt đã đăng nhập cùng tài khoản ứng dụng, chọn A4 hoặc 80 mm, In / Lưu PDF. Trong hộp thoại chọn khổ tương ứng, tắt header/footer trình duyệt. 80 mm dùng trang dài 297 mm, tự tiếp sang trang khi dài; driver giấy cuộn cần cấu hình tương ứng. Không hứa tự cấu hình máy in.
5. Xem/in lại; so tồn/giữ, ledger, đơn, thanh toán, voucher, Hoa_Don/CTHD và trả hàng không đổi. Không tạo/hủy/sửa giao dịch để thử phiếu.

## Dependency và bàn giao

| Mục | Hiện trạng | Hợp đồng cần Minh cung cấp |
|---|---|---|
| Snapshot sản phẩm/giá/tổng và ledger | Đã có, reader sử dụng | Không yêu cầu sửa |
| Thanh toán online/LR-01 | Đủ cho reader của dữ liệu đã được luồng hiện tại đối soát | Tiếp tục nghiệm thu payOS thật riêng; legacy không có chứng cứ vẫn chặn |
| POS | BLOCKED | Chữ ký hoàn tất tiền mặt/payOS, chứng từ gốc/thu/giữ/xuất, idempotency, mốc hoàn tất, branch/khách lẻ và quyền đọc |
| COD | BLOCKED | Nguồn và Procedure xác minh chứng từ thực thu đủ COD từng phương thức nhận; không suy từ đơn Hoàn Thành hoặc bản ghi seed Thành Công |
| Lịch sử CN/người mua | PENDING | Cần snapshot CN tại bán và hồ sơ người mua pháp lý nếu yêu cầu bản lưu bất biến; thống nhất schema/migration do Minh sở hữu |
| Hoàn trả/hoàn tiền | Reader lịch sử có nguồn hợp lệ đã có; writer trước đó giữ BLOCKED | Contract nhận trả/RETURN_IN/giá vốn, nghĩa vụ hoàn và xác nhận thực chi; không mở writer bằng việc đọc bill |
| Bản hóa đơn lưu bất biến | PENDING ngoài phiếu động | Chốt điều kiện tạo, nội dung CTHD/snapshot, transaction/retry/số tham chiếu và giới hạn sửa; không tạo khi GET |

Không đề xuất migration bắt buộc cho reader đã mở. Những đề xuất snapshot chỉ bàn giao Minh, chưa có thay đổi SQL hoặc cam kết cấu trúc mới.

Mỹ: nhận ba GET, nút chi tiết đơn khách và scope chính chủ; không tính lại giá/tổng hoặc suy đủ điều kiện từ trạng thái. Định: nhận DTO và layout dùng chung, điểm vào đơn VT02/VT05 và giao VT06, CSS in riêng và PDF mẫu; review thiết kế/in thực tế, không nối nhầm booking/POS. Minh: nhận bảng dependency trên, tách rõ phiếu đọc động với writer Hoa_Don/CTHD. Không gửi tin nhắn ngoài ứng dụng thay người dùng.
