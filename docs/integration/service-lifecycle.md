# Hợp đồng vòng đời dịch vụ — 18/12/2026

Phạm vi recovery do Minh giao: BE Minh, FE Định; workbook không có trong workspace để kiểm trực tiếp hàng Excel. Editor phiên này: source dịch vụ, JS lịch đặt và selector dữ liệu ở KhungVanHanh. Không sửa Auth/CRUD nhân viên/thú/đơn hàng của Lương. F24–F27 giữ mã theo tài liệu booking hiện có, không tạo mã F mới.

Endpoint `api/dich-vu-dat-lich.php?action=<action>` dùng session Core và envelope `success,message,data,csrf_token`. POST bắt buộc JSON object, tối đa16KiB, `X-CSRF-Token`. 400 validation,401 chưa đăng nhập,403 role/CSRF,404 ngoài owner/CN/phân công,409 trạng thái/xung đột,415 sai Content-Type. Không trả SQL/stack/credential.

| Action | Method / trường dữ liệu | Quyền |
|---|---|---|
| danh-sach | GET page,page_size,q,trang_thai,tu_ngay,den_ngay,ma_cn,ngay,loai,nhom,viec tùy chọn | VT01 sở hữu; VT02/05 cùng CN; VT03 công việc được giao; VT06 toàn hệ thống |
| chi-tiet | GET id | Cùng scope danh sách |
| tong-quan | GET | Scope phiên; trạng thái/thông báo từ DB; VT02/05/06 có tổng hóa đơn và đã thu theo CN |
| nhan-vien | GET ma_dl | VT02/05; care active đúng role và CN |
| phong | GET | VT02/05 cùng CN, VT03 phòng có phân công, VT06 toàn hệ thống |
| ap-dung-voucher | POST ma_dl,ma_voucher | VT01 chủ lịch, còn giữ/chưa đủ cọc |
| xac-nhan-lich | POST ma_dl | VT02/05, đủ cọc |
| check-in | POST ma_dl | VT02/05, lịch đã xác nhận |
| phan-cong | POST ma_dl,phan_cong | VT02/05, mảng dòng gồm loai (spa hoặc luu-tru), ma_ct, ma_nv, ma_nv_truoc. Lưu một giao dịch, 409 nếu trùng lịch hoặc dữ liệu cũ |
| phan-cong-grooming / phan-cong-luu-tru | POST ma_dl,ma_ct,ma_nv,ma_nv_truoc (rỗng nếu chưa giao) | VT02/05; assignee VT03 active cùng CN; Grooming không trùng giờ; đổi người cần mã đang hiển thị, khác trả 409 |
| bat-dau-grooming / hoan-thanh-grooming | POST ma_dl,ma_ct | VT03 được giao, đã check-in |
| ghi-nhat-ky | POST ma_dl,ma_ct,ma_tc,noi_dung,loai_hoat_dong | VT03 được giao phòng, thú thuộc phòng, đang lưu trú |
| hoan-thanh-luu-tru | POST ma_dl,ma_ct | VT02/05; phòng có phân công, đang lưu trú |
| de-xuat-phu-thu | POST ma_dl,noi_dung,so_tien | VT02/05 đang phục vụ, chưa hóa đơn; tiền chuỗi dương |
| phan-hoi-phu-thu | POST ma_dl,ma_pt,dong_y boolean | VT01 chủ lịch; phản hồi đã chốt không đổi |
| lap-hoa-don | POST ma_dl | VT02/05; tất cả chi tiết kết thúc, không phụ thu chờ; replay cùng hóa đơn |
| thanh-toan-con-lai-thu | POST ma_dl | VT02/05; development+demo key+loopback, số dư do server tính |
| ban-giao | POST ma_dl | VT02/05; hóa đơn phát hành, hết công nợ; lịch Hoàn Thành, phòng chờ vệ sinh |
| xac-nhan-ve-sinh | POST ma_phong | VT02/05 đúng CN hoặc VT03 có phân công phòng đã hoàn thành; phòng không còn thú |

```js
await P.api('api/dich-vu-dat-lich.php?action=phan-cong-luu-tru', {
    method: 'POST', body: { ma_dl: bookingId, ma_ct: roomDetailId, ma_nv: employeeId, ma_nv_truoc: currentEmployeeId ?? '' }
});
```

`chi-tiet` có Dat_Lich,Chi_Tiet,Phong,Phan_Cong,Phan_Cong_Luu_Tru,Nhat_Ky,Phu_Thu,Hoa_Don,Thanh_Toan,Chi_Phi và receipt. Khách nhận allowlist header, bỏ nhân viên/ghi chú phân công và chỉ đọc nhật ký; chỉ phản hồi phụ thu. Care chỉ nhận chi tiết/phòng/nhật ký được giao, không tài chính. Tiền DECIMAL string; MySQL DATETIME diễn giải +07:00 theo booking hiện tại.

POST dùng lại transaction/global booking lock; khóa branch/header, kiểm lại actor/assignee và trạng thái. Không nested transaction; wrapper retry toàn use case tối đa3lần cho1205/1213. Khoảng Grooming nửa mở; care không bị giữ độc quyền cả kỳ lưu trú.

Voucher có một mã/header. Scope và minimum theo subtotal tương ứng, cọc30% hiện hành trên net. Header đang giữ là reservation bền vững; count loại expired/cancel unpaid, vẫn giữ consumption sau đủ cọc. Không thêm usage table/counter, không tự hoàn voucher sau cọc. Apply đổi tiền giao dịch demo chưa trả trong cùng transaction, giữ nguyên deadline300s; retry không thêm lịch/lượt/payment. Net0 trả409 vì cổng hiện hành cần cọc dương; miễn cọc cần quyết định riêng.

Hóa đơn dùng giá đã chốt, giảm một lần, phụ thu khách đồng ý. Đã trả = Thành Công trừ Hoàn Tiền; late payment cần đối soát và không phục hồi tài nguyên. Adapter `app/Services/ThanhToanDichVu.php` dùng chung guard/chữ ký cho cọc và phần còn lại. Chưa có provider/key/webhook secret cho ngân hàng thật; không tạo QR hay tài khoản ngân hàng giả.

PC_Luu_Tru đúng4cột/3FK; không backfill/lịch sử phân công/ca trực. Đổi người không xóa nhật ký. Khi người phụ trách khóa/nghỉ/chuyểnCN/đổirole, Core invalidates phiên, guard ghi từ chối và lễ tân thấy `Can_Phan_Cong_Lai`. Chưa sửa API quản trị nhân viên của Lương để chủ động chặn điều chuyển; consumer này cần Lương review.

Thông báo là projection trạng thái/cọc/nhật ký/phụ thu từ MySQL, polling30s. Chưa có push/email/read-receipt bền vững. Báo cáo chỉ thống kê dịch vụ, không thay sản phẩm/kho/quyên góp. Booking V5 giữ bố cục/thuật toán; chỉ thêm voucher/link lịch sử và chặn cân nặng ở Backend. Các màn dịch vụ dùng view/JS thật qua KhungVanHanh; preview và màn ngoài dịch vụ giữ hiện trạng.

Tài liệu local: Learn/SERVICE RESUME.md, SERVICE MASTER EXECUTION.md, SERVICE E2E TEST RESULTS.md, SERVICE DEMO GUIDE.md. Learn/test được ignore có chủ ý; source chưa commit, chưa FE_HANDOFF_READY/DONE.

## Nghiệm thu cuối 18/12

- Ngày giờ nghiệp vụ theo Asia/Ho_Chi_Minh. Nhận phòng trong khoảng từ giờ nhận đến trước giờ trả. Lịch chỉ Grooming tiếp nhận trong ngày hẹn. VT03 được giao bắt đầu trong khung dự kiến, kết thúc sau khi đã bắt đầu thực tế. Trả phòng từ giờ trả dự kiến và sau khi xong Grooming của thú cùng phòng. Ghi nhật ký bằng nội dung do nhân viên chọn hoặc nhập.
- Đề xuất trên màn hình dựa vào tải việc, số phòng, số thú và khung trùng từ nhan-vien. Khi lưu, backend khóa và kiểm tra vai trò, chi nhánh, phân công trước đó, công suất và xung đột. Mỗi Ma_CT_DP có một người phụ trách.
- Bộ lọc ngay nhận tao, dich-vu hoặc giao-dich. Tổng giao dịch thành công theo kỳ trong Tong_Giao_Dich. GET phong trả Lich theo phạm vi phiên. Bảng phòng phân biệt trạng thái vật lý, khách thực tế và lịch tương lai.
- POST api/dat-lich.php?action=xac-nhan-dat-coc cho phép ghi_chu tối đa 500 ký tự, lưu trên lịch mới. Mã rút gọn chỉ dùng hiển thị.
