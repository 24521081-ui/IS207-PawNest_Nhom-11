# Định — Kết nối F19 quản trị lưu trú

> Cập nhật 14/12/2026 — API Contract 2.0 (Breaking Change): chỉ nhận action tiếng Việt; action tiếng Anh trả 404, không có alias. HTTP, dữ liệu, quyền và nghiệp vụ giữ nguyên. Xem [bảng chuyển đổi](../backend/ActionNaming-v2.md). Kết quả test cũ chỉ là bằng chứng lịch sử.


Contract v1.0 12/12/2026. Backend Minh IMPLEMENTED, 15 action quản trị **PASSED độc lập / READY_FOR_INTEGRATION API**; UI NOT_CONNECTED, chưa ACCEPTED. Contract nguồn [Backend](F17_F19_Backend.md), bằng chứng [TestReport](../testing/F17_F19_TestReport.md).

## Màn, role và scope

Màn quản lý loại phòng/tiêu chuẩn, phòng vật lý, bảng giá và thống kê trạng thái; View hiện có nhóm `app/Views/VanHanh/LuuTru/{DanhSach,Them,Sua,ChiTiet}.php`, chưa có wiring BE trong task này. Không tạo UI/route giả. Khách không chọn phòng vật lý.

| Role | Loại/giá global | Room danh-sach/chi-tiet/tong-hop | Room them/cap-nhat | Room state |
|---|---|---|---|---|
| Guest/VT01/VT04 | Chỉ public, admin401/403 | Không | Không | Không |
| VT02 | Standards qua room mình | Nhánh mình | Không | Không |
| VT03 | Standards qua room mình | Nhánh mình | Không | Chỉ Sẵn Sàng↔Đang Vệ Sinh nhánh mình |
| VT05 | Đọc, không sửa | Nhánh mình | Nhánh mình | Theo state machine nhánh mình |
| VT06 | Đọc/ghi | Mọi nhánh | Mọi nhánh | Mọi nhánh |

Ma_CN của staff lấy Auth DB, query/body không cấp scope. Gửi nhánh khác403, nhân viên thiếu assignedbranch403 cho room operations. Inactive branch staff vẫn login/đọc, không tạo tài nguyên/kích hoạt Sẵn Sàng; không tự cascade phòng/type/price. VT05 type/price chỉ đọc global để đối chiếu tiêu chuẩn.

## API và form

Tất cả URL dưới relative `api/`, cùng origin. GET không cần CSRF; POST JSON object dùng cookie+token. Thành công200, create201. Envelope success/message/data/csrf_token, no-store; xem đủ DTO trong Backend.

| Endpoint | GET action/query | POST action/body |
|---|---|---|
| loai-phong.php | danh-sach?keyword=…; chi-tiet?ma_loai_phong=LP01 | them; cap-nhat với Ma_Loai_Phong + partial fields |
| phong.php | danh-sach hoặc tong-hop với ma_cn/ma_loai_phong/trang_thai/keyword; chi-tiet?ma_phong=P0101 | them; cap-nhat với Ma_Phong + partial fields; cap-nhat-trang-thai với Ma_Phong/Trang_Thai |
| bang-gia-luu-tru.php | danh-sach với ma_loai_phong/so_gio/dang_hoat_dong=0/1; chi-tiet?ma_bg=BG11 | them; cap-nhat với Ma_BG + partial fields; cap-nhat-trang-thai với Ma_BG/Dang_Hoat_Dong boolean |

Type them bắt buộc Ten_Loai_Phong string1–100 và Suc_Chua_Toi_Da integer1…4294967295. Optional Loai_TC_Tiep_Nhan Chó/Mèo/null, Can_Nang_Toi_Da_Kg decimal string>0≤9999.99 hoặcnull, Tong_Can_Nang_Toi_Da>0≤999999.99 hoặcnull, Mo_Ta UTF-8≤65535bytes hoặcnull. Nếu hai giới hạn cân nặngs có giá trị, total≥perpet. NULL loại=both; NULL giới hạn=unlimited. Type không state/delete. Create không auto room/price. Update không nhận IDmới/date/state hoặc field ngoài contract. Bỏ field giữ nguyên, gửi null xóa giới hạn/loại đúng nghĩa.

Room them bắt buộc Ma_CN/Ma_Loai_Phong IDstring1–20, Ten_Phong1–100, Khu_Vuc1–10; branch active, type tồn tại (không cần đủ giá), server sinh P, mặc định Sẵn Sàng. Update chỉ Ten_Phong/Khu_Vuc/Ma_Loai_Phong; Ma_CN immutable, không nhận state/date/IDmới. Type change khi CT chưa kết thúc bị409. Tên normalize whitespace, duplicate cùng nhánh kể cảstopped409. Same name khác nhánh hợp lệ.

Price them bắt buộc Ma_Loai_Phong,Ten_Goi1–100,So_Gio1/24/72/168,Don_Gia decimal string>0≤9999999999999.99. Server sinh BG, active mặc định. Update chỉ Ten_Goi/So_Gio/Don_Gia, không Ma_Loai_Phong/IDmới. So_Gio chỉ đổi nếu chưa có bất kỳ CT tham chiếu, kể cả canceled/done; trùngtype/hours kể cảinactive409. Price history không thay. Old hours ngoài tập vẫn đọc được, không tự sửa; ghi/activate với hours sai bị400, có thểngừng áp dụng để quản lý xử lý.

Giá/weight tối đa2số lẻ, không float/exponent/comma/âm; giá 0 không hợp lệ. Dates chỉ đọc, không tự gửi từ form. Bảng giá inactive cần hiện khi admin không lọc active; `Dang_Hoat_Dong` JSON bool; GET filter chỉ chuỗi0/1. Update là partial, ít nhất một trường; state riêng. No-op không đổi timestamp.

## State machine và lịch bị ảnh hưởng

| Từ | Đến cho VT05/VT06 |
|---|---|
| Sẵn Sàng | Đang Vệ Sinh, Bảo Trì, Ngừng Hoạt Động |
| Đang Vệ Sinh | Sẵn Sàng, Bảo Trì, Ngừng Hoạt Động |
| Bảo Trì | Sẵn Sàng, Ngừng Hoạt Động |
| Ngừng Hoạt Động | Sẵn Sàng |

VT03 chỉ hai trạng thái đầu và chuyển qua lại, không kích hoạt từ maintenance/stopped; server vẫn guard dù UI ẩn nút. Same state là no-op200 nếu role được phép. Occupied từ CT/actual nhận-chưa trả chặn chuyểnclean/maintenance/stopped. Unfinished CT chặn maintenance/stopped/type change, không xét quá hạn dự kiến là đã hết. Reactivate cần branch active. Chuyển không hợp lệ409; không có state Đang Lưu Trú trong Phong.

Type criteria changes kiểm từng CTgroup trên mọi room cùngtype; nếu bất kỳ group không phù hợp/thiếu dữ liệu thì409 cảrequest. Không yêu cầu FE sửa/hủy/phân lịch tự động. Error409 hiển thị message, giữ form để quản lý đối soát lịch ở module khác; API không trả danh tínhpet/client trong error.

Summary trả `Tong_So_Phong_Vat_Ly:int`, `Theo_Trang_Thai` map bốnstate→int, theo filters/scope. **Sẵn Sàng không phải phòng trống**; không đặt label “available” hoặc số chỗ có thể nhận ngay.

## Cảnh báo giá và sample thực tế

Price write `data:{Goi_Gia:PriceAdmin,warnings:Warning[]}`. `warnings:[]` không cảnh báo. `MISSING_HOURLY_RATE` báo type chưa public vì thiếuactive1h; `HIGHER_HOURLY_AVERAGE` có Ma_BG_Ngan/Ma_BG_Dai/message. HTTP200/201 vàsuccess true dù warning; UI hiển thị đã lưu + cảnh báo, không rollback giả hoặc báo fail. Cảnh báo chỉ so các gói hợp lệ đang hoạt động, không tự chỉnhgiá. Disable1h không cascade phòng/cácgói khác.

Mẫu **fixture E10 đã chạy HTTP**, token thay placeholder:

```json
{"success":true,"message":"Xử lý dữ liệu lưu trú thành công.","data":{"Goi_Gia":{"Ma_BG":"<mã sinh trong test>","Ma_Loai_Phong":"<loại tạo trong test>","Ten_Goi":"Gói 24","So_Gio":24,"Don_Gia":"0.25","Dang_Hoat_Dong":true},"warnings":[{"code":"HIGHER_HOURLY_AVERAGE","Ma_BG_Ngan":"<gói 1h giá0.01>","Ma_BG_Dai":"<gói24h>","message":"Giá bình quân gói dài cao hơn gói ngắn."}]},"csrf_token":"<token phiên>"}
```

Mã động trong sample được ghi placeholder; actual đầy đủ tại JSON evidence. Type writes trảTypeAdmin, roomwritesRoomAdmin, không có warnings ở envelope toàn hệ thống. Lỗi: successfalse,data null, status400/401/403/404/405/409/500; không coi500 là phòngkhôngcó.

## Session/CSRF và FE

```javascript
const created = await P.api('api/loai-phong.php?action=them', {
    method: 'POST', body: { Ten_Loai_Phong: 'Loại mới', Suc_Chua_Toi_Da: 2,
        Loai_TC_Tiep_Nhan: null, Can_Nang_Toi_Da_Kg: '10.00',
        Tong_Can_Nang_Toi_Da: '15.00', Mo_Ta: null }
});
const saved = await P.api('api/bang-gia-luu-tru.php?action=them', {
    method: 'POST', body: { Ma_Loai_Phong: created.data.Ma_Loai_Phong,
        Ten_Goi: 'Theo giờ', So_Gio: 1, Don_Gia: '30000.00' }
});
// saved.data.Goi_Gia / saved.data.warnings
await P.api('api/phong.php?action=cap-nhat-trang-thai', {
    method: 'POST', body: { Ma_Phong: 'P0102', Trang_Thai: 'Đang Vệ Sinh' }
});
```

P.api thật gửi X-CSRF-Token khi POST vàcookie cùng origin, đọcdata từenvelope. Layout cấp token; client độc lập GET auth?action=me (guest401 có tokenbootstrap), login xong dùngtoken mới. Không log/chia sẻ token/mật khẩu. Nếu403CSRF/401 bootstrap/tảilại hợp lệ, không retryghi vô hạn. Helper hiện không đọc token từ lỗi. Server không nhận GET đểghi.

UI render text bằng textContent/escape; mô tả không innerHTML. Khi lỗi giữform, success dùngDTO thật hoặcreload, không giảđịnh save. Disablecontrols theo role nhưng server là nguồnquyền. Khi sửacriteria có thể409doactivebooking mới, không loại bỏ kiểm để thôngqua form.

Kịch bản UI cần chạy sau merge: VT06 them type→room→1h→Mỹ thấytype; VT05 phòng nhánh mìnhcreate/edit/statetransition vàforeign403; VT03 vệsinh vàmaintenance403; VT02chỉ đọc; disablehourwarning→Mỹẩn→reactivate→hiện; giá thay đổi giữ nguyên snapshot cũ; criteria trả 409 và giữ form; descriptions text safe; loading/network/stale response. Chưa chạy UI thật trong taskBE.

Prompt Định:

> Đọc docs/backend/F19_Handover_Dinh.md và F17_F19_Backend.md. Nối15action quản trị bằng P.api/Session-CSRF, đúngscope/ma trậnroles. Form partial theoallowlist, NULLroomtype=both/weight=unlimited, state transition riêng. Hiển thịwarningsgiá dùsave thànhcông;409 lịch/criteria không tự hủy hoặcchuyển phòng. Summary là sốphòng vật lý, không phải phòng trống. Chạy INTEGRATION-DINH-UI và phối hợpMỹ sau merge; không sửaBE/Auth/Skill ngoài giao việc.
