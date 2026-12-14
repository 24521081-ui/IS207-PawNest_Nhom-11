# Mỹ — Kết nối F17 lưu trú

> Cập nhật 14/12/2026 — API Contract 2.0 (Breaking Change): chỉ nhận action tiếng Việt; action tiếng Anh trả 404, không có alias. HTTP, dữ liệu, quyền và nghiệp vụ giữ nguyên. Xem [bảng chuyển đổi](../backend/ActionNaming-v2.md). Kết quả test cũ chỉ là bằng chứng lịch sử.


Contract v1.0 ngày12/12/2026, Backend Minh **IMPLEMENTED**, bốn public action **PASSED HTTP độc lập / READY_FOR_INTEGRATION API**. UI chưa API_CONNECTED/INTEGRATION_TESTED. Nguồn hợp đồng tổng thể [F17_F19_Backend.md](F17_F19_Backend.md); phần này là hướng dẫn consumer, không thay quy tắc ở đó.

Khách chọn **loại phòng**. Không hiển thị số phòng trống hoặc cho chọn mã phòng vật lý; F17 không kiểm ngày/giờ, không giữ hoặc phân phòng. Phòng chỉ còn vệ sinh/bảo trì vẫn có thể hiện catalog. NULL loại thú lưu trú nghĩa **Chó và Mèo**; NULL cân nặng nghĩa **không giới hạn**, không phải0. Khác grooming đang giữ NULL chưa xác định; không tái dùng UI interpretation grooming cho phòng.

## Màn và API

Consumer: `app/Views/CuaHang/LuuTru/DanhSach.php`, `ChiTietLT.php`; bộ lọc loại/chi nhánh/thú/cân nặng/gói; bước chọn loại phòng ở booking sau này chỉ nhận ID, chưa tạo booking trong task này.

| Màn/nhu cầu | GET cùng origin | Input | data |
|---|---|---|---|
| Danh sách | `api/loai-phong.php?action=danh-sach-cong-khai` | filters tùy chọn | TypePublic[] |
| Chi tiết | `api/loai-phong.php?action=chi-tiet-cong-khai` | ma_loai_phong + filters | TypePublic |
| Chọn chi nhánh cung cấp | `api/loai-phong.php?action=chi-nhanh-cung-cap` | ma_loai_phong + filters | `{Ma_CN,Ten_CN}[]` |
| Gói giá | `api/bang-gia-luu-tru.php?action=danh-sach-cong-khai` | ma_loai_phong + filters | PublicPrice[] |

Tất cả guest/VT01–VT06 dùng public, không CSRF header hoặc login. Cookie/session/envelope theo nền: `success,message,data,csrf_token`; token phiên string64 thực tế, không null cố định. JSON UTF-8/no-store, HTTP200 danh-sach rỗng hợp lệ. Public-detail/price/branches không đủ điều kiện404. 400 input sai;405 method;500 lỗi kỹ thuật, không coi là empty-list.

| Query filter | Kiểu/giá trị |
|---|---|
| ma_cn | string UTF-8 1–20 ký tự, không control; tùy chọn |
| ma_loai_phong | string ID như trên; bắt buộc chi-tiet/branches/price |
| keyword | string tên loại≤255 ký tự, literal substring; `%/_/!` đã escape |
| loai_tc | `Chó` hoặc `Mèo`; không gửi null/chuỗi “Cả Hai” để lọc, bỏ filter khi không chọn |
| so_luong_thu | integer hoặc chuỗi integer dương≤4294967295 |
| can_nang_lon_nhat | decimal string dương≤9999.99 kg, tối đa2số lẻ |
| tong_can_nang | decimal string dương≤999999.99 kg, tối đa2số lẻ |
| so_gio | 1/24/72/168 |

Chỉ kiểm filter đã gửi, không giả weight/tổng từ count hoặc weight từng con. Kết quả filter không phải xác nhận toàn bộ nhóm thú đủ điều kiện đặt; caller booking phải xác minh dữ liệu/thú/ownership sau này. Chưa chọn branch thì type có ít nhất một active branch với non-stopped physical room và active valid1h; có branch thì kiểm ngay tại branch đó. Không có kết quả200 `[]`, ID không khớp public-detail404.

TypePublic gồm string Ma_Loai_Phong/Ten_Loai_Phong, Loai_TC_Tiep_Nhan string|null, Suc_Chua_Toi_Da int, Can_Nang_Toi_Da_Kg/Tong_Can_Nang_Toi_Da decimal string|null, Mo_Ta string|null; `Goi_Gia` và `Chi_Nhanh` arrays. PublicPrice gồm Ma_BG/Ma_Loai_Phong/Ten_Goi string, So_Gio int, Don_Gia decimal string2số lẻ. Giá theo **phòng/gói**, không nhân số thú. Loại phòng/gói sort ổn định; gói theo số giờ tăng. Không trả giá inactive hoặc legacy giờ ngoài tập; không trả Ma_Phong/timestamp/booking/pet/client data.

Ví dụ **fixture đã chạy HTTP A01/A13** (token đã thay placeholder):

```json
{"success":true,"message":"Xử lý dữ liệu lưu trú thành công.","data":[{"Ma_BG":"BG01","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 1","So_Gio":1,"Don_Gia":"30000.00"},{"Ma_BG":"BG02","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 24","So_Gio":24,"Don_Gia":"250000.00"},{"Ma_BG":"BG03","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 72","So_Gio":72,"Don_Gia":"720000.00"},{"Ma_BG":"BG04","Ma_Loai_Phong":"LP01","Ten_Goi":"Gói 168","So_Gio":168,"Don_Gia":"1600000.00"}],"csrf_token":"<token phiên>"}
```

Ví dụ lỗi có cấu trúc thực tế: `{"success":false,"message":"Loại phòng không đủ điều kiện công khai theo lựa chọn.","data":null,"csrf_token":"<token phiên>"}`, HTTP404. Không giả thành công hoặc đánh đồng DB500 với phòng hết.

## Gọi helper FE và render

```javascript
let roomCatalogVersion = 0;
async function taiLoaiPhong(filters = {}) {
    const version = ++roomCatalogVersion;
    try {
        const query = new URLSearchParams({ action: 'danh-sach-cong-khai', ...filters });
        const result = await P.api('api/loai-phong.php?' + query);
        if (version !== roomCatalogVersion) return;
        // result.data: render tên/mô tả bằng textContent/escape, không innerHTML.
        return result.data;
    } catch (error) {
        if (version !== roomCatalogVersion) return;
        throw error;
    }
}
const types = await taiLoaiPhong({ ma_cn: 'CN01', loai_tc: 'Chó', so_luong_thu: '2' });
const chi-tiet = await P.api('api/loai-phong.php?' + new URLSearchParams({
    action: 'chi-tiet-cong-khai', ma_loai_phong: 'LP01', ma_cn: 'CN01'
}));
```

`P.api` thực tế trong Chung.js trả **envelope**, đọc `.data`, tự cookie cùng origin; chưa hỗ trợ AbortSignal nên bỏ response cũ bằng counter khi đổi filter nhanh. Không hardcodehost/cổng, không dùng P.url dựng API. Loading/empty/error riêng; giữ filter khi lỗi. 404 chi-tiet vừa ẩn thì reload danh-sach. Hiển thị giá bằng định dạng VND nhưng giữ decimal string trong dữ liệu; sức chứa là số thú tối đa, không số phòng. NULL cân nặng ghi “Không giới hạn”; NULL loại “Chó và mèo”. Không suy tiêu chuẩn từ tên Cozy/Nest/Suite.

Mock cần thay ở luồng này: danh sách loại Cozy/Nest/Suite, giá/tiêu chuẩn demo, chi nhánh cung cấp, filter cố định ở LuuTru và bước chọn loại. Dữ liệu draft/localStorage chỉ lưu lựa chọn, không xác nhận giao dịch; không sửa mock các luồng ngoài F17. Chưa thay các View/JS trong task BE.

## Minh/Mỹ tự thử và nhận bàn giao

Chạy run.bat, mở `http://localhost:8000/api/loai-phong.php?action=danh-sach-cong-khai&ma_cn=CN01`. Mã live đã xác minh LP01/LP02/LP03, CN01…04, BG11…34. Console read-only: `await fetch('/api/loai-phong.php?action=chi-tiet-cong-khai&ma_loai_phong=LP01').then(r=>r.json())`. Live LP01 Cozy, sức chứa1, giới hạn5.00/5.00; khác fixture LP01 capacity2. Snapshot có thể đổi; SQL đối chứng trong tài liệu Backend/Shared/TestReport.

Prompt tiếp nhận Mỹ:

> Đọc docs/backend/F17_Handover_My.md và F17_F19_Backend.md. Nối bốn GET F17 bằng P.api tại danh sách/chi tiết lưu trú, filter và chọn nhánh. Khách chọn loại, không Ma_Phong; NULL loại phòng nhận cả chó/mèo, NULL weight không giới hạn, giá theo phòng/gói. Thay mock đúng luồng, xử lý loading/empty/error/stale response, render text an toàn. Không hiển thị số phòng trống hoặc tạo booking. Chạy INTEGRATION-MY-UI sau merge, giữ source BE/Skill/luồng khác.
