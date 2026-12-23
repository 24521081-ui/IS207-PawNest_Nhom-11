# Hợp đồng vòng đời dịch vụ — 18/12/2026

Phạm vi recovery do Minh giao: BE Minh, FE Định; workbook không có trong workspace để kiểm trực tiếp hàng Excel. Editor phiên này: source dịch vụ, JS lịch đặt và selector dữ liệu ở KhungVanHanh. Không sửa Auth/CRUD nhân viên/thú/đơn hàng của Lương. F24–F27 giữ mã theo tài liệu booking hiện có, không tạo mã F mới.

Endpoint `api/dich-vu-dat-lich.php?action=<action>` dùng session Core và envelope `success,message,data,csrf_token`. POST bắt buộc JSON object, tối đa16KiB, `X-CSRF-Token`. 400 validation,401 chưa đăng nhập,403 role/CSRF,404 ngoài owner/CN/phân công,409 trạng thái/xung đột,415 sai Content-Type. Không trả SQL/stack/credential.

| Action | Method / trường dữ liệu | Quyền |
|---|---|---|
| danh-sach | GET page,page_size,q,trang_thai,tu_ngay,den_ngay,ma_cn,ngay,loai,nhom,viec tùy chọn | VT01 sở hữu; VT02/05 cùng CN; VT03 công việc được giao; VT06 toàn hệ thống |
| chi-tiet | GET id | Cùng scope danh sách |
| tong-quan | GET | Scope phiên; trạng thái/thông báo từ DB; VT02/05/06 có tổng hóa đơn và đã thu theo CN |
| hoat-dong-le-tan | GET | VT02 có hồ sơ nhân viên, chỉ chi nhánh của phiên |
| phan-cong-le-tan | GET ngay (YYYY-MM-DD) | VT02 có hồ sơ nhân viên, chỉ chi nhánh của phiên |
| khung-gio-doi-grooming | GET ma_dl,ngay (YYYY-MM-DD) | VT02 cùng chi nhánh, lịch chỉ Grooming đã xác nhận và chưa tiếp nhận |
| doi-gio-grooming | POST ma_dl,bat_dau,ma_yeu_cau | Cùng phạm vi xem phương án. Mã yêu cầu gồm 32 ký tự hex và được giữ khi gửi lại |
| hoan-doi-ca | POST ngay,ma_nv,ma_nv_doi,phien_ban,phien_ban_doi | VT02, cả hai ca cùng chi nhánh và chưa bắt đầu |
| nhan-vien | GET ma_dl | VT02/05; care active đúng role và CN |
| phong | GET | VT02/05 cùng CN, VT03 phòng có phân công, VT06 toàn hệ thống |
| ap-dung-voucher | POST ma_dl,ma_voucher | VT01 chủ lịch, còn giữ/chưa đủ cọc |
| xac-nhan-lich | POST ma_dl | VT02/05, đủ cọc |
| check-in | POST ma_dl, ma_thu_cung và xac_nhan_huy tùy chọn | VT02/05, lịch đã xác nhận. Bỏ danh sách dùng toàn bộ thú còn hiệu lực |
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

`hoat-dong-le-tan` trả tối đa 8 sự kiện mới nhất gồm `Ma_DL`, `Loai`, `Thoi_Diem` và `Ma_Nguon`. Nguồn thời gian gồm ngày tạo lịch, giao dịch thành công, nhận/trả phòng và giờ bắt đầu/kết thúc Grooming thực tế. Bàn giao dùng ngày cập nhật của lịch đã chuyển sang Hoàn Thành. Hệ thống chưa lưu thời điểm check-in riêng cho lịch chỉ Grooming.

Phân công V6 đọc Grooming từ `CT_Dat_DV` và `PC_DV`. Migration `database/migrations/20261223_phan_cong_le_tan.sql` bổ sung `Ca_Lam`, `Ky_Nang_Ca_Lam` và `Cong_Viec_Ve_Sinh`. Công việc vệ sinh liên kết tới chi tiết phòng. Trả phòng tạo yêu cầu và xác nhận vệ sinh ghi giờ kết thúc. Khi thiếu khung giờ dự kiến, công việc xuất hiện dưới Timeline và vẫn tham gia KPI. Hoạt động hoàn thành vệ sinh và Grooming cung cấp `Ngay_Cong_Viec` để mở đúng công việc từ Tổng quan.

Hoán đổi cập nhật hai ca và các phân công Grooming, vệ sinh trong một giao dịch. Server kiểm lại phiên bản ca, chi nhánh, chuyên môn, giờ làm và việc chồng lấn. Giờ dịch vụ trên lịch hẹn được giữ nguyên. Dữ liệu hiện hành có một ca liên tục mỗi nhân viên mỗi ngày và chưa có nguồn thời gian nghỉ.

Panel V7 đọc `Nhan_Vien[].SDT` từ tài khoản nhân viên, `SDT_Khach_Hang` từ hồ sơ khách, `Thoi_Diem_Giao` từ phân công Grooming và `Ten_Phong` từ danh mục phòng. Công việc dọn phòng có thể chưa có giờ phân công hoặc giờ bắt đầu thực tế. Panel để trống các mốc thiếu dữ liệu.

Đổi giờ kiểm lại ca, chuyên môn và lịch bận trong khóa ghi Booking. Giờ và phân công của đúng lịch đã chọn được cập nhật cùng khoản phụ thu 50.000 đ, kể cả đổi trong ngày. Server dùng mã yêu cầu cùng mã lịch và giờ đã chọn để nhận diện gửi lại. Khoản cọc giữ nguyên. Chi tiết trả tổng `Phi_Doi_Gio_Grooming` từ phụ thu đã xác nhận.

Migration `20261223_tiep_nhan_dat_lich.sql` lưu giờ hẹn và thời điểm tiếp nhận chung theo `Ma_DL`. VT02 gửi `ma_dl` để tiếp nhận toàn bộ thú cưng còn hiệu lực. Yêu cầu chỉ nhận một phần hoặc tiếp nhận lại trả 409. Các công việc Grooming giữ trạng thái chờ thực hiện tới khi nhân viên bắt đầu. Lượt Grooming đã quá giờ cần xác nhận giờ mới trước khi tiếp nhận.

Danh sách và chi tiết VT02 trả `Su_Kien_Le_Tan` với khóa `Ma_DL:receive` và `Ma_DL:handover`. Cả Tuần và Ngày lấy giờ dự kiến từ cùng cặp sự kiện. `Gio_Giao` lấy mốc đã xác nhận trên phiếu tiếp nhận hoặc giờ bắt đầu sớm nhất. `Gio_Nhan` là mốc kết thúc muộn nhất trong tất cả dịch vụ còn hiệu lực, gồm cả trả phòng. Mốc thực tế lấy từ phiếu tiếp nhận và bàn giao. Lượt cũ thiếu mốc thực tế trả giá trị rỗng. Đổi giờ ghi lịch mới vào các chi tiết hiện có và giữ nguyên khóa sự kiện. `gio_hen_hien_tai` trong yêu cầu đổi giờ đối chiếu phiên bản khung đã báo, còn `ma_yeu_cau` nhận diện lần gửi lại để tránh thu phí lần nữa.

Seed `SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3306 --tiep-nhan-demo` xem trước lượt mẫu bị hủy, hoàn cọc mô phỏng và hai lượt Grooming ba thú cưng tại Phú Nhuận. Thêm `--apply` trong môi trường development có bật cổng thanh toán thử để ghi kết quả. Seed nhận diện lượt cũ bằng mã đặt, dấu mẫu và giao dịch `PAWNEST_DEMO` trước khi hủy.

Tiền cọc hiện được ghi theo lịch và giá phòng có thể áp chung cho nhiều thú cưng. Để bật nhận một phần với cọc, cần chốt bảng phân bổ bất biến theo chi tiết dịch vụ hoặc suất sử dụng phòng ngay khi chốt booking, quy tắc phân bổ voucher và làm tròn, cùng cách ghi khoản cọc giữ lại riêng với khoản cọc được khấu trừ.

Nạp demo trên database development loopback sau migration bằng `php database/samples/SERVICE_LIFECYCLE_SAMPLE_DATA.php --port=3306 --phan-cong --apply` với `APP_ENV=development` và `PAWNEST_DEMO_PAYMENT=1`. Seed tái sử dụng lịch mẫu cùng chi nhánh, lưu khóa mẫu riêng và sinh mã chính thức cho lịch mới.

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
