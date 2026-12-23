# Phương án đổi mã trên dữ liệu demo

Áp dụng cho bản sao của `paw_nest` MySQL 8.4 trên máy phát triển. Đợt này đã nạp migration bộ đếm và xuất bản xem trước mapping trên máy local. Bản xem trước có 664 dòng gồm 16 KH, 45 TC, 10 DH, 219 DL, 48 HD và 326 TT. Mã đề xuất bắt đầu sau mốc bộ đếm tại thời điểm xuất. Cần tạo lại mapping từ snapshot mới nhất khi dừng các phiên ghi để thực hiện chuyển đổi.

## Điều kiện trước khi chuyển

- Kiểm kê PK và FK từ schema đích. Bản local có 21 ràng buộc tham chiếu trực tiếp đến sáu bảng đích với `ON UPDATE NO ACTION`. Bao gồm cả tham chiếu giao dịch gốc trong `Thanh_Toan`. Cần kiểm tra thêm các cơ chế chạy trong DB. Bản local có 25 trigger, 18 procedure/function, 10 view và 2 event.
- Kiểm kê tham chiếu ngoài FK theo trường và luồng ghi. Xác nhận quan hệ của `Bien_Dong_TK.Ma_Chung_Tu_Tham_Chieu` theo loại biến động, cấu trúc chứng từ JSON trong `Thanh_Toan.Ghi_Chu`, cùng từng định dạng `Request_Key` và `Ma_Tham_Chieu_GD`. Đối chiếu các khóa chống ghi lặp, liên kết hóa đơn, hoàn tiền và đặt cọc với API hiện hành. Các khóa opaque đã cấp cần có cách giữ hành vi replay cho giao dịch cũ trước khi đổi mã.
- Ghi nhận tham chiếu ngoài DB dùng mã thật trong fixture, đường dẫn chứng từ và phiên đặt lịch còn hiệu lực. Xác định cách đối chiếu chứng từ mang mã cũ qua mapping.

## Thực hiện trên bản sao cô lập

1. Chụp snapshot khi đã dừng các phiên ghi. Giữ bản dump gốc để phục hồi, gồm dữ liệu, schema, trigger, procedure, function và event.
2. Tạo mapping duy nhất theo bảng và mã cũ. Giữ mã đã đúng định dạng, cấp mã mới sau mốc bộ đếm hiện hữu và rà xung đột theo collation của cột khóa. Dùng đúng mapping cho cả tham chiếu trực tiếp và gián tiếp.
3. Biến đổi dữ liệu trong các bảng staging rồi nhập vào schema demo đích theo thứ tự cha trước con, với ràng buộc FK hoạt động. Xử lý quan hệ tự tham chiếu bằng cách nhập giao dịch gốc trước giao dịch hoàn. Nạp trigger tạo side effect và event sau khi đã nhập dữ liệu lịch sử và đối chiếu trạng thái của chúng.
4. Chạy lại migration để bộ đếm nhận mốc cao nhất từ cả snapshot cũ lẫn các mã mới. Đối chiếu số dòng, FK, số dư cọc, hóa đơn, số liệu tồn và các bản ghi lịch sử. Với giao dịch đã phát hành, xác nhận đọc được chứng từ và gửi lại cùng yêu cầu chỉ trả kết quả cũ. Thử cả đặt lịch mới, phân công, tiếp nhận và bàn giao.
5. Chỉ chuyển bản demo đang dùng sau khi những đối chiếu trên đạt. Giữ snapshot và mapping để phục hồi hoặc tra chứng từ cũ.

Bước đổi mã chưa được chạy. Các định dạng tham chiếu giao dịch và điều kiện replay chưa được đối chiếu toàn bộ trên bản sao đã chuyển đổi.
