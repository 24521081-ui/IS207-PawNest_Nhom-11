# Số liệu thực tế S2

Đọc pn_s2 tối 24/12/2026 (UTC+7) sau hai lần chuẩn bị mỗi chi nhánh, trước giao dịch thử. Lịch sử có 3.704 lịch. Kịch bản thêm 17 lịch mỗi nơi vào CN01 và CN02. Mã chứng từ động của ngày 25/12 chỉ được cấp khi chạy đến mốc. Dữ liệu sau thao tác và event có thể thay đổi.

## Bốn chi nhánh

| Chỉ tiêu | CN01 Thảo Điền | CN02 Phú Nhuận | CN03 Quận 7 | CN04 Bình Thạnh | Tổng |
| --- | --- | --- | --- | --- | --- |
| Nhân viên | 7 | 7 | 7 | 7 | 29 |
| Lễ tân | 1 | 1 | 1 | 1 | 4 |
| Chăm sóc | 4 | 4 | 4 | 4 | 16 |
| Nhân viên kho | 1 | 1 | 1 | 1 | 4 |
| Quản lý CN | 1 | 1 | 1 | 1 | 4 |
| Quản lý tổng | 0 | 0 | 0 | 0 | 1 |
| Ca làm | 553 | 553 | 552 | 552 | 2210 |
| Kho | 1 | 1 | 1 | 1 | 4 |
| Dịch vụ | 6 | 6 | 6 | 6 | 6 |
| SKU dùng chung | 44 | 44 | 44 | 44 | 44 |
| Tồn thực tế | 1005 | 1006 | 800 | 680 | 3491 |
| Giữ chỗ | 5 | 6 | 0 | 0 | 11 |
| Khả dụng | 1000 | 1000 | 800 | 680 | 3480 |
| An toàn | 32 | 32 | 35 | 33 | 132 |
| Sát ngưỡng | 6 | 6 | 5 | 6 | 23 |
| Dưới ngưỡng còn hàng | 4 | 4 | 3 | 4 | 15 |
| Hết | 2 | 2 | 1 | 1 | 6 |
| Phiếu nhập | 30 | 30 | 24 | 24 | 108 |
| Kiểm kê | 13 | 13 | 12 | 12 | 50 |
| Hao hụt | 6 | 6 | 4 | 4 | 20 |
| Biến động | 3270 | 3025 | 2668 | 2352 | 11315 |
| Phòng | 18 | 18 | 18 | 18 | 72 |
| Chỉ Grooming | 808 | 728 | 590 | 520 | 2646 |
| Chỉ lưu trú | 239 | 229 | 215 | 194 | 877 |
| Kết hợp | 65 | 60 | 50 | 40 | 215 |
| Nhiệm Vụ | 2075 | 1970 | 1855 | 1638 | 7538 |
| Phát Sinh | 74 | 70 | 67 | 58 | 269 |
| Đơn Trực Tuyến | 560 | 530 | 460 | 399 | 1949 |
| Đơn POS | 400 | 380 | 340 | 296 | 1416 |
| Phiếu trả | 20 | 20 | 15 | 12 | 67 |
| Hóa đơn | 2051 | 1902 | 1649 | 1445 | 7047 |
| Thanh toán | 3183 | 2941 | 2519 | 2211 | 10896 |

Tổng nhân sự gồm một VT06. Tổng thanh toán gồm 42 giao dịch quyên góp ngoài CN và bốn yêu cầu COD chờ xác nhận. Mỗi kho có 44 SKU, toàn hệ thống dùng chung catalog. Các nhóm tồn mô tả phân bố, sát ngưỡng là trên mức tối thiểu một đơn vị. Tồn cộng theo đơn vị lưu kho.

## Số dòng theo bảng

Cột dự toán dùng bảng S2 ban đầu trong FINAL_DATABASE_AND_SAMPLE_DATA_REVIEW.md, trước khi mục tiêu chứng từ được điều chỉnh.

| Bảng | Dự toán | Thực tế | Chênh lệch | Giải thích |
| --- | --- | --- | --- | --- |
| Vai_Tro | 6 | 6 | 0 | Đúng dự toán |
| Tai_Khoan | 449 | 449 | 0 | Đúng dự toán |
| Chi_Nhanh | 4 | 4 | 0 | Đúng dự toán |
| Kho | 4 | 4 | 0 | Đúng dự toán |
| Khach_Hang | 420 | 420 | 0 | Đúng dự toán |
| Nhan_Vien | 29 | 29 | 0 | Đúng dự toán |
| Ca_Lam | 2209 | 2210 | 1 | Hai ca tăng cường |
| Dia_Chi_KH | 525 | 420 | -105 | Mỗi khách một địa chỉ |
| Thu_Cung | 567 | 567 | 0 | Đúng dự toán |
| Danh_Muc_Dich_Vu | 3 | 3 | 0 | Đúng dự toán |
| Dich_Vu | 6 | 6 | 0 | Đúng dự toán |
| Dich_Vu_Chi_Nhanh | 24 | 24 | 0 | Đúng dự toán |
| Loai_Phong | 3 | 3 | 0 | Đúng dự toán |
| Bang_Gia_Luu_Tru | 12 | 12 | 0 | Đúng dự toán |
| Phong | 72 | 72 | 0 | Đúng dự toán |
| Voucher | 12 | 12 | 0 | Đúng dự toán |
| Dat_Lich | 3704 | 3738 | 34 | Thêm 34 lịch cho hai kịch bản |
| CT_Dat_Phong | 1177 | 1092 | -85 | Mỗi lượt một phòng và một thú |
| CT_Goi_Gia_Dat_Phong | 812 | 0 | -812 | Gói đơn lưu Ma_BG và giá trên lượt phòng |
| CT_TC_Dat_Phong | 1412 | 1092 | -320 | Mỗi lượt một phòng và một thú |
| CT_Dat_DV | 4127 | 3092 | -1035 | Theo số dịch vụ thực đặt và dòng còn hiệu lực |
| Phu_Thu_Dat_Lich | 110 | 101 | -9 | Theo lịch có phụ thu |
| PC_DV | 4124 | 3074 | -1050 | Theo số dịch vụ thực đặt và dòng còn hiệu lực |
| PC_Luu_Tru | 1175 | 1088 | -87 | Theo lượt đã tiếp nhận hoặc đã trả |
| Cong_Viec_Ve_Sinh | 1169 | 1076 | -93 | Theo lượt đã tiếp nhận hoặc đã trả |
| Nhat_Ky_Luu_Tru | 10118 | 7807 | -2311 | Nhiệm vụ giữ một dòng khi hoàn thành, cộng nhật ký độc lập |
| Nha_Cung_Cap | 4 | 8 | 4 | Ba nhãn nguồn và năm nhãn demo |
| Danh_Muc_San_Pham | 6 | 6 | 0 | Đúng dự toán |
| San_Pham | 24 | 24 | 0 | Đúng dự toán |
| Phien_Ban_SP | 44 | 44 | 0 | Đúng dự toán |
| Ton_Kho | 176 | 176 | 0 | Đúng dự toán |
| Bien_Dong_TK | 9579 | 11315 | 1736 | Theo phát sinh từng SKU |
| Phieu_NH | 41 | 108 | 67 | Tách nhãn và kho theo mục tiêu 108 phiếu |
| CT_PNH | 372 | 584 | 212 | Tách nhãn và kho theo mục tiêu 108 phiếu |
| Phieu_Kiem_Ke | 10 | 50 | 40 | 50 phiếu, mỗi phiếu sáu dòng |
| CT_Kiem_Ke | 60 | 300 | 240 | 50 phiếu, mỗi phiếu sáu dòng |
| Hao_Hut_Vat_Tu | 0 | 20 | 20 | Theo mục tiêu 20 phiếu |
| Dinh_Muc_Vat_Tu_DV | 0 | 0 | 0 | Đúng dự toán |
| Gio_Hang | 42 | 42 | 0 | Đúng dự toán |
| CT_Gio_Hang | 84 | 84 | 0 | Đúng dự toán |
| Phuong_Thuc_Giao | 3 | 3 | 0 | Đúng dự toán |
| Don_Hang | 3365 | 3365 | 0 | Đúng dự toán |
| CT_Don_Hang | 5632 | 6754 | 1122 | Số SKU khác nhau theo đơn |
| Tra_Hang | 67 | 67 | 0 | Đúng dự toán |
| CT_Tra_Hang | 67 | 67 | 0 | Đúng dự toán |
| Don_Vi_Nhan_QG | 2 | 2 | 0 | Đúng dự toán |
| Chien_Dich_QG | 3 | 3 | 0 | Đúng dự toán |
| Quyen_Gop | 43 | 42 | -1 | 14 lượt mỗi chiến dịch |
| Hoa_Don | 7047 | 7047 | 0 | Đúng dự toán |
| CTHD | 12299 | 12263 | -36 | Theo dòng dịch vụ, hàng hóa, phí và lịch đủ điều kiện |
| Thanh_Toan | 10852 | 10896 | 44 | Cọc, thu, hoàn, COD chờ xác nhận và quyên góp |
| Bo_Dem_Dinh_Danh | 18 | 18 | 0 | Đúng dự toán |
| Tổng | 82113 | 79689 | -2424 | 52 bảng |

## Tồn theo kho và SKU

| Kho | SKU | Sản phẩm | Nhãn | Nhập mặc định | Thực tế | Giữ | Khả dụng | Ngưỡng | Phân bố | Vốn bình quân |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| K01 | SKU011 | Royal Canin Mini Adult | Royal Canin | 79000.00 | 45.000 | 0.000 | 45.000 | 8.000 | An toàn | 79000.00 |
| K01 | SKU012 | Royal Canin Mini Adult | Royal Canin | 116000.00 | 46.000 | 1.000 | 45.000 | 8.000 | An toàn | 116000.00 |
| K01 | SKU021 | Royal Canin Indoor | Royal Canin | 82000.00 | 45.000 | 0.000 | 45.000 | 8.000 | An toàn | 82000.00 |
| K01 | SKU022 | Royal Canin Indoor | Royal Canin | 120000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 120000.00 |
| K01 | SKU031 | Hạt chó SmartHeart | SmartHeart | 86000.00 | 46.000 | 0.000 | 46.000 | 8.000 | An toàn | 86000.00 |
| K01 | SKU032 | Hạt chó SmartHeart | SmartHeart | 124000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 124000.00 |
| K01 | SKU041 | Hạt mèo Me-O | Me-O | 90000.00 | 46.000 | 0.000 | 46.000 | 8.000 | An toàn | 90000.00 |
| K01 | SKU042 | Hạt mèo Me-O | Me-O | 128000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 128000.00 |
| K01 | SKU051 | Snack gà | Bếp Nhỏ | 81000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 81000.00 |
| K01 | SKU052 | Snack gà | Bếp Nhỏ | 114000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 114000.00 |
| K01 | SKU061 | Snack cá hồi | Bếp Nhỏ | 84000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 84000.00 |
| K01 | SKU062 | Snack cá hồi | Bếp Nhỏ | 117000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 117000.00 |
| K01 | SKU071 | Pate mèo | Bếp Nhỏ | 88000.00 | 38.000 | 0.000 | 38.000 | 8.000 | An toàn | 88000.00 |
| K01 | SKU072 | Pate mèo | Bếp Nhỏ | 120000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 120000.00 |
| K01 | SKU081 | Bánh thưởng chó | Bếp Nhỏ | 91000.00 | 38.000 | 0.000 | 38.000 | 8.000 | An toàn | 91000.00 |
| K01 | SKU082 | Bánh thưởng chó | Bếp Nhỏ | 124000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 124000.00 |
| K01 | SKU091 | Cát đậu nành | Mây Sạch | 102000.00 | 25.000 | 1.000 | 24.000 | 8.000 | An toàn | 102000.00 |
| K01 | SKU092 | Cát đậu nành | Mây Sạch | 136000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 136000.00 |
| K01 | SKU101 | Cát bentonite | Mây Sạch | 105000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 105000.00 |
| K01 | SKU102 | Cát bentonite | Mây Sạch | 140000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 140000.00 |
| K01 | SKU111 | Sữa tắm dịu nhẹ | Mây Sạch | 108000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 108000.00 |
| K01 | SKU112 | Sữa tắm dịu nhẹ | Mây Sạch | 144000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 144000.00 |
| K01 | SKU121 | Khăn lau thú cưng | Mây Sạch | 112000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 112000.00 |
| K01 | SKU122 | Khăn lau thú cưng | Mây Sạch | 147000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 147000.00 |
| K01 | SKU131 | Dây dắt | An Nhiên | 99000.00 | 17.000 | 0.000 | 17.000 | 8.000 | An toàn | 99000.00 |
| K01 | SKU132 | Dây dắt | An Nhiên | 129000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 129000.00 |
| K01 | SKU141 | Vòng cổ | An Nhiên | 102000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 102000.00 |
| K01 | SKU142 | Vòng cổ | An Nhiên | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K01 | SKU151 | Bát ăn | An Nhiên | 105000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 105000.00 |
| K01 | SKU152 | Bát ăn | An Nhiên | 135000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 135000.00 |
| K01 | SKU161 | Đệm ngủ | An Nhiên | 108000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 108000.00 |
| K01 | SKU162 | Đệm ngủ | An Nhiên | 138000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 138000.00 |
| K01 | SKU171 | Bóng cao su | Đuôi Vui | 102000.00 | 15.000 | 0.000 | 15.000 | 8.000 | An toàn | 102000.00 |
| K01 | SKU172 | Bóng cao su | Đuôi Vui | 129000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 129000.00 |
| K01 | SKU181 | Cần câu mèo | Đuôi Vui | 105000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 105000.00 |
| K01 | SKU182 | Cần câu mèo | Đuôi Vui | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K01 | SKU191 | Đồ chơi dây thừng | Đuôi Vui | 107000.00 | 18.000 | 2.000 | 16.000 | 8.000 | An toàn | 107000.00 |
| K01 | SKU192 | Đồ chơi dây thừng | Đuôi Vui | 135000.00 | 17.000 | 1.000 | 16.000 | 8.000 | An toàn | 135000.00 |
| K01 | SKU201 | Gấu bông | Đuôi Vui | 110000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 110000.00 |
| K01 | SKU202 | Gấu bông | Đuôi Vui | 138000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 138000.00 |
| K01 | SKU211 | Dung dịch vệ sinh tai | PawNest Care | 144000.00 | 50.000 | 0.000 | 50.000 | 8.000 | An toàn | 144000.00 |
| K01 | SKU221 | Dầu gội grooming | PawNest Care | 147000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 147000.00 |
| K01 | SKU231 | Khăn dùng một lần | PawNest Care | 150000.00 | 50.000 | 0.000 | 50.000 | 8.000 | An toàn | 150000.00 |
| K01 | SKU241 | Găng tay chăm sóc | PawNest Care | 154000.00 | 51.000 | 0.000 | 51.000 | 8.000 | An toàn | 154000.00 |
| K02 | SKU011 | Royal Canin Mini Adult | Royal Canin | 79000.00 | 45.000 | 0.000 | 45.000 | 8.000 | An toàn | 79000.00 |
| K02 | SKU012 | Royal Canin Mini Adult | Royal Canin | 116000.00 | 45.000 | 0.000 | 45.000 | 8.000 | An toàn | 116000.00 |
| K02 | SKU021 | Royal Canin Indoor | Royal Canin | 82000.00 | 45.000 | 0.000 | 45.000 | 8.000 | An toàn | 82000.00 |
| K02 | SKU022 | Royal Canin Indoor | Royal Canin | 120000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 120000.00 |
| K02 | SKU031 | Hạt chó SmartHeart | SmartHeart | 86000.00 | 46.000 | 0.000 | 46.000 | 8.000 | An toàn | 86000.00 |
| K02 | SKU032 | Hạt chó SmartHeart | SmartHeart | 124000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 124000.00 |
| K02 | SKU041 | Hạt mèo Me-O | Me-O | 90000.00 | 46.000 | 0.000 | 46.000 | 8.000 | An toàn | 90000.00 |
| K02 | SKU042 | Hạt mèo Me-O | Me-O | 128000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 128000.00 |
| K02 | SKU051 | Snack gà | Bếp Nhỏ | 81000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 81000.00 |
| K02 | SKU052 | Snack gà | Bếp Nhỏ | 114000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 114000.00 |
| K02 | SKU061 | Snack cá hồi | Bếp Nhỏ | 84000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 84000.00 |
| K02 | SKU062 | Snack cá hồi | Bếp Nhỏ | 117000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 117000.00 |
| K02 | SKU071 | Pate mèo | Bếp Nhỏ | 88000.00 | 40.000 | 2.000 | 38.000 | 8.000 | An toàn | 88000.00 |
| K02 | SKU072 | Pate mèo | Bếp Nhỏ | 120000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 120000.00 |
| K02 | SKU081 | Bánh thưởng chó | Bếp Nhỏ | 91000.00 | 38.000 | 0.000 | 38.000 | 8.000 | An toàn | 91000.00 |
| K02 | SKU082 | Bánh thưởng chó | Bếp Nhỏ | 124000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 124000.00 |
| K02 | SKU091 | Cát đậu nành | Mây Sạch | 102000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 102000.00 |
| K02 | SKU092 | Cát đậu nành | Mây Sạch | 136000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 136000.00 |
| K02 | SKU101 | Cát bentonite | Mây Sạch | 105000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 105000.00 |
| K02 | SKU102 | Cát bentonite | Mây Sạch | 140000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 140000.00 |
| K02 | SKU111 | Sữa tắm dịu nhẹ | Mây Sạch | 108000.00 | 27.000 | 2.000 | 25.000 | 8.000 | An toàn | 108000.00 |
| K02 | SKU112 | Sữa tắm dịu nhẹ | Mây Sạch | 144000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 144000.00 |
| K02 | SKU121 | Khăn lau thú cưng | Mây Sạch | 112000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 112000.00 |
| K02 | SKU122 | Khăn lau thú cưng | Mây Sạch | 147000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 147000.00 |
| K02 | SKU131 | Dây dắt | An Nhiên | 99000.00 | 17.000 | 0.000 | 17.000 | 8.000 | An toàn | 99000.00 |
| K02 | SKU132 | Dây dắt | An Nhiên | 129000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 129000.00 |
| K02 | SKU141 | Vòng cổ | An Nhiên | 102000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 102000.00 |
| K02 | SKU142 | Vòng cổ | An Nhiên | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K02 | SKU151 | Bát ăn | An Nhiên | 105000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 105000.00 |
| K02 | SKU152 | Bát ăn | An Nhiên | 135000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 135000.00 |
| K02 | SKU161 | Đệm ngủ | An Nhiên | 108000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 108000.00 |
| K02 | SKU162 | Đệm ngủ | An Nhiên | 138000.00 | 19.000 | 1.000 | 18.000 | 8.000 | An toàn | 138000.00 |
| K02 | SKU171 | Bóng cao su | Đuôi Vui | 102000.00 | 15.000 | 0.000 | 15.000 | 8.000 | An toàn | 102000.00 |
| K02 | SKU172 | Bóng cao su | Đuôi Vui | 129000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 129000.00 |
| K02 | SKU181 | Cần câu mèo | Đuôi Vui | 105000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 105000.00 |
| K02 | SKU182 | Cần câu mèo | Đuôi Vui | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K02 | SKU191 | Đồ chơi dây thừng | Đuôi Vui | 107000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 107000.00 |
| K02 | SKU192 | Đồ chơi dây thừng | Đuôi Vui | 135000.00 | 17.000 | 1.000 | 16.000 | 8.000 | An toàn | 135000.00 |
| K02 | SKU201 | Gấu bông | Đuôi Vui | 110000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 110000.00 |
| K02 | SKU202 | Gấu bông | Đuôi Vui | 138000.00 | 16.000 | 0.000 | 16.000 | 8.000 | An toàn | 138000.00 |
| K02 | SKU211 | Dung dịch vệ sinh tai | PawNest Care | 144000.00 | 50.000 | 0.000 | 50.000 | 8.000 | An toàn | 144000.00 |
| K02 | SKU221 | Dầu gội grooming | PawNest Care | 147000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 147000.00 |
| K02 | SKU231 | Khăn dùng một lần | PawNest Care | 150000.00 | 50.000 | 0.000 | 50.000 | 8.000 | An toàn | 150000.00 |
| K02 | SKU241 | Găng tay chăm sóc | PawNest Care | 154000.00 | 51.000 | 0.000 | 51.000 | 8.000 | An toàn | 154000.00 |
| K03 | SKU011 | Royal Canin Mini Adult | Royal Canin | 79000.00 | 33.000 | 0.000 | 33.000 | 8.000 | An toàn | 79000.00 |
| K03 | SKU012 | Royal Canin Mini Adult | Royal Canin | 116000.00 | 33.000 | 0.000 | 33.000 | 8.000 | An toàn | 116000.00 |
| K03 | SKU021 | Royal Canin Indoor | Royal Canin | 82000.00 | 33.000 | 0.000 | 33.000 | 8.000 | An toàn | 82000.00 |
| K03 | SKU022 | Royal Canin Indoor | Royal Canin | 120000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 120000.00 |
| K03 | SKU031 | Hạt chó SmartHeart | SmartHeart | 86000.00 | 34.000 | 0.000 | 34.000 | 8.000 | An toàn | 86000.00 |
| K03 | SKU032 | Hạt chó SmartHeart | SmartHeart | 124000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 124000.00 |
| K03 | SKU041 | Hạt mèo Me-O | Me-O | 90000.00 | 34.000 | 0.000 | 34.000 | 8.000 | An toàn | 90000.00 |
| K03 | SKU042 | Hạt mèo Me-O | Me-O | 128000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 128000.00 |
| K03 | SKU051 | Snack gà | Bếp Nhỏ | 81000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 81000.00 |
| K03 | SKU052 | Snack gà | Bếp Nhỏ | 114000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 114000.00 |
| K03 | SKU061 | Snack cá hồi | Bếp Nhỏ | 84000.00 | 24.000 | 0.000 | 24.000 | 8.000 | An toàn | 84000.00 |
| K03 | SKU062 | Snack cá hồi | Bếp Nhỏ | 117000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 117000.00 |
| K03 | SKU071 | Pate mèo | Bếp Nhỏ | 88000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 88000.00 |
| K03 | SKU072 | Pate mèo | Bếp Nhỏ | 120000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 120000.00 |
| K03 | SKU081 | Bánh thưởng chó | Bếp Nhỏ | 91000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 91000.00 |
| K03 | SKU082 | Bánh thưởng chó | Bếp Nhỏ | 124000.00 | 25.000 | 0.000 | 25.000 | 8.000 | An toàn | 124000.00 |
| K03 | SKU091 | Cát đậu nành | Mây Sạch | 102000.00 | 17.000 | 0.000 | 17.000 | 8.000 | An toàn | 102000.00 |
| K03 | SKU092 | Cát đậu nành | Mây Sạch | 136000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 136000.00 |
| K03 | SKU101 | Cát bentonite | Mây Sạch | 105000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 105000.00 |
| K03 | SKU102 | Cát bentonite | Mây Sạch | 140000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 140000.00 |
| K03 | SKU111 | Sữa tắm dịu nhẹ | Mây Sạch | 108000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 108000.00 |
| K03 | SKU112 | Sữa tắm dịu nhẹ | Mây Sạch | 144000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 144000.00 |
| K03 | SKU121 | Khăn lau thú cưng | Mây Sạch | 112000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 112000.00 |
| K03 | SKU122 | Khăn lau thú cưng | Mây Sạch | 147000.00 | 18.000 | 0.000 | 18.000 | 8.000 | An toàn | 147000.00 |
| K03 | SKU131 | Dây dắt | An Nhiên | 99000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 99000.00 |
| K03 | SKU132 | Dây dắt | An Nhiên | 129000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 129000.00 |
| K03 | SKU141 | Vòng cổ | An Nhiên | 102000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 102000.00 |
| K03 | SKU142 | Vòng cổ | An Nhiên | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K03 | SKU151 | Bát ăn | An Nhiên | 105000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 105000.00 |
| K03 | SKU152 | Bát ăn | An Nhiên | 135000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 135000.00 |
| K03 | SKU161 | Đệm ngủ | An Nhiên | 108000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 108000.00 |
| K03 | SKU162 | Đệm ngủ | An Nhiên | 138000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 138000.00 |
| K03 | SKU171 | Bóng cao su | Đuôi Vui | 102000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 102000.00 |
| K03 | SKU172 | Bóng cao su | Đuôi Vui | 129000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 129000.00 |
| K03 | SKU181 | Cần câu mèo | Đuôi Vui | 105000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 105000.00 |
| K03 | SKU182 | Cần câu mèo | Đuôi Vui | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K03 | SKU191 | Đồ chơi dây thừng | Đuôi Vui | 107000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 107000.00 |
| K03 | SKU192 | Đồ chơi dây thừng | Đuôi Vui | 135000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 135000.00 |
| K03 | SKU201 | Gấu bông | Đuôi Vui | 110000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 110000.00 |
| K03 | SKU202 | Gấu bông | Đuôi Vui | 138000.00 | 13.000 | 0.000 | 13.000 | 8.000 | An toàn | 138000.00 |
| K03 | SKU211 | Dung dịch vệ sinh tai | PawNest Care | 144000.00 | 35.000 | 0.000 | 35.000 | 8.000 | An toàn | 144000.00 |
| K03 | SKU221 | Dầu gội grooming | PawNest Care | 147000.00 | 35.000 | 0.000 | 35.000 | 8.000 | An toàn | 147000.00 |
| K03 | SKU231 | Khăn dùng một lần | PawNest Care | 150000.00 | 35.000 | 0.000 | 35.000 | 8.000 | An toàn | 150000.00 |
| K03 | SKU241 | Găng tay chăm sóc | PawNest Care | 154000.00 | 35.000 | 0.000 | 35.000 | 8.000 | An toàn | 154000.00 |
| K04 | SKU011 | Royal Canin Mini Adult | Royal Canin | 79000.00 | 29.000 | 0.000 | 29.000 | 8.000 | An toàn | 79000.00 |
| K04 | SKU012 | Royal Canin Mini Adult | Royal Canin | 116000.00 | 29.000 | 0.000 | 29.000 | 8.000 | An toàn | 116000.00 |
| K04 | SKU021 | Royal Canin Indoor | Royal Canin | 82000.00 | 29.000 | 0.000 | 29.000 | 8.000 | An toàn | 82000.00 |
| K04 | SKU022 | Royal Canin Indoor | Royal Canin | 120000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 120000.00 |
| K04 | SKU031 | Hạt chó SmartHeart | SmartHeart | 86000.00 | 30.000 | 0.000 | 30.000 | 8.000 | An toàn | 86000.00 |
| K04 | SKU032 | Hạt chó SmartHeart | SmartHeart | 124000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 124000.00 |
| K04 | SKU041 | Hạt mèo Me-O | Me-O | 90000.00 | 30.000 | 0.000 | 30.000 | 8.000 | An toàn | 90000.00 |
| K04 | SKU042 | Hạt mèo Me-O | Me-O | 128000.00 | 0.000 | 0.000 | 0.000 | 8.000 | Hết | 128000.00 |
| K04 | SKU051 | Snack gà | Bếp Nhỏ | 81000.00 | 21.000 | 0.000 | 21.000 | 8.000 | An toàn | 81000.00 |
| K04 | SKU052 | Snack gà | Bếp Nhỏ | 114000.00 | 21.000 | 0.000 | 21.000 | 8.000 | An toàn | 114000.00 |
| K04 | SKU061 | Snack cá hồi | Bếp Nhỏ | 84000.00 | 21.000 | 0.000 | 21.000 | 8.000 | An toàn | 84000.00 |
| K04 | SKU062 | Snack cá hồi | Bếp Nhỏ | 117000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 117000.00 |
| K04 | SKU071 | Pate mèo | Bếp Nhỏ | 88000.00 | 21.000 | 0.000 | 21.000 | 8.000 | An toàn | 88000.00 |
| K04 | SKU072 | Pate mèo | Bếp Nhỏ | 120000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 120000.00 |
| K04 | SKU081 | Bánh thưởng chó | Bếp Nhỏ | 91000.00 | 21.000 | 0.000 | 21.000 | 8.000 | An toàn | 91000.00 |
| K04 | SKU082 | Bánh thưởng chó | Bếp Nhỏ | 124000.00 | 22.000 | 0.000 | 22.000 | 8.000 | An toàn | 124000.00 |
| K04 | SKU091 | Cát đậu nành | Mây Sạch | 102000.00 | 14.000 | 0.000 | 14.000 | 8.000 | An toàn | 102000.00 |
| K04 | SKU092 | Cát đậu nành | Mây Sạch | 136000.00 | 14.000 | 0.000 | 14.000 | 8.000 | An toàn | 136000.00 |
| K04 | SKU101 | Cát bentonite | Mây Sạch | 105000.00 | 14.000 | 0.000 | 14.000 | 8.000 | An toàn | 105000.00 |
| K04 | SKU102 | Cát bentonite | Mây Sạch | 140000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 140000.00 |
| K04 | SKU111 | Sữa tắm dịu nhẹ | Mây Sạch | 108000.00 | 15.000 | 0.000 | 15.000 | 8.000 | An toàn | 108000.00 |
| K04 | SKU112 | Sữa tắm dịu nhẹ | Mây Sạch | 144000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 144000.00 |
| K04 | SKU121 | Khăn lau thú cưng | Mây Sạch | 112000.00 | 15.000 | 0.000 | 15.000 | 8.000 | An toàn | 112000.00 |
| K04 | SKU122 | Khăn lau thú cưng | Mây Sạch | 147000.00 | 15.000 | 0.000 | 15.000 | 8.000 | An toàn | 147000.00 |
| K04 | SKU131 | Dây dắt | An Nhiên | 99000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 99000.00 |
| K04 | SKU132 | Dây dắt | An Nhiên | 129000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 129000.00 |
| K04 | SKU141 | Vòng cổ | An Nhiên | 102000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 102000.00 |
| K04 | SKU142 | Vòng cổ | An Nhiên | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K04 | SKU151 | Bát ăn | An Nhiên | 105000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 105000.00 |
| K04 | SKU152 | Bát ăn | An Nhiên | 135000.00 | 4.000 | 0.000 | 4.000 | 8.000 | Dưới | 135000.00 |
| K04 | SKU161 | Đệm ngủ | An Nhiên | 108000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 108000.00 |
| K04 | SKU162 | Đệm ngủ | An Nhiên | 138000.00 | 12.000 | 0.000 | 12.000 | 8.000 | An toàn | 138000.00 |
| K04 | SKU171 | Bóng cao su | Đuôi Vui | 102000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 102000.00 |
| K04 | SKU172 | Bóng cao su | Đuôi Vui | 129000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 129000.00 |
| K04 | SKU181 | Cần câu mèo | Đuôi Vui | 105000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 105000.00 |
| K04 | SKU182 | Cần câu mèo | Đuôi Vui | 132000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 132000.00 |
| K04 | SKU191 | Đồ chơi dây thừng | Đuôi Vui | 107000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 107000.00 |
| K04 | SKU192 | Đồ chơi dây thừng | Đuôi Vui | 135000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 135000.00 |
| K04 | SKU201 | Gấu bông | Đuôi Vui | 110000.00 | 10.000 | 0.000 | 10.000 | 8.000 | An toàn | 110000.00 |
| K04 | SKU202 | Gấu bông | Đuôi Vui | 138000.00 | 11.000 | 0.000 | 11.000 | 8.000 | An toàn | 138000.00 |
| K04 | SKU211 | Dung dịch vệ sinh tai | PawNest Care | 144000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 144000.00 |
| K04 | SKU221 | Dầu gội grooming | PawNest Care | 147000.00 | 9.000 | 0.000 | 9.000 | 8.000 | Sát | 147000.00 |
| K04 | SKU231 | Khăn dùng một lần | PawNest Care | 150000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 150000.00 |
| K04 | SKU241 | Găng tay chăm sóc | PawNest Care | 154000.00 | 37.000 | 0.000 | 37.000 | 8.000 | An toàn | 154000.00 |

## Chứng từ theo tháng

Tháng tính theo ngày tạo. Giá trị theo VND, gồm cả nháp và yêu cầu chờ thu trong nhóm tương ứng. Hao hụt tính theo số lượng. Dòng kiểm kê không định giá. Các cột thuộc nhiều loại chứng từ của cùng giao dịch, không cộng thành doanh thu.

| CN | Tháng | Chứng từ | Trạng thái | Số phiếu | Giá trị hoặc SL |
| --- | --- | --- | --- | --- | --- |
| Chung | 2026-07 | Quyên Góp | Thành Công | 10 | 470000.00000 |
| Chung | 2026-08 | Quyên Góp | Thành Công | 5 | 190000.00000 |
| Chung | 2026-09 | Quyên Góp | Thành Công | 10 | 610000.00000 |
| Chung | 2026-10 | Quyên Góp | Thành Công | 4 | 220000.00000 |
| Chung | 2026-11 | Quyên Góp | Thành Công | 10 | 780000.00000 |
| Chung | 2026-12 | Quyên Góp | Thành Công | 3 | 120000.00000 |
| CN01 | 2026-07 | Đặt Cọc | Thành Công | 190 | 30915000.00000 |
| CN01 | 2026-07 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN01 | 2026-07 | Hóa đơn | Đã Phát Hành | 361 | 139395000.00000 |
| CN01 | 2026-07 | Hoàn Tiền | Đã Hoàn Tiền | 5 | 750000.00000 |
| CN01 | 2026-07 | Kiểm kê | Đã Duyệt | 2 | — |
| CN01 | 2026-07 | Nhập | Đã Duyệt | 24 | 383778000.00000 |
| CN01 | 2026-07 | POS | Hoàn Thành | 82 | 36945000.00000 |
| CN01 | 2026-07 | Thanh Toán | Thành Công | 361 | 110097500.00000 |
| CN01 | 2026-07 | Trả hàng | Hoàn Thành | 5 | 750000.00000 |
| CN01 | 2026-07 | Trực Tuyến | Hoàn Thành | 99 | 43735000.00000 |
| CN01 | 2026-08 | Đặt Cọc | Thành Công | 194 | 30817500.00000 |
| CN01 | 2026-08 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN01 | 2026-08 | Hóa đơn | Đã Phát Hành | 365 | 137169000.00000 |
| CN01 | 2026-08 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 565000.00000 |
| CN01 | 2026-08 | Kiểm kê | Đã Duyệt | 2 | — |
| CN01 | 2026-08 | Nhập | Đã Duyệt | 5 | 2638000.00000 |
| CN01 | 2026-08 | POS | Hoàn Thành | 79 | 34370000.00000 |
| CN01 | 2026-08 | Thanh Toán | Thành Công | 365 | 106916500.00000 |
| CN01 | 2026-08 | Trả hàng | Hoàn Thành | 3 | 565000.00000 |
| CN01 | 2026-08 | Trực Tuyến | Hoàn Thành | 92 | 42194000.00000 |
| CN01 | 2026-09 | Đặt Cọc | Thành Công | 194 | 32727500.00000 |
| CN01 | 2026-09 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN01 | 2026-09 | Hóa đơn | Đã Phát Hành | 352 | 142465000.00000 |
| CN01 | 2026-09 | Hoàn Tiền | Đã Hoàn Tiền | 4 | 710000.00000 |
| CN01 | 2026-09 | Kiểm kê | Đã Duyệt | 2 | — |
| CN01 | 2026-09 | POS | Hoàn Thành | 55 | 26480000.00000 |
| CN01 | 2026-09 | Thanh Toán | Thành Công | 352 | 110310000.00000 |
| CN01 | 2026-09 | Trả hàng | Hoàn Thành | 4 | 710000.00000 |
| CN01 | 2026-09 | Trực Tuyến | Hoàn Thành | 106 | 51575000.00000 |
| CN01 | 2026-10 | Đặt Cọc | Thành Công | 185 | 33007500.00000 |
| CN01 | 2026-10 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN01 | 2026-10 | Hóa đơn | Đã Phát Hành | 369 | 153900000.00000 |
| CN01 | 2026-10 | Hoàn Tiền | Đã Hoàn Tiền | 4 | 555000.00000 |
| CN01 | 2026-10 | Kiểm kê | Đã Duyệt | 3 | — |
| CN01 | 2026-10 | POS | Hoàn Thành | 78 | 37805000.00000 |
| CN01 | 2026-10 | Thanh Toán | Thành Công | 369 | 120222500.00000 |
| CN01 | 2026-10 | Trả hàng | Hoàn Thành | 4 | 555000.00000 |
| CN01 | 2026-10 | Trực Tuyến | Hoàn Thành | 105 | 48620000.00000 |
| CN01 | 2026-11 | Đặt Cọc | Thành Công | 184 | 30675000.00000 |
| CN01 | 2026-11 | Hao hụt (SL) | Đã Duyệt | 2 | 2.00000 |
| CN01 | 2026-11 | Hóa đơn | Đã Phát Hành | 334 | 127059000.00000 |
| CN01 | 2026-11 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 610000.00000 |
| CN01 | 2026-11 | Kiểm kê | Đã Duyệt | 2 | — |
| CN01 | 2026-11 | POS | Hoàn Thành | 63 | 26480000.00000 |
| CN01 | 2026-11 | Thanh Toán | Thành Công | 334 | 97734000.00000 |
| CN01 | 2026-11 | Trả hàng | Hoàn Thành | 3 | 610000.00000 |
| CN01 | 2026-11 | Trực Tuyến | Đã Hủy | 1 | 604000.00000 |
| CN01 | 2026-11 | Trực Tuyến | Hoàn Thành | 91 | 41769000.00000 |
| CN01 | 2026-12 | Đặt Cọc | Thành Công | 165 | 26320000.00000 |
| CN01 | 2026-12 | Hóa đơn | Đã Phát Hành | 270 | 98461000.00000 |
| CN01 | 2026-12 | Hoàn Tiền | Đã Hoàn Tiền | 1 | 230000.00000 |
| CN01 | 2026-12 | Kiểm kê | Nháp | 2 | — |
| CN01 | 2026-12 | Nhập | Nháp | 1 | 3970000.00000 |
| CN01 | 2026-12 | POS | Hoàn Thành | 43 | 16980000.00000 |
| CN01 | 2026-12 | Thanh Toán | Chờ Xác Nhận | 2 | 954000.00000 |
| CN01 | 2026-12 | Thanh Toán | Thành Công | 268 | 72111000.00000 |
| CN01 | 2026-12 | Trả hàng | Hoàn Thành | 1 | 230000.00000 |
| CN01 | 2026-12 | Trực Tuyến | Chờ Xử Lý | 1 | 799000.00000 |
| CN01 | 2026-12 | Trực Tuyến | Đang Chuẩn Bị | 1 | 155000.00000 |
| CN01 | 2026-12 | Trực Tuyến | Hoàn Thành | 64 | 29171000.00000 |
| CN02 | 2026-07 | Đặt Cọc | Thành Công | 188 | 31995000.00000 |
| CN02 | 2026-07 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN02 | 2026-07 | Hóa đơn | Đã Phát Hành | 340 | 130752000.00000 |
| CN02 | 2026-07 | Hoàn Tiền | Đã Hoàn Tiền | 5 | 760000.00000 |
| CN02 | 2026-07 | Kiểm kê | Đã Duyệt | 2 | — |
| CN02 | 2026-07 | Nhập | Đã Duyệt | 24 | 364535000.00000 |
| CN02 | 2026-07 | POS | Hoàn Thành | 69 | 31900000.00000 |
| CN02 | 2026-07 | Thanh Toán | Thành Công | 340 | 100847000.00000 |
| CN02 | 2026-07 | Trả hàng | Hoàn Thành | 5 | 760000.00000 |
| CN02 | 2026-07 | Trực Tuyến | Hoàn Thành | 91 | 38922000.00000 |
| CN02 | 2026-08 | Đặt Cọc | Thành Công | 188 | 29422500.00000 |
| CN02 | 2026-08 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN02 | 2026-08 | Hóa đơn | Đã Phát Hành | 336 | 127203000.00000 |
| CN02 | 2026-08 | Hoàn Tiền | Đã Hoàn Tiền | 1 | 225000.00000 |
| CN02 | 2026-08 | Kiểm kê | Đã Duyệt | 2 | — |
| CN02 | 2026-08 | Nhập | Đã Duyệt | 5 | 2638000.00000 |
| CN02 | 2026-08 | POS | Hoàn Thành | 61 | 26000000.00000 |
| CN02 | 2026-08 | Thanh Toán | Thành Công | 336 | 97905500.00000 |
| CN02 | 2026-08 | Trả hàng | Hoàn Thành | 1 | 225000.00000 |
| CN02 | 2026-08 | Trực Tuyến | Đã Hủy | 1 | 809000.00000 |
| CN02 | 2026-08 | Trực Tuyến | Hoàn Thành | 92 | 42528000.00000 |
| CN02 | 2026-09 | Đặt Cọc | Thành Công | 187 | 29520000.00000 |
| CN02 | 2026-09 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN02 | 2026-09 | Hóa đơn | Đã Phát Hành | 332 | 127730000.00000 |
| CN02 | 2026-09 | Hoàn Tiền | Đã Hoàn Tiền | 4 | 640000.00000 |
| CN02 | 2026-09 | Kiểm kê | Đã Duyệt | 2 | — |
| CN02 | 2026-09 | POS | Hoàn Thành | 53 | 25000000.00000 |
| CN02 | 2026-09 | Thanh Toán | Thành Công | 332 | 98080000.00000 |
| CN02 | 2026-09 | Trả hàng | Hoàn Thành | 4 | 640000.00000 |
| CN02 | 2026-09 | Trực Tuyến | Hoàn Thành | 92 | 43290000.00000 |
| CN02 | 2026-10 | Đặt Cọc | Thành Công | 185 | 31205000.00000 |
| CN02 | 2026-10 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN02 | 2026-10 | Hóa đơn | Đã Phát Hành | 358 | 138764000.00000 |
| CN02 | 2026-10 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 680000.00000 |
| CN02 | 2026-10 | Kiểm kê | Đã Duyệt | 3 | — |
| CN02 | 2026-10 | POS | Hoàn Thành | 80 | 37190000.00000 |
| CN02 | 2026-10 | Thanh Toán | Thành Công | 358 | 107799000.00000 |
| CN02 | 2026-10 | Trả hàng | Hoàn Thành | 3 | 680000.00000 |
| CN02 | 2026-10 | Trực Tuyến | Hoàn Thành | 91 | 39624000.00000 |
| CN02 | 2026-11 | Đặt Cọc | Thành Công | 164 | 27830000.00000 |
| CN02 | 2026-11 | Hao hụt (SL) | Đã Duyệt | 2 | 2.00000 |
| CN02 | 2026-11 | Hóa đơn | Đã Phát Hành | 326 | 127296000.00000 |
| CN02 | 2026-11 | Hoàn Tiền | Đã Hoàn Tiền | 5 | 960000.00000 |
| CN02 | 2026-11 | Kiểm kê | Đã Duyệt | 2 | — |
| CN02 | 2026-11 | POS | Hoàn Thành | 68 | 28535000.00000 |
| CN02 | 2026-11 | Thanh Toán | Thành Công | 326 | 99846000.00000 |
| CN02 | 2026-11 | Trả hàng | Hoàn Thành | 5 | 960000.00000 |
| CN02 | 2026-11 | Trực Tuyến | Hoàn Thành | 94 | 43781000.00000 |
| CN02 | 2026-12 | Đặt Cọc | Thành Công | 105 | 18630000.00000 |
| CN02 | 2026-12 | Hóa đơn | Đã Phát Hành | 210 | 85459000.00000 |
| CN02 | 2026-12 | Hoàn Tiền | Đã Hoàn Tiền | 2 | 330000.00000 |
| CN02 | 2026-12 | Kiểm kê | Nháp | 2 | — |
| CN02 | 2026-12 | Nhập | Nháp | 1 | 3970000.00000 |
| CN02 | 2026-12 | POS | Hoàn Thành | 49 | 21000000.00000 |
| CN02 | 2026-12 | Thanh Toán | Chờ Xác Nhận | 2 | 1074000.00000 |
| CN02 | 2026-12 | Thanh Toán | Thành Công | 210 | 67944000.00000 |
| CN02 | 2026-12 | Trả hàng | Hoàn Thành | 2 | 330000.00000 |
| CN02 | 2026-12 | Trực Tuyến | Chờ Xử Lý | 1 | 249000.00000 |
| CN02 | 2026-12 | Trực Tuyến | Đang Chuẩn Bị | 1 | 825000.00000 |
| CN02 | 2026-12 | Trực Tuyến | Hoàn Thành | 67 | 29409000.00000 |
| CN03 | 2026-07 | Đặt Cọc | Thành Công | 168 | 29647500.00000 |
| CN03 | 2026-07 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN03 | 2026-07 | Hóa đơn | Đã Phát Hành | 289 | 117448000.00000 |
| CN03 | 2026-07 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 570000.00000 |
| CN03 | 2026-07 | Kiểm kê | Đã Duyệt | 2 | — |
| CN03 | 2026-07 | Nhập | Đã Duyệt | 24 | 316465000.00000 |
| CN03 | 2026-07 | POS | Hoàn Thành | 54 | 25700000.00000 |
| CN03 | 2026-07 | Thanh Toán | Thành Công | 289 | 89593000.00000 |
| CN03 | 2026-07 | Trả hàng | Hoàn Thành | 4 | 740000.00000 |
| CN03 | 2026-07 | Trực Tuyến | Hoàn Thành | 78 | 35898000.00000 |
| CN03 | 2026-08 | Đặt Cọc | Thành Công | 141 | 25295000.00000 |
| CN03 | 2026-08 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN03 | 2026-08 | Hóa đơn | Đã Phát Hành | 272 | 106592000.00000 |
| CN03 | 2026-08 | Hoàn Tiền | Đã Hoàn Tiền | 4 | 730000.00000 |
| CN03 | 2026-08 | Kiểm kê | Đã Duyệt | 2 | — |
| CN03 | 2026-08 | POS | Hoàn Thành | 53 | 22945000.00000 |
| CN03 | 2026-08 | Thanh Toán | Thành Công | 272 | 81289500.00000 |
| CN03 | 2026-08 | Trả hàng | Hoàn Thành | 3 | 560000.00000 |
| CN03 | 2026-08 | Trực Tuyến | Hoàn Thành | 73 | 32942000.00000 |
| CN03 | 2026-09 | Đặt Cọc | Thành Công | 146 | 25725000.00000 |
| CN03 | 2026-09 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN03 | 2026-09 | Hóa đơn | Đã Phát Hành | 284 | 116937000.00000 |
| CN03 | 2026-09 | Hoàn Tiền | Đã Hoàn Tiền | 2 | 405000.00000 |
| CN03 | 2026-09 | Kiểm kê | Đã Duyệt | 2 | — |
| CN03 | 2026-09 | POS | Hoàn Thành | 62 | 30125000.00000 |
| CN03 | 2026-09 | Thanh Toán | Thành Công | 284 | 91397000.00000 |
| CN03 | 2026-09 | Trả hàng | Hoàn Thành | 2 | 405000.00000 |
| CN03 | 2026-09 | Trực Tuyến | Đã Hủy | 1 | 794000.00000 |
| CN03 | 2026-09 | Trực Tuyến | Hoàn Thành | 80 | 35692000.00000 |
| CN03 | 2026-10 | Đặt Cọc | Thành Công | 158 | 28362500.00000 |
| CN03 | 2026-10 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN03 | 2026-10 | Hóa đơn | Đã Phát Hành | 298 | 112881000.00000 |
| CN03 | 2026-10 | Hoàn Tiền | Đã Hoàn Tiền | 2 | 360000.00000 |
| CN03 | 2026-10 | Kiểm kê | Đã Duyệt | 3 | — |
| CN03 | 2026-10 | POS | Hoàn Thành | 58 | 22470000.00000 |
| CN03 | 2026-10 | Thanh Toán | Thành Công | 298 | 84308500.00000 |
| CN03 | 2026-10 | Trả hàng | Hoàn Thành | 2 | 360000.00000 |
| CN03 | 2026-10 | Trực Tuyến | Hoàn Thành | 82 | 33226000.00000 |
| CN03 | 2026-11 | Đặt Cọc | Thành Công | 145 | 25720000.00000 |
| CN03 | 2026-11 | Hóa đơn | Đã Phát Hành | 306 | 122621000.00000 |
| CN03 | 2026-11 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 650000.00000 |
| CN03 | 2026-11 | Kiểm kê | Đã Duyệt | 2 | — |
| CN03 | 2026-11 | POS | Hoàn Thành | 64 | 28310000.00000 |
| CN03 | 2026-11 | Thanh Toán | Thành Công | 306 | 97541000.00000 |
| CN03 | 2026-11 | Trả hàng | Hoàn Thành | 3 | 650000.00000 |
| CN03 | 2026-11 | Trực Tuyến | Hoàn Thành | 98 | 44051000.00000 |
| CN03 | 2026-12 | Đặt Cọc | Thành Công | 97 | 16550000.00000 |
| CN03 | 2026-12 | Hóa đơn | Đã Phát Hành | 200 | 84040000.00000 |
| CN03 | 2026-12 | Hoàn Tiền | Đã Hoàn Tiền | 1 | 180000.00000 |
| CN03 | 2026-12 | Kiểm kê | Đã Duyệt | 1 | — |
| CN03 | 2026-12 | POS | Hoàn Thành | 49 | 23525000.00000 |
| CN03 | 2026-12 | Thanh Toán | Thành Công | 200 | 65525000.00000 |
| CN03 | 2026-12 | Trả hàng | Hoàn Thành | 1 | 180000.00000 |
| CN03 | 2026-12 | Trực Tuyến | Hoàn Thành | 48 | 23425000.00000 |
| CN04 | 2026-07 | Đặt Cọc | Thành Công | 132 | 23992500.00000 |
| CN04 | 2026-07 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN04 | 2026-07 | Hóa đơn | Đã Phát Hành | 242 | 100909000.00000 |
| CN04 | 2026-07 | Kiểm kê | Đã Duyệt | 2 | — |
| CN04 | 2026-07 | Nhập | Đã Duyệt | 24 | 272840000.00000 |
| CN04 | 2026-07 | POS | Hoàn Thành | 54 | 26240000.00000 |
| CN04 | 2026-07 | Thanh Toán | Thành Công | 242 | 79021500.00000 |
| CN04 | 2026-07 | Trực Tuyến | Hoàn Thành | 67 | 30754000.00000 |
| CN04 | 2026-08 | Đặt Cọc | Thành Công | 145 | 24185000.00000 |
| CN04 | 2026-08 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN04 | 2026-08 | Hóa đơn | Đã Phát Hành | 270 | 103549000.00000 |
| CN04 | 2026-08 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 440000.00000 |
| CN04 | 2026-08 | Kiểm kê | Đã Duyệt | 2 | — |
| CN04 | 2026-08 | POS | Hoàn Thành | 50 | 19280000.00000 |
| CN04 | 2026-08 | Thanh Toán | Thành Công | 270 | 78379000.00000 |
| CN04 | 2026-08 | Trả hàng | Hoàn Thành | 3 | 440000.00000 |
| CN04 | 2026-08 | Trực Tuyến | Đã Hủy | 1 | 314000.00000 |
| CN04 | 2026-08 | Trực Tuyến | Hoàn Thành | 72 | 33869000.00000 |
| CN04 | 2026-09 | Đặt Cọc | Thành Công | 122 | 22602500.00000 |
| CN04 | 2026-09 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN04 | 2026-09 | Hóa đơn | Đã Phát Hành | 249 | 99238000.00000 |
| CN04 | 2026-09 | Hoàn Tiền | Đã Hoàn Tiền | 2 | 265000.00000 |
| CN04 | 2026-09 | Kiểm kê | Đã Duyệt | 2 | — |
| CN04 | 2026-09 | POS | Hoàn Thành | 49 | 19585000.00000 |
| CN04 | 2026-09 | Thanh Toán | Thành Công | 249 | 77525500.00000 |
| CN04 | 2026-09 | Trả hàng | Hoàn Thành | 2 | 265000.00000 |
| CN04 | 2026-09 | Trực Tuyến | Hoàn Thành | 80 | 36148000.00000 |
| CN04 | 2026-10 | Đặt Cọc | Thành Công | 138 | 24505000.00000 |
| CN04 | 2026-10 | Hao hụt (SL) | Đã Duyệt | 1 | 1.00000 |
| CN04 | 2026-10 | Hóa đơn | Đã Phát Hành | 262 | 103780000.00000 |
| CN04 | 2026-10 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 545000.00000 |
| CN04 | 2026-10 | Kiểm kê | Đã Duyệt | 3 | — |
| CN04 | 2026-10 | POS | Hoàn Thành | 54 | 25410000.00000 |
| CN04 | 2026-10 | Thanh Toán | Thành Công | 262 | 79465000.00000 |
| CN04 | 2026-10 | Trả hàng | Hoàn Thành | 3 | 545000.00000 |
| CN04 | 2026-10 | Trực Tuyến | Hoàn Thành | 69 | 29700000.00000 |
| CN04 | 2026-11 | Đặt Cọc | Thành Công | 138 | 23757500.00000 |
| CN04 | 2026-11 | Hóa đơn | Đã Phát Hành | 251 | 101150000.00000 |
| CN04 | 2026-11 | Hoàn Tiền | Đã Hoàn Tiền | 3 | 640000.00000 |
| CN04 | 2026-11 | Kiểm kê | Đã Duyệt | 2 | — |
| CN04 | 2026-11 | POS | Hoàn Thành | 48 | 20670000.00000 |
| CN04 | 2026-11 | Thanh Toán | Thành Công | 251 | 76547500.00000 |
| CN04 | 2026-11 | Trả hàng | Hoàn Thành | 3 | 640000.00000 |
| CN04 | 2026-11 | Trực Tuyến | Hoàn Thành | 63 | 31195000.00000 |
| CN04 | 2026-12 | Đặt Cọc | Thành Công | 79 | 13687500.00000 |
| CN04 | 2026-12 | Hóa đơn | Đã Phát Hành | 171 | 67944000.00000 |
| CN04 | 2026-12 | Hoàn Tiền | Đã Hoàn Tiền | 1 | 140000.00000 |
| CN04 | 2026-12 | Kiểm kê | Đã Duyệt | 1 | — |
| CN04 | 2026-12 | POS | Hoàn Thành | 41 | 16460000.00000 |
| CN04 | 2026-12 | Thanh Toán | Thành Công | 171 | 53196500.00000 |
| CN04 | 2026-12 | Trả hàng | Hoàn Thành | 1 | 140000.00000 |
| CN04 | 2026-12 | Trực Tuyến | Hoàn Thành | 47 | 21949000.00000 |

## Đối tượng TEST và DEMO

Lệnh chỉ đọc `php scripts/kiem-tra-ca-s2.php pn_s2 CN01` hoặc `php scripts/kiem-tra-ca-s2.php pn_s2 CN02` đối chiếu bộ ban đầu theo đồng hồ MySQL. Nếu chạy tối 24/12, G2 còn giữ chỗ. Để bắt đầu G2 của CN02 và cập nhật các mốc buổi sáng, chạy `php scripts/chuan-bi-s2.php pn_s2 CN02` lúc 10h40 ngày 25/12 rồi kiểm tra lại. Script bỏ qua bước bắt đầu G2 từ 12h. Đối chiếu kết quả tại [báo cáo thực thi](FINAL_IMPLEMENTATION_REPORT.md).

Mốc CN01 là tối 24/12. Mốc CN02 là 10h40 ngày 25/12 sau bước chuẩn bị. Cột mục tiêu mô tả trạng thái cần có khi đến giờ. Ở thời điểm xuất, CN02 còn 7 phòng hoạt động, 2 phòng giữ, 9 phòng trống và chưa có hai công việc vệ sinh mới. CN01 có 5 phòng hoạt động, 2 giữ, 9 trống và 2 chờ vệ sinh. Lễ tân NV0001 và NV0008, kho NV0006 và NV0013, quản lý NV0007 và NV0014.

| Case | Mã CN01 | Mã CN02 | Trạng thái mục tiêu | Điều kiện thao tác |
|---|---|---|---|---|
| G1 | DL8101 · NV0002 · HD7044 | DL8201 · NV0010 | 08h–09h xong, chờ 90.000 | VT02 thu đủ rồi bàn giao |
| G2 | DL8102 · NV0004 | DL8202 · NV0011 | Spa 10h–12h ngày 25 | CN01 đã đặt, CN02 bắt đầu khi chạy script sau 10h |
| G3 | DL8103 · NV0005 · HD7045 | DL8203 · NV0009 | 08h15–08h35 đã bàn giao | Tra lịch sử |
| G4 | DL8104 · NV0005 | DL8204 · NV0009 | Trễ hẹn 09h30 | Đọc đề xuất tại thời điểm thao tác, CN01 đã hết giờ ngày 24 |
| G5 | DL8105 · NV0003 | DL8205 · NV0010 | 12h30 ngày 25 | Tiếp nhận đúng khung |
| G6 | DL8106 · NV0004 | DL8206 · NV0012 | 14h ngày 25 | Giữ giờ khách |
| G7 | DL8107 · NV0005 | DL8207 · NV0012 | 16h ngày 25 | Kiểm tra ca chiều |
| G8 | DL8108 · NV0004 | DL8208 · NV0011 | 10h30 ngày 26 | Hai dịch vụ DV04 và DV05 |
| L1 | DL8140 · P0101 · HD7046 | DL8240 · P0201 | Trả lúc 09h30, còn 125.000 | NV0002 hoặc NV0010, thu trước bàn giao |
| L2 | DL8143–46 · NV0002 | DL8243–46 · NV0010 | Đang ở | A004–A007, hoàn tất các việc đến hạn |
| L3 | DL8142 · PBF010103 · NV0005 | DL8242 · PBF020103 · NV0009 | 2/4 việc trên toàn lượt | CN01 hai việc còn lại ngày 25, CN02 hoàn tất vận động 14h rồi giao NV0012 trước việc 17h |
| L4 | TC0383 · DP8142 | TC0393 · DP8242 | Một ghi nhận sức khỏe | Mở lịch sử xem ba sự kiện, hai kết quả và một phát sinh |
| R1 | PBF010110 | PBF020110 | A010 trống | Kiểm tra khoảng đặt mới |
| R2 | DL8147–48 · PBF010108/09 | DL8247–48 · PBF020108/09 | A008 và A009 đã giữ | Nhận ngày 27/12 |
| R3 | P0101/02 · DL8140/41 | P0201/02 · DL8240/41 | Sau trả chờ dọn | VT03 xác nhận vệ sinh theo phân công |
| S1 | NV0004 và NV0005 | NV0011 và NV0012 | Ca 08h và 10h ngày 26 | VT02 đổi trước giờ bắt đầu, đọc lại phiên bản |
| K1–K4 | K01 · SKU011/022/032/042 | K02 · SKU011/022/032/042 | An toàn, sát, dưới, hết | Khả dụng 45, 9, 4, 0 với ngưỡng 8 |
| K5 | PN0005 | PN0035 | Nháp NCC01 | Duyệt sau K7 để tránh làm cũ số tồn |
| K6 | KK0012 | KK0025 | Nháp khớp sổ | Kho gửi đủ sáu dòng |
| K7 | KK0013 | KK0026 | Nháp lệch +1 SKU011 | Kiểm tra lý do, gửi trước thay đổi tồn rồi quản lý duyệt |
| O1 | DH0001 | DH0961 | Chờ xử lý | VT02 tiếp nhận đơn giao tận nơi |
| O2 | DH0002 | DH0962 | Đang chuẩn bị | Nhận tại quầy, xác nhận COD rồi VT04 xuất |
| O3 | DH0003 | DH0963 | Hoàn thành | Tra lịch sử |
| O4 | DH0561 | DH1491 | POS hoàn thành | Xem chứng từ |
| O5 | DH0004 | DH0964 | Đã hủy | Xem lịch sử nhả giữ |

Không thực hiện thao tác ghi thử trên CN02. Sau 10h40 tiếp tục xử lý việc của DL8245 và DL8246 trong ngày. Nếu bỏ qua một ngày, cơ chế đóng nhiệm vụ quá hạn chưa được phê duyệt. Xem README.txt trước khi sử dụng lại.
