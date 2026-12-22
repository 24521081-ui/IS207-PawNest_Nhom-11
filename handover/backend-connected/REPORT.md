# VT02 — Demo kết nối backend và MySQL thật

Ngày 21/12/2026. Backend `BE/minhforFE@5874f0052fdb682acfcf6c2fad1672c98ae4cbc7`; frontend local `fe/my@acc3085` cùng các thay đổi chưa commit. Bản chạy tách riêng tại `C:/Users/anhhi/AppData/Local/Temp/PawNest-backend-live-s1n29r38`.

**ĐÃ KẾT NỐI VÀ KIỂM THỬ TRONG MÔI TRƯỜNG DEMO. Chưa nghiệm thu production.** Đây là HTTP API + session + MySQL thật với dữ liệu mẫu lưu trong DB cô lập; không còn inject snapshot vào trang để thay backend.

## Mở demo

[Đăng nhập bản đã kết nối](http://127.0.0.1:60928/index.php?trang=dang-nhap&next=le-tan-lich-dat)

Tài khoản mẫu trong DB mới:

| Vai trò | Email | Mật khẩu demo |
|---|---|---|
| VT02 — Lễ tân Thảo Điền | lt01@pawnest.test | [REDACTED — cấp riêng ngoài Git] |
| VT03 — Chăm sóc Thảo Điền | cs01@pawnest.test | [REDACTED — cấp riêng ngoài Git] |
| VT02 — Lễ tân Phú Nhuận | lt02@pawnest.test | [REDACTED — cấp riêng ngoài Git] |

Đây chỉ là credential của các tài khoản được seed vào instance demo mới. Credential MySQL sinh ngẫu nhiên, giữ ngoài public/ và không được đưa vào tài liệu/source Git.

Nếu cần bật lại các tiến trình, chạy từ workspace:

```powershell
& 'C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe' handover/backend-connected/start-demo.cjs
```

Lệnh này không reset hoặc seed lại dữ liệu. Nếu thư mục TEMP bị dọn, cần dựng lại bản test; không tự trỏ về DB gốc.

## Quyền cho phép và Database Freeze

Ban đầu chỉ được dùng lại backend và giữ Database Freeze. Sau khi kiểm tra thấy `paw_nest` cổng3307 có 0 lịch, 0 phòng và thiếu PC_Luu_Tru, Minh đã **chọn rõ trong phiên**: “Cho phép tạo database demo riêng và nạp dữ liệu mẫu, giữ nguyên database hiện tại”. Đây là ngoại lệ chỉ dành cho môi trường demo mới, không phải quyền đổi schema/seed/ghi DB cũ.

Đã dựng **MySQL instance riêng** trên loopback, cổng64559, datadir nằm trong thư mục test. Schema vẫn tên `paw_nest` để dùng nguyên backend/importer; khác hoàn toàn instance cổng3307 đang có. Không chạy 00_Drop_Objects, không import vào cổng3306/3307, không sửa global config, không bật event scheduler.

Nạp nguyên 01–05 và 08 của backend, foundation Booking Final và CLI Service Lifecycle. Bộ mẫu cũ thiếu trường loại thú của dịch vụ và thiếu công suất chăm sóc theo chính sách giữ 2 nhân viên cho lưu trú. Chỉ trong DB mới: điền `Cả Hai` cho dịch vụ mẫu chưa có loại và bổ sung 3 VT03/chi nhánh để đạt tổng4, không sửa thuật toán/chính sách backend. Mọi account mẫu có mật khẩu demo mới bằng password_hash; không cố suy ra mật khẩu từ hash cũ. Nhãn phòng mẫu được rút gọn ngay trong DB demo; frontend vẫn hiển thị đúng Ten_Phong trả về. Một phòng trống CN01 được đặt trạng thái Đang Vệ Sinh để review đầy đủ trạng thái; không gán nhân viên vệ sinh giả.

Importer tạo 24 tình huống vòng đời; tổng DB demo sau seed và test: 31 lịch,72 phòng trên4 chi nhánh,29 nhân viên,32 nhật ký. Test đã xác nhận lịch S01 và tạo1 nhật ký qua VT03. Các thay đổi đó lưu thật trong instance demo.

DB cũ được truy vấn SELECT để xác minh trước/sau: cổng3307 vẫn0 lịch,0 phòng,6 nhân viên,không có PC_Luu_Tru. Không có lệnh ghi/schema/seed nào gửi tới instance cũ. Đây là kiểm tra metadata/counts và đường kết nối, không khẳng định checksum mọi dữ liệu trước/sau tác động của tiến trình khác.

## Source audit và cách tích hợp

- `main@1428cba` chỉ có API danh mục; nhánh `BE/minhforFE` mới có `api/dich-vu-dat-lich.php` và `docs/integration/service-lifecycle.md`. Kết luận thiếu backend trong các báo cáo cũ chỉ áp dụng checkout/main trước đó, không áp dụng nhánh này.
- Áp dụng Integration + FE + Backend. Theo reference phân công: Định FE lễ tân, Minh booking/room/diary, Lương Auth/identity, Mỹ + Định review shell. Lifecycle contract18/12 xác nhận phạm vi tương ứng. Workbook chưa có để đối chiếu hàng Excel trực tiếp. Editor task: Codex theo yêu cầu của Minh.
- Export đúng commit backend, không thay Core, Models, Controllers, Services, API hay SQL. Đối chiếu90 file với native git archive: không khác biệt. Database.local.php chỉ là cấu hình private của bản test mới.
- Giao diện refinement ở KhungLeTanRefined.php cùng MenuReceptionRefined.php. Layout backend chỉ thêm điều kiện chọn shell refinement cho5 route VT02; các role/route khác giữ layout và workflow backend hiện có. Giữ `public/index.php`, Chung.js, XacThuc.js từ backend mới để dùng Auth/action/CSRF mới.
- Trong source frontend gốc, layout chỉ bật ReceptionLive khi đúng VT02, route được nối, không phải preview và API lifecycle thực sự có trên filesystem. Không tự gọi endpoint tưởng tượng trên checkout cũ.

## API và field mapping

| Màn/field | API thật | Mapping/điều kiện |
|---|---|---|
| Calendar | dich-vu-dat-lich.php?action=danh-sach | Theo actor/CN; đọc đủ pagination100/page; Ma_DL,Khach_Hang,Thu_Cung,Hinh_Thuc,Gio_Giao/Gio_Nhan |
| Tiếp nhận/trạng thái | Header trạng thái + actual timestamps từ chi-tiet | Đang Thực Hiện/Hoàn Thành xác định đã tiếp nhận; không bịa timestamp actual từ dự kiến |
| Calendar xác nhận/tiếp nhận | POST xac-nhan-lich / check-in | P.api JSON + CSRF; chỉ đổi UI sau kết quả backend; lỗi business được trả lại đúng |
| Chi tiết sâu | GET chi-tiet&id=Ma_DL | Lazy cache/promise theo booking, dùng chung khi một booking nhiều phòng; kiểm Ma_DL/Ma_CN |
| Phòng/type | phong.php?action=danh-sach + lifecycle action=phong | ID/type/name trực tiếp; physical+actual CT để xác định occupancy; giữ maintenance ngoài ready KPI |
| Người/thú trong phòng | chi-tiet.Phong[].Thu_Cung và Ho_So_Thu_Cung | Join Ma_Phong/Ma_CT_DP/Ma_TC; không suy loài/loại từ tên |
| Nhật ký | chi-tiet.Nhat_Ky | Filter Ma_CT_DP rồi petId, ngày giờ +07:00, nội dung/loại hoạt động thật |
| Lịch sử phòng | aggregate Lich + chi-tiet.Phong | Chỉ actual start/end đã kết thúc; giữ định danh từng lượt; không gộp mất các lượt cùng pet |
| Phân công | tong-quan.Nhan_Su + chi-tiet.Phan_Cong/Phan_Cong_Luu_Tru | Task/employee thật; không dựng ca trực hay công việc vệ sinh từ các khoảng trống |
| Tổng quan | tong-quan + các lịch/phòng + danh-sach với ngay=giao-dich,tu_ngay/den_ngay=hômnay | Số thú/booking thật. Finance hiển thị “Thực thu dịch vụ hôm nay” từ tổng cọc+thu-hoàn, không gọi đó là doanh thu kế toán |
| Thông báo | tong-quan.Thong_Bao | Projection backend; không tạo read state trong storage |
| Nghiệp vụ sâu | VongDoiDichVu.php/VongDoiDichVu.js sẵn có | Calendar mở đúng workflow để xử lý lịch/phân công/hóa đơn; không tạo backend thứ hai |

Poll30giây, refresh khi tab hiện lại, cập nhật view giữ phòng/subview; không tuyên bố realtime. Async details có epoch để response cũ không ghi đè thế hệ mới. Không có browser business storage/StaffDemo trong các màn VT02 đã nối. Khi401/403/network lỗi: hiện lỗi/thử lại/đăng nhập; không chuyển thiếu nguồn thành0, không giữ dữ liệu cá nhân từ snapshot cũ sau lỗi phiên.

## File thay đổi

- `public/js/ReceptionLive.js`: adapter API, projection Calendar/phòng/Assignment/Overview, refresh và xử lý lỗi.
- `public/js/ReceptionShell.js`: shell/logout/profile qua nguồn thật, tách StaffDemo, không đăng ký trùng toggle ở workflow backend.
- `public/tainguyen/ReceptionLive.css`: trạng thái tải/lỗi và link thao tác trong layout hiện hữu.
- `ReceptionCalendar.js`: update snapshot giữ ngữ cảnh, loading/error, action hook, boolean tiếp nhận riêng timestamp actual.
- `PhongLeTan.js`: hook tải chi tiết khi chọn phòng; trạng thái maintenance hiển thị đúng nhãn nguồn.
- `ReceptionAssignment.js`: update dữ liệu và flags unknown cho ca/cleaning không có nguồn.
- `KhungVanHanh.php`: gate capability, CSRF tương thích bootstrap, nạp adapter/shell/operations thật theo route.
- `handover/backend-connected`: dựng/chạy/sync bản demo, kiểm thử, JSON/hash/screenshot và báo cáo.

Chưa commit/push/merge. Checkout ban đầu và các local edits khác được giữ; chỉ các frontend/doc trong phạm vi tích hợp được chỉnh tiếp.

## Kiểm thử và bằng chứng

- Lần chạy tích hợp cuối: **11 nhóm PASS**, login thật; Calendar/phòng/nhật ký/Overview/Assignment; API scope CN01; booking CN04 bị404; workflow backend mở được; VT03 POST nhật ký và VT02 GET thấy bản ghi đã lưu; không JS exception.
- Lần chạy trước đã bấm Xác nhận lịch từ Calendar, nhận HTTP200 và đọc lại DB có Đã Xác Nhận. Lần sau không ghi lại lịch đã xác nhận. [Bằng chứng HTTP + readback](mutation-evidence.json).
- Hồi quy UI trong bản backend mới:27 nhóm phòng PASS và50 nhóm Calendar PASS;5 nhóm mapping riêng PASS; lint217PHP+37JS không lỗi.
- [Kết quả API/browser](live-results.json), [mapping](mapping-results.json), [room](room-regression.json), [calendar](calendar-regression.json), [lint](lint-results.json), [hash](verification.json), [DB demo](database-readback.json), [DB cũ](existing-database-readback.json).
- Ảnh API/DB thật: [Calendar](live-calendar-1366.png), [phòng](live-rooms-1366.png), [nhật ký](live-room-diary.png), [Tổng quan](live-overview.png), [Phân công](live-assignment.png). Không intercept network hoặc inject fixture trong các ca này.

Chưa kiểm toàn bộ payment/voucher/cancellation/reschedule, race tranh chấp, browser zoom, mail/gateway thật. Demo adapter thanh toán chỉ local development và secret ngẫu nhiên; không tích hợp ngân hàng thật. Không coi kết quả demo là nghiệm thu production.

## Các giới hạn còn thật sự tồn tại

- Backend chưa có nguồn ca theo ngày và assignment vệ sinh độc lập: hiển thị unknown thay vì tạo ca/task giả; giữ các thay đổi/swap chưa có contract ở trạng thái không xác nhận.
- API nhật ký hiện không trả tác giả Ma_NV/tên nhân viên; không bịa tên tác giả. Nhân viên phụ trách phòng lấy từ PC_Luu_Tru, đúng vai trò riêng.
- Chưa có ảnh loại phòng được duyệt; vẫn ASSET_PENDING.
- Backend hiện vẫn cho VT02/05 xác nhận vệ sinh. Monitor refinement không cung cấp nút này; không tự sửa role matrix backend trong task nối UI.
- API đổi lịch, nguồn availability mới hoặc quy tắc còn thiếu không được tự dựng để làm demo có vẻ hoàn chỉnh. Những nút workflow hiện hữu vẫn chịu guard và điều kiện của backend thật.
