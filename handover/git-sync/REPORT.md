# Bản test code Git + giao diện VT02

Ngày 20/12/2026.

Đã fetch Git và kiểm tra remote: fe/my vẫn ở acc3085, không có commit mới. Sau khi hỏi lựa chọn nhánh và chờ phản hồi, dùng phương án mặc định origin/main@1428cba7a023f1fc60aa56957338f54520fe7674 (Merge pull request #5 từ BE/merge).

Đã xuất source main vào bản test riêng, ghép toàn bộ frontend local cùng các màn VT02 đã chỉnh. Đây là bản test độc lập, không phải git pull/merge trực tiếp vào checkout đang dirty. Branch fe/my/HEAD và 277 file local hiện hữu được giữ nguyên, có bản sao kèm patch/manifest SHA-256 trước khi thao tác.

- Source test: `C:/Users/anhhi/AppData/Local/Temp/PawNest-main-ui-test-yd1eca_x`
- Backup local: `C:/Users/anhhi/AppData/Local/Temp/PawNest-before-git-integration-i23lyv11`
- [Trang chọn màn test](http://127.0.0.1:60924/__test)
- [Phòng lưu trú có dữ liệu demo](http://127.0.0.1:60924/__room-demo)

Đã dùng Integration + FE; đọc Backend cho contract mới. Phân công theo reference: Định giao diện lễ tân; Mỹ + Định review shell; Minh API phòng/loại phòng; Lương Auth và scope. Workbook phân công vẫn không có trong hai bản source để xác minh hàng Excel/deadline. Editor trong đợt test là Codex theo yêu cầu ghép code của Minh.

## Cách ghép

1. Git fetch origin và fetch origin main, xác minh SHA bằng remote.
2. Sao lưu 277 file modified/untracked cùng binary patch trước mọi chỉnh sửa.
3. Git archive chính xác commit main vào thư mục test; giữ nguyên Config, SQL, Core, Controllers, Models, Services và public/api từ main.
4. Chép frontend local (Views, JS, CSS/ảnh/font, các màn Tổng quan/Lịch hẹn/Phân công/Phòng, kèm tài liệu và fixture). Tổng 493 file được đưa sang, bao gồm artifact/tài liệu test.
5. Dùng public/index.php local để giữ route/shell đã chỉnh. Giữ yêu cầu Ma_NV của router main cho mọi nhân viên thật; role và chi nhánh vẫn được kiểm tra. Không thay Auth/API gốc.
6. PHP server chỉ bind 127.0.0.1, PAWNEST_ENV=development. Router test nằm ngoài public/; /__room-demo inject fixture vào local preview của entry point PHP thật. API không nhận session demo và vẫn yêu cầu đăng nhập thật. Không đặt fixture vào nguồn dữ liệu runtime mặc định.

Main dùng API room/type tiếng Việt. Auth URL cũ api/auth.php và action login/me vẫn có alias do upstream cung cấp, nên helper/FE local tiếp tục tương thích. Helper P.api không đổi. Các phần staffUrl và Escape của Chung.js local được giữ vì frontend nội bộ sử dụng chúng.

Backend mới có `phong.php?action=danh-sach/chi-tiet/tong-hop` và `loai-phong.php` để đọc danh mục; điều này cập nhật kết luận “chỉ có Auth API” trong báo cáo cũ trên fe/my. Main chưa cung cấp nguồn current/next stay, nhật ký theo Ma_CT_DP/Ma_TC và lịch sử cho màn monitoring. Vì vậy trang nguồn thật vẫn hiển thị chưa kết nối, còn /__room-demo hiển thị 18 phòng mẫu. Không suy Sẵn Sàng từ danh mục thành phòng không có thú đang ở.

## Kiểm tra

- 176 file PHP và 32 file JS lint: PASS, không có lỗi cú pháp.
- 27 nhóm ca phòng trên source test đã ghép: PASS, không console error/request ghi.
- 7 nhóm ca qua PHP server thật: PASS — route phòng đòi login; API phòng/loại phòng/Auth trả JSON 401 khi không có session; runtime phòng hiển thị đúng nguồn chưa kết nối; demo có 18 phòng, nhật ký Milo và 60 dòng lịch sử; Tổng quan/Lịch hẹn/Phân công và trang login tải đúng; không có JavaScript exception.
- Đối chiếu hash 63 file backend/Config/SQL với commit main: không khác biệt.
- Đối chiếu 277 file local với backup trước tích hợp: không khác biệt.
- Không commit/push/merge, không SQL/import/migration/reset/seed hoặc ghi dữ liệu nghiệp vụ.

Bằng chứng: [kết quả PHP server](integrated-results.json), [kết quả phòng](room-results.json), [lint](lint-results.json), [hash bảo toàn](verification.json), [1366](integrated-rooms-1366.png), [1440](integrated-rooms-1440.png), [lịch sử](integrated-history.png).

Chưa có database.local.php hoặc biến môi trường DB trong phiên này. Chưa gửi credential đăng nhập, chưa kiểm DB/business E2E có session; không tự seed tài khoản để vượt giới hạn. PHPMailer/vendor cũng chưa được cài vì không thuộc các ca test read-only hiện tại. Các luồng gửi email, đăng ký, thanh toán và ghi nghiệp vụ không được chạy.

Các file bản test nằm trong TEMP; cần giữ đường dẫn/bản sao nếu muốn phát triển tiếp. Checkout chính vẫn giữ toàn bộ công việc cũ. Không có bước publish/deploy production.
