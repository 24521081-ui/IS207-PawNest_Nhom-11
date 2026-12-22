# PawNest · Đối chiếu Frontend và MySQL ngày 14/12/2026

**Ưu tiên xử lý trước khi nối dữ liệu thật**

1. VT02 → VT04 đang phụ thuộc hai bước đơn hàng ngoài danh sách trạng thái MySQL. Nếu dùng nguyên giá trị trả về, nút đóng gói và bàn giao có thể không đi đúng bước.
2. VT02 → VT03 đang chọn một thú theo lịch. Cần xác định thú theo từng dịch vụ hoặc từng phòng trước khi dùng thông tin sức khỏe và ghi nhật ký.
3. VT04 suy tồn từ quầy và dựng biến động từ phiếu. Khi nối thật phải tách số dự kiến khỏi số đã ghi nhận. VT02 cũng cần dùng số thu ròng trước khi bàn giao.

## Phạm vi và bằng chứng

Chỉ khảo sát bản làm việc PawNest-New-LeTan-Work. Thư mục không có Git metadata nên không xác định được branch, HEAD và diff. Không kiểm tra repository gốc. Đã đọc toàn bộ `database/README.txt`, là file duy nhất trong thư mục. Không có script SQL hay bộ seed để kiểm tra từng bản ghi mẫu. Đã dùng SELECT trên MySQL 8.4.13 cục bộ theo cấu hình dự án, đọc metadata cột, enum, quan hệ, đếm từng bảng và view, nhóm trạng thái. Không lấy thông tin cá nhân, không ghi dữ liệu hay chạy trình duyệt. Đây là đánh giá source, chưa nghiệm thu hành vi khi chạy hoặc xác minh mức sẵn sàng từng API.

**45 bảng, 6 view, 5 bảng có dữ liệu.** 40 bảng còn lại và cả 6 view đều trả 0 dòng. Các ví dụ trên màn nghiệp vụ chủ yếu đến từ JavaScript hoặc PHP. Không có căn cứ gọi một đơn hay lịch demo cụ thể là bản ghi MySQL bị bỏ sót.

| Bảng có dữ liệu | Số dòng | Đã sử dụng và phần chưa khai thác |
|---|---|---|
| vai_tro | 6 | Đủ VT01–VT06. Menu và nhãn nội bộ viết cố định. Có thể lấy tên chuẩn, vẫn giữ ánh xạ điều hướng theo mã. |
| tai_khoan | 7 | Đều hoạt động, VT02 có hai, mỗi vai trò còn lại một. Đã có phiên và cập nhật hồ sơ. Danh sách quản trị mẫu chưa phản ánh đầy đủ các tài khoản. |
| nhan_vien | 6 | Đều đang làm việc. Layout nhận mã nhân viên, danh sách quản lý và người thực hiện demo chưa chứng minh được phân công thật. |
| chi_nhanh | 1 | Đang hoạt động. Màn nội bộ nhận chi nhánh phiên, trang khách và quản trị còn nhiều chi nhánh mẫu. |
| khach_hang | 1 | Có hồ sơ, không có đơn, lịch hoặc thú. Bộ lọc khách đã giao dịch của VT02 có thể trả rỗng đúng nghiệp vụ. Không tự đưa hồ sơ này vào danh sách quầy. |

README mô tả 44 SKU, 8 phiếu nhập, 4 voucher, 12 gói phòng và 17 nhân viên. Bốn nhóm đầu chưa có dữ liệu đối chiếu tương ứng, riêng gói phòng không thấy bảng riêng. Không suy ra các SKU demo là SKU thật. README nhắc giảm trực tiếp trên lịch, nhưng `dat_lich` cục bộ thiếu `Giam_Gia`, trong khi `hoa_don` có cột này. Cần nhóm xác nhận phiên bản trước khi áp dụng gói, voucher lịch hoặc quy tắc phút lẻ. Không tự dựng đường dẫn ảnh.

**Cách đọc bảng** · Mỗi nhóm thuộc tính cùng thứ tự với bảng DB. File JS thuộc `public/js/`, view thuộc `app/Views/`. Đường dẫn chạy tra từ `public/index.php`, `layouts/KhungVanHanh.php`, `Components/MenuQuanTri.php`. VT02 dùng các view trong `VanHanh/{LichDat,DonHang,KhachHang,POS}` và `LeTan.js`. VT03–06 dùng `VanHanh/Portal.php` và `AdminConsole.js`. VT02–04 chia sẻ `StaffDemo.js`. Không tính file view rời là tính năng đã có nếu chưa thấy trong luồng route.

**Bắt buộc bổ sung** áp dụng khi có nguy cơ sai dữ liệu hoặc thiếu bước chính. **Nên bổ sung** cải thiện tra cứu. **Không cần hiển thị** dành cho phần trùng hoặc nội bộ. **Chờ Backend** cần dữ liệu hoặc kết quả xử lý thật. **Cần nhóm xác nhận** khi chưa rõ quyền hoặc cách lưu. Cột API ghi nhu cầu khi tích hợp, không khẳng định cần viết endpoint mới.

## VT02 · Lễ tân

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT02 | Tổng quan và hàng chờ | `dat_lich`<br>`ct_dat_dv` | Ma_CN, Trang_Thai, Han_Thanh_Toan<br>Bat_Dau_Du_Kien | Có hàng nhận, bàn giao, phụ thu và lọc ngày, loại, trạng thái. Giờ muộn lên trước | Khó thấy lượt gần nhất và lịch sắp hết hạn cọc | Cho đổi thứ tự giờ, đánh dấu hạn riêng với giờ hẹn | Nên bổ sung | LeTan.js 120–175 | Có |
| VT02 | Duyệt lịch | `dat_lich`<br>`thanh_toan` | Tien_Coc_Yeu_Cau, Ngay_Duyet, Ly_Do_Huy<br>Loai_GD, Trang_Thai, So_Tien | Có duyệt, từ chối và kiểm tra cọc demo | Chưa phân biệt cọc đang chờ, muộn, hoàn và thực thu | Hiện yêu cầu, hạn, kết quả cọc, thời điểm duyệt hoặc lý do. Khóa duyệt theo kết quả trả về | Bắt buộc bổ sung | LeTan.js approvalError | Có |
| VT02 | Chi tiết dịch vụ | `ct_dat_dv`<br>`pc_dv` | Ma_CT_DV, Ma_TC, Bat_Dau_Du_Kien, Ket_Thuc_Du_Kien, Trang_Thai, Ghi_Chu<br>Ma_NV_Thuc_Hien | Nhiều dòng giá và nhân viên nhưng một petId chung | Có thể gán nhầm thú hoặc giờ cho từng dịch vụ | Ghép từng dòng với thú, khung giờ, ghi chú và người làm. Phân biệt Chờ Xác Nhận với Đã Giữ Chỗ | Bắt buộc bổ sung | LeTan.js 316–357 | Có |
| VT02 | Chi tiết phòng | `ct_dat_phong`<br>`ct_tc_dat_phong` | Hinh_Thuc_Luu_Tru, Gia_Gio_Khi_Dat, So_Luong_Tinh_Gia, Don_Gia_Khi_Dat, Thanh_Tien<br>Ma_TC, Ghi_Chu | Một thẻ thú và giá dòng | Thiếu danh sách theo phòng và cơ sở tính giá | Hiện từng thú kèm lưu ý, giờ hoặc đêm, số lượng, giá lúc đặt và thành tiền | Bắt buộc bổ sung | LeTan.js renderLeTanAppointmentDetail | Có |
| VT02 | Tiếp nhận và bàn giao | `ct_dat_phong`<br>`dat_lich` | Nhan_Phong_Du_Kien, Tra_Phong_Du_Kien, Nhan_Phong_Thuc_Te, Tra_Phong_Thuc_Te<br>Trang_Thai, Ghi_Chu | Có tình trạng đầu vào, ghi chú hai lần, giờ thực và chặn còn nợ | Các trường intakeCondition, handoverNote, receptionStatus không có cột riêng trên lịch. Chỉ xử lý một phòng | Chốt cách lưu theo lượt, tách giờ phòng với giờ grooming. Chỉ báo thành công sau khi nhận lại kết quả | Cần nhóm xác nhận | LeTan.js 520–558 | Có |
| VT02 | Phụ thu | `phu_thu_dat_lich` | Ma_DL, Noi_Dung, So_Tien, Trang_Thai, Ngay_Phan_Hoi | Tính dòng Đồng ý, chặn khoản chờ. Mẫu còn gắn loại và chi tiết | Đã Xác Nhận có thể bị tính là chờ. Bảng gắn lịch, không có khóa dòng dịch vụ | Ánh xạ ba trạng thái, hiện ngày phản hồi, chỉ cộng khoản đã xác nhận một lần kể cả trả muộn | Bắt buộc bổ sung | LeTan.js 180–259 | Có |
| VT02 | Quyết toán | `hoa_don`<br>`cthd` | Ma_HD, Trang_Thai, Giam_Gia, Tong_Tien<br>Ten_Khoan_Thu, Loai_Khoan_Thu, So_Luong, Don_Vi_Tinh, Don_Gia, Thanh_Tien | Tính tại máy, chốt biên nhận và khóa phụ thu theo item.invoice | Chưa phân biệt Nháp và Đã Phát Hành. Dễ nhầm giảm giá dự kiến với giảm trên hóa đơn | Xem lại hóa đơn theo dòng, tổng và giảm đã chốt. Không suy ra đã phát hành chỉ từ việc có bản ghi | Bắt buộc bổ sung | LeTan.js leTanServicePayment | Có |
| VT02 | Thu tiền và trả thú | `vw_tong_hop_hoa_don`<br>`thanh_toan` | Tien_Da_Thu_Rong, Tong_Tien<br>Loai_GD, Phuong_Thuc_TT, Thoi_Diem_TT, Trang_Thai | Trừ depositPaid và prepaid, xác nhận tiền mặt hoặc chuyển khoản | Thiếu lịch sử thu, hoàn và trạng thái chưa rõ. Số dư âm bị coi là lỗi chung | Tách cọc, thanh toán, hoàn. Hiện số dư được xác nhận và cảnh báo thu thừa. Chặn thu lặp khi kết quả chưa rõ | Chờ Backend | LeTan.js 180–194, 540–550 | Có |
| VT02 | Đơn hàng | `don_hang` | Trang_Thai, Kenh_Ban, Ngay_Tao, Han_Thanh_Toan | Tìm mã, khách, điện thoại, tên hàng. Bộ lọc trộn Phiếu POS demo, Đang Xử Lý, Đã Đóng Gói | Ba giá trị ngoài enum. Duyệt ghi Đang Xử Lý | Lọc riêng kênh và khoảng ngày, cho đổi thứ tự. Dùng sáu trạng thái DB, chốt kết quả duyệt chung với VT04 | Bắt buộc bổ sung | LeTan.js 361–375, 699 | Có |
| VT02 | Chi tiết đơn | `don_hang`<br>`ct_don_hang` | Loi_Nhan, Giam_Tien_Hang, Giam_Phi_Giao, Ma_PTG, Ngay_Hoan_Thanh<br>Ten_Hang_Khi_Dat, Don_Gia_Khi_Dat, So_Luong | Có địa chỉ, SKU, thành tiền, duyệt hoặc hủy. Giảm gộp, số sản phẩm tính theo số dòng | Thiếu lời nhắn, cách giao, giảm từng phần và ngày xong | Hiện thông tin giao, đơn giá lúc đặt, tách giảm. Ghi rõ số dòng hoặc cộng số lượng | Nên bổ sung | LeTan.js 369–393 | Có |
| VT02 | Khách và thú | `khach_hang`<br>`thu_cung` | Ma_KH, Ho_Ten, SDT<br>Ma_TC, Gioi_Tinh, Ngay_Sinh, Dang_Hoat_Dong, Duong_Dan_Anh | Tìm khách, thú trong giao dịch chi nhánh, có giống, kg, sức khỏe và hai lịch sử | Ảnh biểu tượng, chưa rõ tuổi, giới tính và hồ sơ ngưng hoạt động | Bổ sung trong thẻ thú khi có dữ liệu, tính tuổi từ ngày sinh, giữ lịch sử cũ | Nên bổ sung | LeTan.js 397–425 | Có |
| VT02 | Hồ sơ khách | `khach_hang` | SDT, Email | Điện thoại xuất hiện ở tiêu đề thẻ và trường chi tiết | Lặp liên hệ | Giữ một cụm liên hệ | Không cần hiển thị | LeTan.js 420 | Không |
| VT02 | POS chọn hàng | `phien_ban_sp`<br>`san_pham`<br>`ton_kho` | Ma_SKU, Ten_Phan_Loai, Gia_Ban, Trang_Thai<br>Loai_SP<br>SL_Kha_Dung | Có tìm kiếm, giỏ, kiểm tra p.stock và giá mẫu | Chưa đảm bảo SKU đang bán, đúng tồn sau giữ chỗ | Lọc hàng bán hoặc cả hai, ẩn vật tư thuần, kiểm tra lại trước chốt và giữ giỏ nếu tồn đổi | Bắt buộc bổ sung | LeTan.js 426–434, StaffDemo.js | Có |
| VT02 | POS ưu đãi và phiếu | `voucher`<br>`don_hang` | Ma_Voucher, Loai, Gia_Tri, Don_Toi_Thieu, Giam_Toi_Da, Gioi_Han_Moi_KH<br>Ma_DH, Ma_Voucher, Phuong_Thuc_TT | Khách lẻ hoặc có hồ sơ, DEMO10 giảm 10%, xem lại phiếu cục bộ | Không kiểm hiệu lực, hạn mức và điều kiện khách lẻ từ nguồn thật | Hiện ưu đãi hợp lệ và lý do từ chối, nhận mã đơn và kết quả thu trước khi in lại phiếu | Chờ Backend | LeTan.js 579–664 | Có |

## VT03 · Nhân viên chăm sóc

Giữ đúng hai mục **Lịch được phân công** và **Vệ sinh phòng** như menu hiện tại. Các dòng về thú, chủ, ảnh, vật tư và lịch sử đều nằm trong chi tiết công việc. Các route cũ care-pets, care-services, care-stays còn khai báo riêng, không cần thêm vào menu.

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT03 | Lịch được phân công | `pc_dv`<br>`ct_dat_dv` | Ma_PC_DV, Ma_NV_Thuc_Hien, Thoi_Diem_Giao, Trang_Thai<br>Ma_CT_DV, Bat_Dau_Du_Kien, Ket_Thuc_Du_Kien | Có thẻ theo trạng thái, tự xếp giờ. Việc từ lịch chung chỉ vào khi đã tiếp nhận hoặc hoàn tất có log | Dễ mất việc sắp tới, đã hủy hoặc hoàn thành chưa ghi log | Nạp theo phân công, hiện giờ giao và khoảng dự kiến, chỉ mở bắt đầu khi đủ điều kiện. Giữ việc hủy ở chế độ xem | Bắt buộc bổ sung | AdminConsole.js loadOperations, careJobs | Có |
| VT03 | Tra cứu trong lịch | `dat_lich`<br>`thu_cung`<br>`ct_dat_phong` | Ma_DL<br>Ten_TC<br>Ma_Phong | careBoard lọc theo nhóm tiến độ | Thiếu tìm nhanh theo thú, lịch, phòng và ngày | Lọc ngay trên bảng hiện có, giữ bộ lọc khi đóng chi tiết | Nên bổ sung | AdminConsole.js careBoard | Không nếu đã tải đủ |
| VT03 | Chi tiết công việc | `thu_cung`<br>`khach_hang`<br>`ct_dat_dv` | Ma_TC, Loai, Can_Nang_Kg, Ngay_Sinh, Ghi_Chu_Suc_Khoe<br>Ho_Ten, SDT<br>Ghi_Chu | Đã có chủ, điện thoại, giống, tuổi, giới tính, sức khỏe, yêu cầu. Tra theo booking.petId hoặc tên | Thiếu kg, loài rõ ràng, ghi chú riêng. Trùng tên dễ nhầm | Dùng mã thú từng dòng, thêm kg, loài và ghi chú, tính tuổi nếu có ngày sinh. Chỉ hiện liên hệ cho việc được giao | Bắt buộc bổ sung | AdminConsole.js careInfo, careBody | Có |
| VT03 | Tiến độ và lịch sử | `pc_dv` | Bat_Dau_Thuc_Te, Ket_Thuc_Thuc_Te, Trang_Thai, Ghi_Chu | Có bắt đầu, hoàn thành và dòng thời gian demo | Chờ thực hiện khác Đã Phân Công. Ba nhóm UI không bao quát Đã Hủy | Ánh xạ trạng thái phân công độc lập với dịch vụ, trả thời điểm thật sau thao tác, khóa việc đã hủy | Bắt buộc bổ sung | AdminConsole.js careChoices, nextCareAction | Có |
| VT03 | Vật tư trong chi tiết | `dinh_muc_vat_tu_dv`<br>`san_pham` | Ma_DV, Ma_SKU, Loai_TC, Can_Nang_Tu, Can_Nang_Den, Luong_Tieu_Hao<br>Don_Vi_Tinh | Có thêm vật tư nhưng chỉ chọn SKU-045 và SKU-046 | Thiếu định mức theo dịch vụ, loài, kg và đơn vị | Gợi ý đúng SKU và lượng, tách dự kiến với đã dùng. Chỉ báo đã xuất khi có kết quả kho | Chờ Backend | AdminConsole.js addMaterial, materials | Có |
| VT03 | Nhật ký và ảnh grooming | `pc_dv`<br>`bien_dong_tk` | Ghi_Chu<br>Loai_Bien_Dong, Ma_Chung_Tu_Tham_Chieu | Có bước, ảnh và ghi chú lưu trong trình duyệt | Không thấy bảng lịch sử ảnh từng bước grooming. GROOMING_OUT chỉ là biến động | Chốt dữ liệu lưu được và cách xem lại. Không dùng nhầm nhật ký phòng hoặc hứa ảnh đã đồng bộ | Cần nhóm xác nhận | AdminConsole.js openCareUpdate, StaffDemo.js | Có |
| VT03 | Nhật ký lưu trú | `nhat_ky_luu_tru` | Ma_CT_DP, Ma_TC, Ma_NV, Loai_Hoat_Dong, Noi_Dung, Duong_Dan_Anh, Thoi_Diem | Có ảnh, ngày, ăn, nước, sức khỏe. Gom theo phòng chi tiết và ngày | Thiếu Nghỉ Ngơi, nhãn ăn và uống khác enum. careDetail tìm lần đầu theo id | Chuẩn hóa sáu nhóm, giữ chi tiết ăn uống trong nội dung, chọn đúng thú và ngày khi mở lại, xem ảnh theo quyền | Bắt buộc bổ sung | AdminConsole.js openStayLog, careJobs, 665–669 | Có |
| VT03 | Phân công lưu trú | `ct_tc_dat_phong`<br>`nhat_ky_luu_tru` | Ma_CT_DP, Ma_TC, Ghi_Chu<br>Ma_NV | Dùng d.employee, suy tiến độ ngày từ nhật ký | Người ghi chưa chắc là người được giao. pc_dv chỉ nối dịch vụ | Chốt nguồn giao việc theo phòng và ngày, không tự coi có nhật ký là xong | Cần nhóm xác nhận | AdminConsole.js loadOperations, careJobs | Có |
| VT03 | Vệ sinh phòng | `phong`<br>`vw_thu_cung_dang_luu_tru` | Ma_Phong, Khu_Vuc, Trang_Thai<br>Ma_Phong, Ma_TC | Có ghi chú, giờ bắt đầu và xong, chặn phòng có thú. Demo có Chờ vệ sinh và Đang sử dụng | Hai nhãn ngoài enum, chưa rõ nguồn giao việc và lịch sử vệ sinh | Tách tình trạng có thú khỏi trạng thái phòng, hiện khu vực. Chặn bảo trì và ngừng hoạt động, xác nhận nguồn hàng chờ sau trả | Cần nhóm xác nhận | AdminConsole.js cleaningJob, roomChoices, careBody | Có |

## VT04 · Nhân viên kho

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT04 | Tổng quan và tồn kho | `vw_ton_kho_chi_nhanh` | Ma_CN, Ma_Kho, Ma_SKU, SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung, Dinh_Muc_Ton_Toi_Thieu, Ngay_Cap_Nhat | Đã có bốn số, tải lại. Suy tồn từ POS, giữ 1 trên vài SKU và ngưỡng 5 | Cảnh báo dựa trên số dựng, thiếu thời điểm đồng bộ | Dùng số theo kho và cảnh báo từ vw_canh_bao_ton_kho. Ưu tiên thiếu nhiều nhất, phân biệt chưa tải với tồn 0 | Bắt buộc bổ sung | AdminConsole.js loadOperations, warehouseDashboard | Có |
| VT04 | Sản phẩm và tồn | `san_pham`<br>`phien_ban_sp` | Loai_SP, Don_Vi_Tinh<br>Ten_Phan_Loai, Kich_Thuoc, Mau_Sac, Trang_Thai | products dùng lại inventory, đổi định dạng mã SKU | Dễ nhầm vật tư với hàng bán, trùng nội dung | Giữ nguyên mã, bổ sung phân loại, đơn vị và trạng thái ở chi tiết sản phẩm, tránh lặp bảng số tồn | Nên bổ sung | AdminConsole.js loadOperations, pageMeta | Có |
| VT04 | Phiếu nhập | `phieu_nh`<br>`ct_pnh` | Nha_Cung_Cap, Ngay_Nhap, Ghi_Chu, Trang_Thai<br>Ma_SKU, So_Luong, Don_Gia_Nhap | Có nhiều dòng và đơn giá tham khảo, gộp nhà cung cấp với nội dung | Thiếu ngày nhập riêng và giá nhập xác nhận. Dòng mẫu dùng 90.000 | Tách nhà cung cấp, ngày nhập, ghi chú và đơn giá từng SKU. Xem lại nháp, duyệt, hủy | Bắt buộc bổ sung | AdminConsole.js openWarehouseDocForm, docLineHtml | Có |
| VT04 | Xuất kho | `bien_dong_tk` | Loai_Bien_Dong, Ma_Chung_Tu_Tham_Chieu, Ly_Do, SL_Bien_Dong_Thuc_Te | Có phiếu xuất tự do và lý do | Không thấy bảng phiếu xuất độc lập. Thiếu nguồn đơn hoặc công việc | Chốt chứng từ nguồn và quyền xác nhận. Phân biệt ORDER_OUT, POS_OUT, GROOMING_OUT để tránh xuất trùng | Cần nhóm xác nhận | AdminConsole.js openWarehouseDocForm, submitDoc | Có |
| VT04 | Kiểm kê | `phieu_kiem_ke`<br>`ct_kiem_ke` | Ngay_Chot, Trang_Thai<br>SL_He_Thong, SL_Thuc_Te, Ly_Do, Ma_BD_Cuoi | Có số đếm, chênh lệch và lý do chung. Đặt min bằng số giữ | Thiếu lý do từng SKU. Có thể chặn khai đúng thiếu hụt | Hiện số lúc kiểm, nhập lý do theo dòng, cảnh báo tồn thay đổi. Xác nhận quy tắc khi đếm dưới số giữ trước chốt | Bắt buộc bổ sung | AdminConsole.js 241–246, syncDocForm | Có |
| VT04 | Hao hụt trong Xuất kho | `hao_hut_vat_tu` | Ma_SKU, So_Luong, Ly_Do, Duong_Dan_Anh, Trang_Thai, Ngay_Duyet | Biểu mẫu chung nhiều dòng, gửi Chờ xem xét demo | Một bản ghi chỉ có một SKU, thiếu ảnh và kết quả từng dòng | Tách từng SKU khi gửi, đính kèm ảnh khi có. Hiện Chờ Duyệt, Đã Duyệt hoặc Từ Chối. Không tự trừ tồn | Bắt buộc bổ sung | AdminConsole.js warehouseTabs, submitDoc | Có |
| VT04 | Biến động kho | `bien_dong_tk` | Loai_Bien_Dong, SL_Bien_Dong_Thuc_Te, SL_Bien_Dong_Giu_Cho, Thoi_Diem_Phat_Sinh, Ma_Chung_Tu_Tham_Chieu, Ma_NV_Ghi_Nhan, Ly_Do | movementRows trải dòng phiếu kể cả dự kiến, có tìm và lọc chung | Thiếu sổ thực, giữ và nhả, thời điểm và người ghi thật | Tách dự kiến khỏi sổ. Hiện hai lượng có dấu. Lọc 9 loại, SKU, chứng từ và khoảng giờ, mới nhất trước | Bắt buộc bổ sung | AdminConsole.js 328, detail | Có |
| VT04 | Chuẩn bị và giao | `don_hang`<br>`ct_don_hang` | Trang_Thai, Ma_PTG, SDT_Nguoi_Nhan, Loi_Nhan, Phuong_Thuc_TT<br>Ma_SKU, So_Luong | Có chuẩn bị, đóng gói và bàn giao shipper. Dữ liệu lấy từ quầy, có địa chỉ | Phụ thuộc hai trạng thái ngoài DB, thiếu liên hệ, lời nhắn và cách giao. Kiểm khả dụng có thể bỏ qua phần đã giữ cho chính đơn | Dùng bước UI riêng, hiện hướng dẫn giao và COD khi cần. Chỉ cho bàn giao theo kết quả kiểm hàng của đơn | Bắt buộc bổ sung | AdminConsole.js stages, prepareOrder | Có |
| VT04 | Kết quả giao | `don_hang`<br>`thanh_toan` | Trang_Thai, Ngay_Hoan_Thanh<br>Trang_Thai, Phuong_Thuc_TT | Đang Giao và Hoàn Thành chỉ xem trong luồng kho | Chưa rõ ai xác nhận giao xong và thu COD | Chốt người thao tác. Hiện kết quả và giờ hoàn thành, chỉ mở nút nếu thuộc quyền kho | Cần nhóm xác nhận | AdminConsole.js fulfillmentDetail, stages | Có |
| VT04 | Nhận hàng trả | `tra_hang`<br>`ct_tra_hang` | Trang_Thai, Ngay_Nhan, Ma_NV_Nhan<br>Ma_CT_DH, SL_Yeu_Cau, SL_Thuc_Nhan, SL_Nhap_Lai, Ghi_Chu_Kiem_Tra, Duong_Dan_Anh | Tạo mẫu từ DH05, có thực nhận, tình trạng và ghi chú chung, kết thúc Đã nhận mẫu | Thiếu lượng nhập lại, bằng chứng và kết luận từng dòng | Chỉ nhận yêu cầu đã duyệt. Đối chiếu yêu cầu, nhận, nhập lại theo dòng. Hiện Đã Nhận Hàng riêng với hoàn tiền | Bắt buộc bổ sung | AdminConsole.js receiveReturn, warehouseTabs | Có |
| VT04 | Chi tiết nội bộ | `ton_kho`<br>`ct_kiem_ke`<br>`ct_don_hang` | Gia_Von_Binh_Quan<br>Ma_BD_Cuoi<br>Gia_Von_Khi_Ban | Màn tác nghiệp chủ yếu dùng số lượng | Không thiếu trường để người dùng sửa | Giữ giá vốn và mốc kiểm soát ở lớp xử lý, không thay đơn giá nhập bằng giá vốn | Không cần hiển thị | AdminConsole.js docDetail | Không |

## VT01 · Khách hàng

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT01 | Trang chủ, chi nhánh, dịch vụ | `chi_nhanh`<br>`dich_vu_chi_nhanh`<br>`dich_vu` | Ten_CN, Dia_Chi, Trang_Thai<br>Ma_CN, Ma_DV, Dang_Mo<br>Loai_TC_Tiep_Nhan, Thoi_Luong_Phut | Mảng chi nhánh, dịch vụ cố định | Có nhiều địa điểm mẫu dù DB chỉ một chi nhánh | Lọc chi nhánh hoạt động và dịch vụ đang mở phù hợp thú, có trạng thái trống | Bắt buộc bổ sung | public/index.php, DatLich.js | Có |
| VT01 | Danh mục, chi tiết, giỏ và mua ngay | `phien_ban_sp`<br>`ct_gio_hang`<br>`ton_kho` | Ma_SKU, Gia_Ban<br>Ma_CN, Ma_SKU, So_Luong, Han_Luu<br>SL_Kha_Dung | Sản phẩm và variant mẫu, giỏ lưu cục bộ, mua ngay giới hạn số lượng cố định | Thiếu tồn theo SKU và chi nhánh, hạn giữ dòng giỏ | Chọn biến thể và nơi bán, báo khả dụng, rà lại dòng hết hạn trước đặt | Bắt buộc bổ sung | SanPham.js, Chung.js, DatHang.js | Có |
| VT01 | Địa chỉ và đặt hàng | `dia_chi_kh`<br>`phuong_thuc_giao`<br>`don_hang` | Phuong_Xa, Tinh_Thanh, Mac_Dinh<br>Ten_PTG, Phi_Co_Ban, Don_Gia_Km<br>Ma_Voucher, Phi_Giao | Địa chỉ tự nhập, cộng 30.000, nút gửi báo chưa khả dụng | Thiếu địa chỉ mặc định, phí theo phương thức và ưu đãi thật | Chọn địa chỉ, cách giao, tính lại phí, chỉ chuyển kết quả khi có đơn | Chờ Backend | DatHang.js, CuaHang/DatHang/Forms.php | Có |
| VT01 | Hồ sơ thú | `thu_cung` | Giong, Ngay_Sinh, Gioi_Tinh, Ghi_Chu_Suc_Khoe, Duong_Dan_Anh | Lưu tên, loài, kg và ảnh minh họa theo loài | Không cung cấp đủ dữ liệu cho VT02 và VT03 | Bổ sung thông tin nhận diện và sức khỏe khi thêm, sửa. Hiển thị ảnh nếu có | Bắt buộc bổ sung | TaiKhoan.js petModal | Có |
| VT01 | Đặt lịch và lưu trú | `loai_phong`<br>`ct_dat_phong`<br>`dat_lich` | Gia_Theo_Gio, Gia_Theo_Dem, Tong_Can_Nang_Toi_Da<br>Hinh_Thuc_Luu_Tru<br>Tien_Coc_Yeu_Cau, Han_Thanh_Toan | Tính đêm, cố định nhận 14h trả 12h, lưu lịch cục bộ | Thiếu giá giờ, hạn cọc và lịch trống thật | Hiện lựa chọn được hỗ trợ, kiểm sức chứa, báo giá và hạn cọc từ nguồn thật | Chờ Backend | DatLich.js 68–119 | Có |
| VT01 | Lịch sử đơn, lịch, hóa đơn | `don_hang`<br>`tra_hang`<br>`phu_thu_dat_lich`<br>`hoa_don` | Trang_Thai, Ly_Do_Huy<br>Ly_Do, Minh_Chung<br>Trang_Thai<br>Ma_HD, Trang_Thai | P.history đọc lịch sử tại máy | Thiếu thao tác theo trạng thái, phản hồi phụ thu, tra hóa đơn phát hành và trả hàng theo dòng | Hiện nút hủy, phản hồi hoặc yêu cầu trả khi đủ điều kiện, xem lại kết quả và hóa đơn của mình | Chờ Backend | ThanhToan.js, TaiKhoan/DonHang/ChiTiet.php | Có |
| VT01 | Quyên góp | `chien_dich_qg`<br>`quyen_gop` | Ten_Chien_Dich, Ngay_Ket_Thuc<br>Ma_CD_QG, An_Danh, Trang_Thai, Duong_Dan_Minh_Chung | Có số tiền, ẩn danh và lưu lượt tại máy | Chưa đối chiếu chiến dịch, minh chứng và kết quả thật | Chọn chiến dịch hoạt động, xem tiến độ và trạng thái xác nhận, tôn trọng ẩn danh | Chờ Backend | QuyenGop.js, ThanhToan.js | Có |

## VT05 · Quản lý chi nhánh

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT05 | Tổng quan, lịch và phòng | `dat_lich`<br>`pc_dv`<br>`phong` | Ma_DL, Ma_CN, Trang_Thai<br>Ma_NV_Thuc_Hien, Thoi_Diem_Giao<br>Trang_Thai | Danh sách bookings dùng care, phòng mẫu | Công việc không đại diện toàn bộ lịch. Thiếu phân công theo dòng dịch vụ | Tách lịch và việc, hiển thị tình trạng phòng thực, chốt quyền giao việc sang VT03 | Cần nhóm xác nhận | AdminConsole.js pageMeta, roomBoard | Có |
| VT05 | Nhân viên, tài khoản và khách | `nhan_vien`<br>`tai_khoan`<br>`khach_hang` | Ma_CN, Trang_Thai, Ngay_Vao_Lam<br>Ma_VT, Trang_Thai<br>Ma_KH | Danh sách mẫu, tài khoản nháp, số lượt ghé mẫu | Thiếu trạng thái làm việc riêng với tài khoản và lịch sử theo chi nhánh | Hiện đúng phạm vi, lọc vai trò và trạng thái, liên kết khách với giao dịch được phép | Chờ Backend | AdminConsole.js formFields, pageMeta | Có |
| VT05 | Duyệt phiếu | `phieu_nh`<br>`phieu_kiem_ke`<br>`hao_hut_vat_tu` | Trang_Thai, Ma_NV_Duyet<br>Trang_Thai, Ngay_Chot<br>Trang_Thai, Ly_Do | Một thao tác ghi nhận lựa chọn demo | Thiếu quyết định và chi tiết theo loại phiếu | Xem dòng, mở duyệt hoặc hủy theo quyền, riêng hao hụt có từ chối. Đồng bộ kết quả về VT04 | Bắt buộc bổ sung | AdminConsole.js approvals, decision | Có |
| VT05 | Đơn và báo cáo chi nhánh | `vw_doanh_thu_ban_hang`<br>`don_hang` | Ma_CN, Ngay, Doanh_So<br>Kenh_Ban, Trang_Thai | Số liệu kỳ cố định, bảng đơn mẫu | Thiếu đối chiếu theo thời gian, kênh và phạm vi | Lọc kỳ và kênh, tách doanh số bán hàng khỏi tiền đã thu, không gán số mẫu cho hôm nay | Chờ Backend | AdminConsole.js seed, dashboard | Có |

## VT06 · Tổng quản lý

| Role | Trang giao diện | Bảng Database | Thuộc tính chính xác | Frontend hiện tại | Còn thiếu hoặc lệch | Đề xuất | Mức độ cần thiết | File Frontend liên quan | Cần API thật? |
|---|---|---|---|---|---|---|---|---|---|
| VT06 | Chi nhánh và tài khoản | `chi_nhanh`<br>`nhan_vien`<br>`tai_khoan` | Phuong_Xa, Tinh_Thanh, SDT, Trang_Thai<br>Ma_CN<br>Ma_VT, Trang_Thai | Form tên, địa chỉ, quản lý nhập chữ và tài khoản nháp | Không có cột quản lý trực tiếp ở chi_nhanh | Tách địa chỉ, liên hệ và trạng thái. Chốt cách xác định quản lý từ nhân viên và vai trò | Cần nhóm xác nhận | AdminConsole.js formFields | Có |
| VT06 | Phân quyền và khách | `vai_tro`<br>`khach_hang` | Ma_VT, Ten_VT<br>Ma_KH, Ho_Ten | Ma trận mô tả tĩnh VT02–06, khách mẫu | Tên vai trò có nguồn. Bảng vai trò không định nghĩa từng thao tác | Đọc tên vai trò và hồ sơ theo quyền, giữ ma trận ở chế độ mô tả khi chưa có hợp đồng chỉnh quyền | Nên bổ sung | AdminConsole.js permissions, customers | Có |
| VT06 | Sản phẩm và dịch vụ | `san_pham`<br>`phien_ban_sp`<br>`dich_vu` | Loai_SP, Don_Vi_Tinh<br>Ten_Phan_Loai, Gia_Ban, Trang_Thai<br>Ma_DM_DV, Loai_TC_Tiep_Nhan | Form sản phẩm tên và nhóm, dịch vụ tên, phút, giá | Thiếu SKU, loại bán, đơn vị, nhóm dịch vụ và loài | Bổ sung các trường theo danh mục và trạng thái mở từng chi nhánh | Bắt buộc bổ sung | AdminConsole.js formFields | Có |
| VT06 | Loại phòng | `loai_phong` | Gia_Theo_Gio, Can_Nang_Toi_Da_Kg, Tong_Can_Nang_Toi_Da, Loai_TC_Tiep_Nhan | Form sức chứa và giá đêm, bảng có trạng thái | Thiếu giá giờ và giới hạn cân. loai_phong không có Trang_Thai | Hiện giá và giới hạn theo loài, tách trạng thái của từng phòng | Bắt buộc bổ sung | AdminConsole.js roomTypes | Có |
| VT06 | Chiến dịch | `chien_dich_qg`<br>`vw_tien_do_chien_dich_qg` | Ma_DV_Nhan_QG, Ngay_Bat_Dau, Ngay_Ket_Thuc, So_Tien_Muc_Tieu, Trang_Thai<br>Tien_Do | Form tên, tổ chức, mô tả | Thiếu đơn vị liên kết, kỳ và mục tiêu | Chọn đơn vị, thêm thời hạn, tiến độ và trạng thái hoạt động, tạm dừng, kết thúc | Nên bổ sung | AdminConsole.js donations | Có |
| VT06 | Trả hàng và hoàn tiền | `tra_hang`<br>`thanh_toan` | Ly_Do_Tu_Choi, Tien_Hoan_Hang, Tien_Hoan_Phi_Giao, Tong_Tien_Hoan, Trang_Thai<br>Ma_TH, Trang_Thai | Bảng lý do và số tiền tham khảo | Thiếu kết quả nhận từ VT04, tiền hàng và phí riêng, trạng thái hoàn | Xem chứng cứ và dòng nhận, xác nhận quyền duyệt hoặc từ chối, đối chiếu khoản hoàn thật | Cần nhóm xác nhận | AdminConsole.js returns | Có |
| VT06 | Tổng quan và báo cáo | `vw_doanh_thu_ban_hang`<br>`vw_tong_hop_hoa_don` | Ngay, Ma_CN, Doanh_So<br>Tien_Da_Thu_Rong | Dùng các kỳ mẫu và công suất mẫu | Thiếu tổng hợp theo kỳ và nguồn chỉ tiêu | Lọc kỳ, chi nhánh. Tách doanh số, thực thu và công suất, ghi rõ kỳ trống | Chờ Backend | AdminConsole.js reports, dashboard | Có |

## Phụ lục kiểm tra MySQL

Các giá trị enum dưới đây dùng để đối chiếu nhãn và bộ lọc, không quy định thứ tự chuyển trạng thái. Cột cuối ghi quan hệ theo từng cột khóa ngoại. Không đưa dữ liệu định danh cá nhân, thông tin xác thực, khóa phiên, tài khoản nhận tiền hay khóa chống lặp lên bảng tác nghiệp. Các trường tính sẵn như SL_Kha_Dung, Tong_Tien của đơn và Tong_Tien_Hoan chỉ nên đọc.

| Bảng hoặc view | Dòng | Enum theo cột | Liên kết tới bảng khác |
|---|---:|---|---|
| `bien_dong_tk` | 0 | Loai_Bien_Dong · RECEIPT, ORDER_HOLD, ORDER_RELEASE, ORDER_OUT, POS_OUT, GROOMING_OUT, RETURN_IN, AUDIT, WASTE | Ma_Kho → ton_kho.Ma_Kho<br>Ma_SKU → ton_kho.Ma_SKU<br>Ma_NV_Ghi_Nhan → nhan_vien.Ma_NV |
| `chi_nhanh` | 1 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | — |
| `chien_dich_qg` | 0 | Trang_Thai · Tạm Dừng, Hoạt Động, Kết Thúc | Ma_DV_Nhan_QG → don_vi_nhan_qg.Ma_DV_Nhan_QG<br>Ma_NV_Tao → nhan_vien.Ma_NV |
| `ct_dat_dv` | 0 | Trang_Thai · Chờ Xác Nhận, Đã Giữ Chỗ, Đang Thực Hiện, Hoàn Thành, Đã Hủy | Ma_DL → dat_lich.Ma_DL<br>Ma_DV → dich_vu.Ma_DV<br>Ma_TC → thu_cung.Ma_TC |
| `ct_dat_phong` | 0 | Hinh_Thuc_Luu_Tru · Theo Giờ, Theo Đêm<br>Trang_Thai · Chờ Xác Nhận, Đã Giữ Chỗ, Đang Lưu Trú, Hoàn Thành, Đã Hủy | Ma_DL → dat_lich.Ma_DL<br>Ma_Phong → phong.Ma_Phong |
| `ct_don_hang` | 0 | — | Ma_DH → don_hang.Ma_DH<br>Ma_SKU → phien_ban_sp.Ma_SKU |
| `ct_gio_hang` | 0 | — | Ma_GH → gio_hang.Ma_GH<br>Ma_SKU → phien_ban_sp.Ma_SKU<br>Ma_CN → chi_nhanh.Ma_CN |
| `ct_kiem_ke` | 0 | — | Ma_PKK → phieu_kiem_ke.Ma_PKK<br>Ma_SKU → phien_ban_sp.Ma_SKU |
| `ct_pnh` | 0 | — | Ma_PNH → phieu_nh.Ma_PNH<br>Ma_SKU → phien_ban_sp.Ma_SKU |
| `ct_tc_dat_phong` | 0 | — | Ma_CT_DP → ct_dat_phong.Ma_CT_DP<br>Ma_TC → thu_cung.Ma_TC |
| `ct_tra_hang` | 0 | — | Ma_TH → tra_hang.Ma_TH<br>Ma_DH → tra_hang.Ma_DH<br>Ma_DH → ct_don_hang.Ma_DH<br>Ma_CT_DH → ct_don_hang.Ma_CT_DH |
| `cthd` | 0 | Loai_Khoan_Thu · Sản Phẩm, Grooming, Lưu Trú, Phụ Thu, Phí Giao Hàng | Ma_HD → hoa_don.Ma_HD |
| `danh_muc_dich_vu` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | — |
| `danh_muc_san_pham` | 0 | — | — |
| `dat_lich` | 0 | Trang_Thai · Chờ Duyệt, Đã Xác Nhận, Đang Thực Hiện, Hoàn Thành, Đã Hủy, Từ Chối | Ma_KH → khach_hang.Ma_KH<br>Ma_CN → chi_nhanh.Ma_CN<br>Ma_NV_Duyet → nhan_vien.Ma_NV |
| `dia_chi_kh` | 0 | Loai_Dia_Chi · Nhà Riêng, Văn Phòng | Ma_KH → khach_hang.Ma_KH |
| `dich_vu` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | Ma_DM_DV → danh_muc_dich_vu.Ma_DM_DV |
| `dich_vu_chi_nhanh` | 0 | — | Ma_CN → chi_nhanh.Ma_CN<br>Ma_DV → dich_vu.Ma_DV |
| `dinh_muc_vat_tu_dv` | 0 | — | Ma_DV → dich_vu.Ma_DV<br>Ma_SKU → phien_ban_sp.Ma_SKU |
| `don_hang` | 0 | Kenh_Ban · Trực Tuyến, POS<br>Phuong_Thuc_TT · COD, Trực Tuyến, Tiền Mặt, Chuyển Khoản<br>Trang_Thai · Chờ Thanh Toán, Chờ Xử Lý, Đang Chuẩn Bị, Đang Giao, Hoàn Thành, Đã Hủy | Ma_KH → khach_hang.Ma_KH<br>Ma_CN → chi_nhanh.Ma_CN<br>Ma_NV_Ho_Tro → nhan_vien.Ma_NV<br>Ma_Voucher → voucher.Ma_Voucher<br>Ma_PTG → phuong_thuc_giao.Ma_PTG |
| `don_vi_nhan_qg` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | — |
| `gio_hang` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | Ma_KH → khach_hang.Ma_KH |
| `hao_hut_vat_tu` | 0 | Trang_Thai · Chờ Duyệt, Đã Duyệt, Từ Chối | Ma_Kho → ton_kho.Ma_Kho<br>Ma_SKU → ton_kho.Ma_SKU<br>Ma_NV → nhan_vien.Ma_NV<br>Ma_NV_Duyet → nhan_vien.Ma_NV |
| `hoa_don` | 0 | Trang_Thai · Nháp, Đã Phát Hành | Ma_DL → dat_lich.Ma_DL<br>Ma_DH → don_hang.Ma_DH |
| `khach_hang` | 1 | — | Ma_TK → tai_khoan.Ma_TK |
| `kho` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | Ma_CN → chi_nhanh.Ma_CN |
| `loai_phong` | 0 | — | — |
| `nhan_vien` | 6 | Trang_Thai · Đang Làm Việc, Nghỉ Việc | Ma_TK → tai_khoan.Ma_TK<br>Ma_CN → chi_nhanh.Ma_CN |
| `nhat_ky_luu_tru` | 0 | Loai_Hoat_Dong · Ăn Uống, Vệ Sinh, Vận Động, Nghỉ Ngơi, Sức Khỏe, Khác | Ma_CT_DP → ct_tc_dat_phong.Ma_CT_DP<br>Ma_TC → ct_tc_dat_phong.Ma_TC<br>Ma_NV → nhan_vien.Ma_NV |
| `pc_dv` | 0 | Trang_Thai · Đã Phân Công, Đang Thực Hiện, Hoàn Thành, Đã Hủy | Ma_CT_DV → ct_dat_dv.Ma_CT_DV<br>Ma_NV_Giao → nhan_vien.Ma_NV<br>Ma_NV_Thuc_Hien → nhan_vien.Ma_NV |
| `phien_ban_sp` | 0 | Trang_Thai · Hoạt Động, Ngừng Hoạt Động | Ma_SP → san_pham.Ma_SP |
| `phieu_kiem_ke` | 0 | Trang_Thai · Nháp, Đã Duyệt, Đã Hủy | Ma_Kho → kho.Ma_Kho<br>Ma_NV_Lap → nhan_vien.Ma_NV<br>Ma_NV_Duyet → nhan_vien.Ma_NV |
| `phieu_nh` | 0 | Trang_Thai · Nháp, Đã Duyệt, Đã Hủy | Ma_Kho → kho.Ma_Kho<br>Ma_NV_Lap → nhan_vien.Ma_NV<br>Ma_NV_Duyet → nhan_vien.Ma_NV |
| `phong` | 0 | Trang_Thai · Sẵn Sàng, Đang Vệ Sinh, Bảo Trì, Ngừng Hoạt Động | Ma_CN → chi_nhanh.Ma_CN<br>Ma_Loai_Phong → loai_phong.Ma_Loai_Phong |
| `phu_thu_dat_lich` | 0 | Trang_Thai · Chờ Xác Nhận, Đã Xác Nhận, Từ Chối | Ma_DL → dat_lich.Ma_DL<br>Ma_NV_De_Xuat → nhan_vien.Ma_NV |
| `phuong_thuc_giao` | 0 | — | — |
| `quyen_gop` | 0 | Trang_Thai · Chờ Xác Nhận, Thành Công, Đã Hủy | Ma_CD_QG → chien_dich_qg.Ma_CD_QG<br>Ma_KH → khach_hang.Ma_KH<br>Ma_NV_Xac_Nhan → nhan_vien.Ma_NV |
| `san_pham` | 0 | Loai_SP · Bán Hàng, Vật Tư, Cả Hai<br>Trang_Thai · Hoạt Động, Ngừng Hoạt Động | Ma_DM_SP → danh_muc_san_pham.Ma_DM_SP |
| `tai_khoan` | 7 | Trang_Thai · Hoạt Động, Khóa | Ma_VT → vai_tro.Ma_VT |
| `thanh_toan` | 0 | Loai_GD · Thanh Toán, Đặt Cọc, Hoàn Tiền, Quyên Góp<br>Phuong_Thuc_TT · Trực Tuyến, COD, Tiền Mặt, Chuyển Khoản<br>Trang_Thai · Chờ Xác Nhận, Chưa Rõ, Thất Bại, Hết Hạn, Thành Công, Thanh Toán Muộn, Cần Hoàn Tiền, Đã Hoàn Tiền | Ma_DH → don_hang.Ma_DH<br>Ma_DL → dat_lich.Ma_DL<br>Ma_QG → quyen_gop.Ma_QG<br>Ma_TT_Goc → thanh_toan.Ma_TT<br>Ma_TH → tra_hang.Ma_TH<br>Ma_NV_Duyet → nhan_vien.Ma_NV |
| `thu_cung` | 0 | — | Ma_KH → khach_hang.Ma_KH |
| `ton_kho` | 0 | — | Ma_Kho → kho.Ma_Kho<br>Ma_SKU → phien_ban_sp.Ma_SKU |
| `tra_hang` | 0 | Trang_Thai · Chờ Duyệt, Đã Duyệt, Từ Chối, Đã Nhận Hàng, Hoàn Thành, Đã Hủy | Ma_DH → don_hang.Ma_DH<br>Ma_NV_Duyet → nhan_vien.Ma_NV<br>Ma_NV_Nhan → nhan_vien.Ma_NV |
| `vai_tro` | 6 | — | — |
| `voucher` | 0 | Loai · Cố Định, Phần Trăm, Phí Giao | — |
| `vw_canh_bao_ton_kho` | 0 | — | — |
| `vw_doanh_thu_ban_hang` | 0 | — | — |
| `vw_thu_cung_dang_luu_tru` | 0 | — | — |
| `vw_tien_do_chien_dich_qg` | 0 | — | — |
| `vw_ton_kho_chi_nhanh` | 0 | — | — |
| `vw_tong_hop_hoa_don` | 0 | Trang_Thai · Nháp, Đã Phát Hành | — |

## Phân công tham chiếu và việc tiếp theo

Không có workbook Excel trong bản làm việc. Đối chiếu theo nhóm hàng sheet Kế hoạch do `.agents/skills/pawnest-integration/references/team-ownership.md` tổng hợp. Đây là phân công đề xuất theo hàng 94, không thay đổi phạm vi VT02–04 của người yêu cầu. Các quyết định về hóa đơn, voucher và phạm vi tra cứu vẫn cần đối chiếu `pending-decisions.md`. Không sửa file chung trong đợt này.

| Ưu tiên | Việc theo thứ tự thực hiện | Phối hợp theo hàng kế hoạch | Tiêu chí nghiệm thu đề xuất |
|---|---|---|---|
| 1 · VT02 | Thống nhất trạng thái với kho, ghép thú theo từng dòng, sau đó đối soát cọc, phụ thu, hóa đơn và POS | Định và Minh phụ trách lịch, thu tiền ở 25–28, 32–36, 43–47, 52–55. Mỹ, Lương và Minh phối hợp đơn, POS ở 29–31, 37–42, 48–51 | Lịch nhiều thú hiện đúng từng con. Không cộng phụ thu hai lần. Phiếu đã thu mở lại đúng số dư. Đơn duyệt xuất hiện ở kho |
| 2 · VT03 | Giữ hai mục, bổ sung kg và lọc ngày, xác nhận nguồn phân công, đồng bộ vật tư, ảnh, nhật ký và vệ sinh | Định và Minh theo nhóm lịch trên, Lương cung cấp dữ liệu thú và nhân viên ở 4–12 | Chỉ thao tác việc được giao. Mở đúng nhật ký theo thú và ngày. Không bắt đầu vệ sinh phòng còn thú |
| 3 · VT04 | Nối tồn và sổ biến động, chuẩn hóa dòng nhập, kiểm, hao hụt, sau đó giao và nhận trả | Mỹ, Minh, Lương theo 37–42, 48, 50–51 và nhóm đơn 29–31, 35, 39, 49 | Phiếu nháp không thành biến động thật. Giữ và nhả không làm sai tồn thực. Hàng nhận hỏng không tự nhập lại toàn bộ |
| 4 · VT01 | Hoàn thiện hồ sơ thú, biến thể theo chi nhánh, phí giao, đặt lịch, lịch sử và quyên góp | Mỹ, Định, Lương, Minh theo 4–8, 13–28, 56–61 | Chọn đúng SKU và thú, thấy giá và trạng thái đồng nhất với quầy, không báo thành công khi chưa có kết quả |
| 5 · VT05 | Chốt quyền giao việc, duyệt phiếu theo loại, nối báo cáo chi nhánh | Định và Mỹ phối hợp Lương, Minh theo 9–12, 32–42, 56–61 | Việc và kết quả duyệt về đúng nhân viên, đúng kho, báo cáo chỉ tính chi nhánh đang quản lý |
| 6 · VT06 | Hoàn thiện danh mục, chi nhánh, chiến dịch, kiểm tra hoàn tiền và tổng hợp | Định, Mỹ và hai BE theo 9–20, 50–51, 56–61 | Dữ liệu danh mục dùng được ở màn khách, hoàn tiền khớp dòng hàng nhận, số tổng khớp kỳ và phạm vi |
