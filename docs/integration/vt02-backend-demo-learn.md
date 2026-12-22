# Learn — nối backend thật cho VT02 dưới Database Freeze

21/12/2026. [Source, quyền cho phép, mapping, test và môi trường](../../handover/backend-connected/REPORT.md).

1. Không dừng ở main khi người dùng yêu cầu backend đầy đủ. Kiểm tra remote branch và docs thực tế. main@1428cba chỉ có catalog; BE/minhforFE@5874f005 mới có lifecycle/danh-sach/chi-tiet/phong/tong-quan và các mutation đã triển khai.
2. Xuất đúng một backend hoàn chỉnh; giữ Core/XacThuc, index router, Chung/XacThuc JS và API từ cùng commit. Không ghép tên Auth cũ với controller mới. Shell refinement có capability gate và token bootstrap tương thích; các role khác giữ workflow sẵn có.
3. MySQL “kết nối được” chưa đủ: kiểm schema, bảng, số bản ghi. DB có0 lịch/phòng hoặc thiếu PC_Luu_Tru không thể demo đầy đủ. Không seed DB hiện tại để che điều đó.
4. Quyền mới trong phiên cho phép tạo DB demo riêng, không nới quyền trên DB cũ. Dựng MySQL instance trên cổng riêng/datadir riêng giúp giữ nguyên DSN paw_nest và contract importer mà vẫn cô lập hoàn toàn DB3307. Mọi script pin cổng và từ chối3306/3307.
5. Bộ mẫu nền cần khớp publication fields và công suất thật. Chuẩn bị Loai_TC_Tiep_Nhan và đủ VT03 cho2 vị trí lưu trú trong DB demo, không sửa policy để ép importer thành công. Importer lifecycle thực sự gọi quy trình backend; thất bại rollback cả lô. Không thay file SQL/routine của nhánh.
6. Calendar dùng Hinh_Thuc và Gio_Giao/Gio_Nhan; cờ received từ trạng thái thật tách timestampactual. Không lấy giờ dự kiến làm giờ đã tiếp nhận. Null/date không hợp lệ không chuyển thành năm2000 hoặc0.
7. Room catalog không thể tự chứng minh roomoccupied. Dùng aggregate Lich và actual room-detail timestamps; lazy detail cache theo booking dùng chung nhiều phòng; journal filter Ma_CT_DP và Ma_TC. Lịch sử giữ stayId để tránh gộp mất lượt thực tế.
8. P.api là helper duy nhất cho HTTP/session/CSRF. Read đủ pagination thay vì chỉ page1; kiểm branch sau response; epoch loại response cũ. Poll30s giữ ngữ cảnh, clear stale models khi phiên/request lỗi. Không Storage/StaffDemo fallback.
9. Projection Summary không tự đồng nghĩa doanh thu hôm nay. Dùng transaction-date filters và phân biệt thực thu (cọc+thu-hoàn) với doanh thu kế toán. Không suy nguồn ca/cleaning task độc lập từ lịch công việc hay người chăm sóc của lượt trước.
10. Nối phần đã có: confirm/check-in dùng action thật và chờ backend; điều phối sâu mở workflow hiện hữu. Không tự tạo API đổi lịch/swap/cleaning assignment khi thiếu contract. Test positive mutation trong DB cô lập và đọc lại, không chỉ kiểm đổi màu thẻ.
11. Các bằng chứng độc lập: actualbrowserlogin, HTTP200/401/404, persisted confirmation/diary, source hash90 file, DB cũ count/port giữ nguyên. UI fixture27/50 là hồi quy, không thay evidence DB. Tiền, email/gateway thật và cạnh tranh transaction không được tuyên bố PASS nếu chưa chạy.
12. Khi tạo starter Windows, dùng Node child process windowsHide/detached và file log trong TEMP. Starter không reset/seed lại; credential DB private ngoài public/Git. Username/password demo chỉ dùng account mới trong instance cô lập.

Phạm vi editor và owner theo lifecycle contract18/12: Minh backend, Định giao diện, Lương identity/scope. Workbook chưa có trong checkout. Giữ mọi blocker cụ thể, không gọi full production-ready vì demo hoạt động.
