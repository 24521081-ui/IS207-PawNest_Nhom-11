# F48 — Giao hàng, F49 — Yêu cầu trả hàng, F50 — Xử lý trả hàng

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

> Các script, JSON, PDF và ảnh kiểm thử nêu tại mốc này được lưu trong bản sao dự phòng ngoài repository. Số liệu nghiệm thu lịch sử được giữ nguyên.

Ngày 18/12/2026 · Lương · `BE/luong` · HEAD `910f7dd1b2ac36aa594ec9b6843196cc39e959e7`. Không commit/push/merge/stage. Bảo toàn working tree và LR-01–LR-06. Không sửa SQL/schema/migration/Procedure/Trigger/Event/View hoặc cấu hình local của Minh. F47 không làm lại.

## Phạm vi hoàn thành

| Phân hệ | Hiện trạng sau triển khai | Phần còn chặn |
|---|---|---|
| F48 | **PARTIAL**. Danh sách/chi tiết giao theo quyền/CN/phân công; chứng từ bàn giao thật; xác nhận khách nhận đủ cho đơn trả trước đã xuất đủ; mốc nhận và replay; khách theo dõi trạng thái. Điều kiện tài chính LR-01 dùng chung, thu dư chờ hoàn riêng không chặn phục vụ. | Hoàn tất COD thiếu hợp đồng xác minh thực thu. Thiếu trạng thái/chứng từ giao thất bại, giao lại và hàng hoàn về. Thiếu actor xác nhận giao/audit riêng và dữ liệu hãng vận chuyển. |
| F49 | **PARTIAL**. Giữ API yêu cầu toàn đơn, thêm điều kiện 7 ngày từ mốc nhận đáng tin, đọc/chi tiết/phân trang, chống trùng, rút Chờ Duyệt và ảnh minh chứng riêng tư. | Hàng đã mở/sử dụng cần chính sách theo loại; rút sau duyệt chưa có transition chính thức; mốc legacy thiếu/sai PENDING; POS vẫn BLOCKED. |
| F50 | **PARTIAL**. Đọc đơn gốc/dòng trả/snapshot tiền hàng-phí-giảm, phân biệt giao dịch thu/hoàn dư/hoàn theo Ma_TH; quản lý duyệt/từ chối và replay, không tác động tồn/tiền. VT04 chỉ lịch sử chính mình đã nhận. | Nhận và phân loại thực tế, RETURN_IN/giá vốn, tính/ghi nghĩa vụ hoàn, xác nhận tiền hoàn và hoàn tất trả hàng. Không gọi generic kho thay hợp đồng. |

## Nguồn và phân công

Đã đọc AGENTS.md, ba Skill Backend/Frontend/Integration, ownership, coding-conventions, transaction, pending, service-contract, transport và các bàn giao [15/12](deadline-15-12-luong.md), [16/12](deadline-16-12-luong.md), [Final Fix](luong-final-fix.md). Editor lượt này: Lương theo giao việc trực tiếp cho BE/FE liên quan; Mỹ nhận UI, Định review menu/layout và Minh giữ SQL/kho/tài chính. Không gửi tin/email cho thành viên khác.

Excel `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, sheet Kế hoạch, SHA-256 `18bf412edcd2e9bc9aa6e457eac005d2805ebf5f5d242caade1446e6feaeada1`: hàng **49 giao hàng — Lương/Mỹ**, **50 yêu cầu trả — Lương/Mỹ**, **51 xử lý trả — Lương+Minh/Mỹ**. Hàng 48 là biến động kho đã làm; chỉ số hàng không phải ID F48–F50. Hàng 94 ghi kế hoạch/phân công là đề xuất; nhiệm vụ trực tiếp hiện tại cho phép tiếp tục và giới hạn SQL thuộc Minh.

Đã đọc qua connector hai tab [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m), [Activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b), modified `2026-12-11T03:47:48.785Z`, lần lượt 822/78 đoạn đúng tab. Hình nhúng chưa nghiệm thu riêng. Không thấy thời hạn khác 7 ngày trong phần text đọc được. Activity cũ cho khách xác nhận nhận và tổng quản lý xét trả; yêu cầu mới A2/C1 cho nhân viên/quản lý đúng quyền xác nhận giao, VT05 hoặc VT06 xét trả. Áp dụng quyết định mới của Lương, không sửa tài liệu nguồn/không mở khách tự xác nhận giao.

## Ma trận đúng 30 quyết định gốc A1–C10

Bảng quyết định dưới đây giữ nguyên ID, tiêu đề và nội dung của từng quyết định trong yêu cầu Lương. Trạng thái triển khai dựa source và kiểm thử: **13 IMPLEMENTED, 4 PARTIAL, 11 BLOCKED, 2 PENDING**. Không đổi ID hoặc coi xác nhận nghiệp vụ là đã hoàn thành các dependency.

| ID | Quyết định gốc | Trạng thái và bằng chứng |
|---|---|---|
| A1 | **Phương thức quản lý**. Quản lý giao hàng nội bộ. Không tích hợp API hãng vận chuyển bên ngoài. | **IMPLEMENTED**. Quản lý nội bộ, không HTTP hãng vận chuyển. |
| A2 | **Phân quyền**. VT02, VT05 đúng chi nhánh và VT06 theo quyền được cấp xác nhận kết quả giao hàng.<br><br>Không lấy chi nhánh hoặc mã nhân viên tùy ý từ request. Kiểm tra Session, bản ghi đơn và phân công nếu nghiệp vụ yêu cầu. | **IMPLEMENTED**. VT02 theo phân công/CN, VT05 CN, VT06 hệ thống; actor lấy Session. |
| A3 | **Đơn trả trước**. Được chuyển Hoàn Thành khi xác nhận khách đã nhận đủ hàng.<br><br>Tái sử dụng điều kiện tài chính tập trung đã sửa ở LR-01.<br><br>Đơn đã thanh toán đủ và có khoản thừa đang chờ hoàn riêng vẫn được tiếp tục nếu không có lý do chặn khác. | **IMPLEMENTED**. Đang Giao, đủ chứng từ xuất và điều kiện LR01, xác nhận nhận đủ; replay giữ mốc. |
| A4 | **Đơn COD**. Chỉ Hoàn Thành khi:<br><br>- Giao hàng thành công.<br>- Xác nhận đã thực thu đủ tiền.<br>- Có chứng từ/giao dịch thu tiền hợp lệ theo hợp đồng Minh.<br>- Không phát sinh ghi nhận thu tiền trùng.<br><br>Không tự tạo giao dịch Thành Công chỉ vì nhân viên nhấn xác nhận giao hàng.<br><br>Nếu thiếu hợp đồng xác nhận thu COD, giữ phần hoàn tất COD ở BLOCKED, không đánh dấu đã thanh toán giả. | **BLOCKED**. Thiếu hợp đồng Minh xác minh thực thu COD. Không tự ghi Thành Công hoặc hoàn tất COD. |
| A5 | **Thông tin giao hàng**. Lưu thời điểm, người xác nhận và thông tin vận chuyển nếu schema hỗ trợ.<br><br>Hiển thị lịch sử có nguồn dữ liệu thật. Không tạo mốc giả hoặc tự dùng trường ghi chú để thay thế trạng thái/audit chưa được thống nhất. | **PARTIAL**. Lưu Ngay_Hoan_Thanh và đọc ledger bàn giao thật; thiếu cột/audit người xác nhận giao và thông tin hãng vận chuyển. |
| A6 | **Giao thất bại và giao lại**. Ghi nhận kết quả thất bại và cho phép giao lại.<br><br>Giao lại cùng đơn đã thực xuất không được thực xuất hoặc giữ tồn thêm lần nữa.<br><br>Không tự tạo đơn mới. | **BLOCKED**. Thiếu trạng thái/chứng từ giao thất bại và giao lại. Action 409, không tái xuất. |
| A7 | **Không thể giao lại**. Chuyển sang xử lý hàng hoàn về kho.<br><br>Không sử dụng sp_huy_don_hang trước xuất để xử lý một đơn đã thực xuất.<br><br>Không tự thay đổi trạng thái Đã Hủy nếu Database và Trigger không cho phép. | **BLOCKED**. Thiếu workflow hàng hoàn về; không gọi hủy trước xuất hoặc đổi Đã Hủy. |
| A8 | **Hàng đang chuyển về**. Chưa được tăng tồn trong lúc hàng đang vận chuyển về kho.<br><br>Chỉ cập nhật tồn sau khi nhận và kiểm tra thực tế bằng hợp đồng chính thức. | **PARTIAL**. Không tăng tồn khi chưa nhận, mọi writer hàng hoàn về chặn; bước nhận thật chờ Minh. |
| A9 | **COD giao thất bại**. Nếu chưa thu tiền:<br><br>- Không tạo giao dịch thu thành công.<br>- Không tạo yêu cầu hoàn tiền giả.<br>- Chỉ xử lý hàng hoàn về kho theo nghiệp vụ hợp lệ.<br><br>Nếu đã có khoản thực thu, kiểm tra nguồn giao dịch và áp dụng hợp đồng tài chính tương ứng. | **PARTIAL**. Không tạo thu/hoàn giả với COD thất bại; hàng hoàn và đối soát khoản đã thu chờ contract. |
| A10 | **Trả trước giao thất bại**. Xử lý hàng hoàn về và ghi nhận nghĩa vụ hoàn tiền.<br><br>Không tự động chuyển tiền.<br><br>Không hoàn tiền hoặc nhập lại tồn trùng khi request lặp hoặc nhiều nhân viên xử lý đồng thời. | **BLOCKED**. Chưa có chứng từ hàng hoàn và nghĩa vụ hoàn do giao thất bại, không tự dùng hoàn dư LR01. |
| B1 | **Thời hạn**. Khách được yêu cầu trả hàng trong 7 ngày kể từ khi nhận hàng, nếu phù hợp đặc tả và chính sách nhóm.<br><br>Không sử dụng ngày tạo đơn làm mốc nhận hàng.<br><br>Kiểm tra có thời điểm giao thành công/nhận hàng đáng tin cậy hay không.<br><br>Nếu thiếu mốc hoặc đặc tả mâu thuẫn với thời hạn 7 ngày, ghi PENDING, không tự diễn giải. | **IMPLEMENTED**. 7 ngày từ Ngay_Hoan_Thanh hợp lệ, đủ ledger; biên gồm đúng hạn. Thiếu/sai mốc là PENDING. |
| B2 | **Điều kiện đơn**. Chỉ đơn chính chủ, đã hoàn thành và đủ điều kiện mới được yêu cầu trả hàng. | **IMPLEMENTED**. Chính chủ, đơn online hoàn thành, kiểm dưới khóa; chủ khác 404. |
| B3 | **Phạm vi trả**. Chỉ trả toàn bộ đơn.<br><br>Kiểm tra đủ mọi dòng SKU và số lượng gốc. Không hỗ trợ trả một phần.<br><br>Backend tự lấy dữ liệu giao dịch gốc, không tin danh sách dòng hoặc giá tiền do FE tự gửi. | **IMPLEMENTED**. Giữ API yeu-cau-tra-hang, sao toàn bộ CT_Don_Hang; không nhận items/giá client. |
| B4 | **Thông tin yêu cầu**. Lý do bắt buộc.<br><br>Hỗ trợ mô tả và hình ảnh minh chứng tùy trường hợp, nếu schema và hợp đồng lưu ảnh cho phép.<br><br>Tái sử dụng cơ chế upload ảnh hiện hành; không công khai ảnh minh chứng riêng tư của khách.<br><br>Nếu không có trường/bảng lưu ảnh trả hàng, không tự sửa Database. | **IMPLEMENTED**. reason bắt buộc gồm mô tả, tối đa 1000 ký tự; một ảnh riêng tư trong Minh_Chung qua API ảnh hiện hành. |
| B5 | **Hàng đã mở bao bì hoặc sử dụng**. Xét duyệt theo lý do, loại hàng và chính sách đổi trả đã thống nhất.<br><br>Không tự động cho phép hoặc từ chối tất cả.<br><br>Nếu chưa có chính sách cụ thể cho từng loại hàng, chuyển quản lý đánh giá, giữ những trường hợp chưa có căn cứ ở PENDING. | **PENDING**. Chưa có chính sách theo loại hàng đã mở/sử dụng. Cảnh báo quản lý, không tự suy từ lý do để duyệt/từ chối. |
| B6 | **Chống yêu cầu trùng**. Tối đa một yêu cầu đang xử lý cho mỗi đơn.<br><br>Không tạo yêu cầu mới đối với đơn đã hoàn tất trả hàng.<br><br>Kiểm tra dưới khóa thích hợp trong transaction. Không chỉ dựa vào việc ẩn nút phía FE. | **IMPLEMENTED**. Khóa đơn trước kiểm yêu cầu; cùng lý do Chờ Duyệt replay, khác lý do 409; đã xử lý/hoàn tất không tạo mới. |
| B7 | **Rút yêu cầu**. Cho phép khách rút yêu cầu khi chưa duyệt hoặc chưa tiếp nhận hàng theo trạng thái được hỗ trợ.<br><br>Không cho rút sau khi đã nhận hàng hoặc phát sinh biến động kho/tài chính cần xử lý tiếp.<br><br>Nếu yêu cầu đã duyệt nhưng chưa nhận, chỉ mở rút khi transition hiện hành hỗ trợ rõ ràng. | **PARTIAL**. Rút Chờ Duyệt khi chưa nhận/ledger/tài chính, có replay; sau duyệt BLOCKED transition. |
| B8 | **Chi nhánh nhận trả**. Trả về đúng chi nhánh đã thực hiện đơn hàng. | **IMPLEMENTED**. Chi nhánh lấy từ đơn gốc, quản lý đọc/duyệt đúng phạm vi. |
| B9 | **Trả hàng POS**. Chỉ áp dụng khi đã có giao dịch gốc hợp lệ và dùng chung được hợp đồng trả hàng.<br><br>Hiện POS hoàn tất vẫn BLOCKED, không mở action trả hàng POS. | **BLOCKED**. POS hoàn tất chưa mở; lookup trả hàng chỉ nhận Kenh_Ban Trực Tuyến. |
| B10 | **Tồn kho**. Tạo yêu cầu trả hàng không làm thay đổi tồn, giá vốn hoặc giao dịch thanh toán. | **IMPLEMENTED**. Tạo yêu cầu/ảnh không đổi tồn, giá vốn hoặc giao dịch tiền. |
| C1 | **Duyệt yêu cầu**. VT05 đúng chi nhánh hoặc VT06 toàn hệ thống.<br><br>Hỗ trợ duyệt/từ chối theo trạng thái hiện hành. | **IMPLEMENTED**. Duyệt/từ chối VT05 cùng CN hoặc VT06; lý do từ chối/người/ngày thật, replay và cạnh tranh. |
| C2 | **Tiếp nhận hàng thực tế**. Nhân viên kho đúng chi nhánh/phân công hoặc quản lý được cấp quyền.<br><br>Kiểm tra khớp yêu cầu, đơn gốc, SKU và số lượng.<br><br>Không tự mở rộng quyền nhân viên kho khi hợp đồng phân công còn thiếu. | **BLOCKED**. Thiếu hợp đồng phân công/nhận thực tế. VT04 chỉ đọc lịch sử Ma_NV_Nhan chính mình, không tự nhận phiếu. |
| C3 | **Thời điểm thay đổi tồn**. Duyệt yêu cầu chưa làm tăng tồn.<br><br>Chỉ thực hiện biến động khi kho đã nhận và kiểm tra hàng thực tế. | **IMPLEMENTED**. Duyệt chỉ đổi header, không tồn/tiền. Nhập lại phải chờ bước nhận hợp lệ ở C4. |
| C4 | **Hàng đạt yêu cầu**. Nhập lại tồn bằng Procedure RETURN_IN hoặc hợp đồng tương ứng do Minh cung cấp.<br><br>Một chứng từ nhận trả chỉ làm tăng tồn đúng một lần. | **BLOCKED**. Có sp_xac_nhan_tra_hang nhưng RETURN_IN còn mâu thuẫn giá vốn/chưa chốt contract; không CALL generic. |
| C5 | **Hàng hư hỏng hoặc hết hạn**. Không làm tăng tồn khả dụng bán hàng.<br><br>Phân loại theo tình trạng và xử lý bằng hợp đồng kho/hao hụt của Minh.<br><br>Không tự ghi hàng hỏng vào tồn bán rồi tạo phiếu hao hụt độc lập có thể gây biến động kép.<br><br>Nếu một đơn trả toàn bộ nhưng hàng nhận có nhiều tình trạng khác nhau, phải ghi nhận chính xác từng dòng. Không đồng nhất việc trả toàn bộ đơn với toàn bộ hàng đều đủ điều kiện bán lại.<br><br>Nếu thiếu hàng, sai SKU hoặc không nhận đủ đơn, không tự chốt toàn bộ yêu cầu trả hàng. | **BLOCKED**. Đọc SL_Thuc_Nhan/SL_Nhap_Lai từng dòng; chưa mở phân loại/nhận đủ/thiếu/sai SKU hay hàng hỏng. |
| C6 | **Giá vốn**. Sử dụng snapshot giá vốn giao dịch gốc và quy tắc Procedure Minh.<br><br>Không tự lấy giá bán làm giá vốn.<br><br>Không tự ghi đè giá vốn bình quân hoặc giá vốn giao dịch gốc từ PHP. | **BLOCKED**. Snapshot Gia_Von_Khi_Ban có nhưng quy tắc RETURN_IN chưa được Minh chốt; không tính hoặc ghi vốn PHP. |
| C7 | **Tính tiền hoàn**. Tính theo thực thu hợp lệ, phí giao và chính sách voucher đã duyệt.<br><br>Không dùng giá bán hiện tại để tính hoàn cho giao dịch cũ.<br><br>Đối chiếu:<br><br>- Giao dịch thanh toán gốc.<br>- Tiền hàng đã thu.<br>- Tiền phí giao đã thu.<br>- Giảm giá và voucher.<br>- Khoản hoàn toàn bộ hoặc một phần đã ghi nhận.<br>- Khoản chuyển thừa đang chờ hoàn riêng.<br><br>Không ghi nhận hai lần cùng một nghĩa vụ hoàn.<br><br>Không để việc hoàn phần dư theo LR-01 bị trộn với khoản hoàn do trả hàng.<br><br>Tổng các khoản hoàn đã thực hiện và nghĩa vụ hoàn đang chờ không được vượt khoản thực nhận hợp lệ sau khi đối chiếu đúng nguồn và mục đích. | **BLOCKED**. Chỉ đọc snapshot giá/phí/giảm, giao dịch gốc và phân biệt Ma_TH/hoàn dư; chưa tính/ghi nghĩa vụ hoàn. |
| C8 | **Phí giao hàng**. Hoàn phí giao ban đầu nếu lỗi thuộc cửa hàng.<br><br>Các trường hợp khác thực hiện theo chính sách đã duyệt.<br><br>Không tự đặt thêm mức phí hoặc công thức hoàn phí khi nguyên nhân và quy tắc tài chính chưa đủ căn cứ. | **PENDING**. Đã chốt hoàn phí nếu lỗi cửa hàng; thiếu phân loại lỗi và hợp đồng tính/lưu cho các trường hợp khác. |
| C9 | **Voucher**. Không tự động cấp lại voucher hoặc tăng lượt sử dụng.<br><br>Chờ quy tắc voucher chính thức của Minh. | **IMPLEMENTED**. Không cấp lại voucher hoặc sửa lượt; chính sách phục hồi voucher chờ Minh. |
| C10 | **Hoàn tiền và hoàn tất trả hàng**. Quản lý ghi nhận và xác nhận tiền đã hoàn thực tế theo hợp đồng Minh.<br><br>Không gọi API chi tiền payOS.<br><br>Không đánh dấu đã hoàn tiền chỉ vì yêu cầu trả hàng đã được duyệt.<br><br>Chỉ hoàn tất nghiệp vụ trả hàng khi các bước xử lý hàng và tiền cần thiết đã được thực hiện hợp lệ.<br><br>Nếu giao dịch không phát sinh khoản hoàn thì ghi nhận đúng kết quả theo hợp đồng; không tạo giao dịch hoàn giả.<br><br>Giữ nguyên chứng từ bán hàng và giao dịch Thành Công gốc. Không sửa hoặc xóa để giả lập trả hàng. | **BLOCKED**. Không có Service xác nhận thực hoàn/hoàn tất trả; không chi payOS, giữ nguyên khoản Thành Công gốc. |

## Dependency chính xác từ source

| Dependency | Đã có và giới hạn |
|---|---|
| Đơn | Don_Hang: Chờ Thanh Toán/Chờ Xử Lý/Đang Chuẩn Bị/Đang Giao/Hoàn Thành/Đã Hủy; Ngay_Hoan_Thanh nullable, Ma_CN, Ma_NV_Ho_Tro, Ma_PTG, thông tin người nhận/địa chỉ, snapshot Tien_Hang/Phi_Giao/Giam_Tien_Hang/Giam_Phi_Giao/Tong_Tien. Kenh_Ban Trực Tuyến/POS. |
| Giao hàng | Không có bảng giao hàng/bàn giao/hãng vận chuyển hoặc lịch sử giao thất bại/giao lại riêng. Phuong_Thuc_Giao là phương thức/phí, không phải chứng từ chuyến giao. ORDER_OUT trong Bien_Dong_TK là chứng từ thực xuất/bàn giao đã có. |
| Mốc nhận | Ngay_Hoan_Thanh được ghi NOW khi xác nhận khách nhận đủ; pickup cũ đã ghi khi bàn giao trực tiếp. Đơn Hoàn Thành nhưng NULL, tương lai, trước ngày tạo/ledger hoặc thiếu xuất đủ → PENDING trả hàng. Không dùng Ngay_Cap_Nhat/Ngay_Tao thay mốc nhận. Không có cột người xác nhận giao riêng; không ghi đè Ma_NV_Ho_Tro/ghi chú để giả audit. |
| Trả hàng | Tra_Hang PK Ma_TH, FK Ma_DH; Ly_Do TEXT, Minh_Chung VARCHAR(500), Ma_NV_Duyet/Ngay_Duyet/Ly_Do_Tu_Choi, Ma_NV_Nhan/Ngay_Nhan; trạng thái Chờ Duyệt/Đã Duyệt/Từ Chối/Đã Nhận Hàng/Hoàn Thành/Đã Hủy; tiền hoàn hàng/phí, tổng generated. Không có Request_Key hoặc UNIQUE active theo Ma_DH. |
| Dòng trả | CT_Tra_Hang PK(Ma_TH,Ma_CT_DH), FK kép về phiếu/đơn/dòng gốc. SL_Yeu_Cau, SL_Thuc_Nhan nullable, SL_Nhap_Lai nullable, Ly_Do, Duong_Dan_Anh, Ghi_Chu_Kiem_Tra, Tien_Hoan. CHECK nhập lại <= nhận <= yêu cầu; trigger kiểm mỗi dòng không vượt dòng mua, không tự chứng minh tổng các yêu cầu không trùng. |
| Nhận trả | Không có chứng từ nhận trả riêng ngoài Tra_Hang/CT_Tra_Hang. Routine có thể đổi Đã Nhận Hàng, nhưng chưa có phân công nhận mới/chính sách phân loại hỏng/hết hạn/phần không nhập bán và contract hoàn tiền được chốt. |
| Giá vốn | CT_Don_Hang.Gia_Von_Khi_Ban là snapshot gốc. sp_bien_dong_ton RETURN_IN đã tự đọc snapshot và tính bình quân. database/README.txt lại yêu cầu BE tính trước. Mâu thuẫn BE-STOCK-RETURN **chưa được Minh xác nhận giải quyết**, giữ BLOCKED; không tính PHP và không CALL routine trả dù thấy tên routine. |
| Tiền | Thanh_Toan có Loai_GD Thanh Toán/Đặt Cọc/Hoàn Tiền/Quyên Góp, nguồn Ma_DH/Ma_DL/Ma_QG, So_Tien >0, Ma_TT_Goc, Ma_TH, Ma_NV_Duyet, trạng thái tài chính V3, Request_Key UNIQUE và gateway/ref UNIQUE. Thiếu Service chính thức xác minh thực thu COD và tạo/duyệt/xác nhận hoàn tiền cho F50. Có cột không đồng nghĩa đủ contract. |
| Phân biệt khoản hoàn | Ma_TH xác định nguồn trả hàng; hoàn phần dư LR-01 có metadata mục đích và Ma_TT_Goc, Ma_TH NULL. DTO chỉ phân loại theo nguồn chứng minh được; legacy chưa rõ giữ chua-phan-loai. Không dùng key hoàn dư cho khoản trả hàng, không ghi nghĩa vụ mới trong F50. |
| Trigger/Event | trg_don_hang_bu chặn Đang Giao/Hoàn Thành → Đã Hủy. Trigger ledger chặn sửa/xóa. Trigger tiền giữ nội dung tài chính Thành Công bất biến, cho phép ghi chú nhưng không dùng để thay audit giao. Event hiện có không cung cấp lifecycle giao thất bại/hoàn tiền. |

### Hợp đồng PHP đang chạy

| Provider / chữ ký chính xác | Consumer và trách nhiệm |
|---|---|
| GiaoHangController: `xuLyGiaoHang(string $hanhDong, array $query, array $body): array` | don-hang.php gọi; guard VT02/05/06, scope và body; action ghi tự sở hữu RC/cùng PDO, không gọi trong transaction ngoài. |
| GiaoHangController: `dieuKienHoanThanhGiao(PDO $pdo, array $don, bool $khoa=false): array` | Trả cho_phep/trang_thai/ly_do; dùng LR-01 và kiểm xuất đủ; khoa=true chỉ trong transaction caller. Không ghi tiền/kho. |
| TraHangController: `xuLyTraHang(string $hanhDong, array $query, array $body): array` | Giữ action yeu-cau-tra-hang/duyet-tra-hang; đọc/guard, chuyển cho hàm tạo/xét hoặc trả BLOCKED. |
| TraHangController: `taoYeuCauTraHang(array $khach, string $maDH, array $body): array` | Chỉ actor VT01 đã qua guard; tự RC/lock/commit/rollback. Gọi writer tạo toàn đơn hiện có, trả chi tiết/co_lap_lai. |
| TraHangController: `xetYeuCauTraHang(array $nguoiDung, string $maTH, string $hanhDong, array $body): array` | Caller đã guard đúng role/action; tự transaction, khóa đơn trước phiếu; chỉ rút/duyệt/từ chối, không nhận hoặc hoàn tiền. |
| TraHangController: `dieuKienYeuCauTraHang(PDO $pdo, array $don): array` | Điều kiện read-only, không quyết định quyền thay caller; dựa mốc/ledger/toàn đơn/các phiếu trước và deadline MySQL. |
| DonHang Model: `ghiYeuCauTraToanDon(PDO $pdo, string $maDH, string $lyDo): string` | Writer tạo duy nhất được giữ lại; caller đã khóa đơn, đã validate điều kiện. Không begin/commit con. |
| TraHang Model: `docTaiChinhTraHang(PDO $pdo, string $maDH): array` | Chỉ đọc/phân loại theo FK/metadata, không tính tiền hoàn hoặc ghi sổ; caller kiểm scope trước. |

Đây là helper/controller đã chạy, không phải Service nhận hàng trả hoặc hoàn tiền của Minh. Các Model đọc/ghi nội bộ nhận PDO caller; khoaYeuCauTraHang chỉ gọi sau kiểm scope và khóa Don_Hang. Các chữ ký Service kho/tài chính đề xuất trong Skill chưa tự chuyển sang IMPLEMENTED.

### Routine Minh: chữ ký, điều kiện, output, quyền và lỗi

| Chữ ký chính xác | Điều kiện, output/side effect và tình trạng sử dụng |
|---|---|
| `sp_xac_nhan_tra_hang(IN p_Ma_TH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Khóa SELECT Tra_Hang JOIN Don_Hang JOIN Kho FOR UPDATE; cần Đã Duyệt, có dòng và mọi SL_Thuc_Nhan/SL_Nhap_Lai khác NULL. Cursor Ma_SKU tăng; CALL RETURN_IN khi nhập lại >0, cuối đổi Đã Nhận Hàng/Ma_NV_Nhan/Ngay_Nhan. Không OUT; lỗi SIGNAL 45000. Không tự xác nhận hoàn tiền. **BLOCKED wiring**. Routine chưa tự chứng minh nhận đủ toàn đơn, phân loại hỏng hay replay toàn nghiệp vụ. |
| `sp_bien_dong_ton(IN p_Ma_Kho VARCHAR(20), IN p_Ma_SKU VARCHAR(20), IN p_SL_Thuc_Te DECIMAL(16,3), IN p_SL_Giu_Cho DECIMAL(16,3), IN p_Loai_Bien_Dong VARCHAR(30), IN p_Ma_Chung_Tu VARCHAR(40), IN p_Ma_NV VARCHAR(20))` | Khóa Ton_Kho. RETURN_IN cần giá vốn gốc khác NULL, SL thực >0/giữ=0, dùng phiếu trả làm chứng từ, tự tính bình quân và ghi ledger. Không OUT; 45000 khi đầu vào/tồn/giá vốn không hợp lệ; UNIQUE ledger có thể lỗi lặp. Caller phải rollback toàn bộ. Không gọi generic từ BE để tự mở F50. |
| `sp_xuat_kho_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Luồng trước đã dùng, khóa đơn/kho/tồn, xuất toàn đơn online, snapshot vốn và ORDER_OUT, chuyển Đang Giao. F48 chỉ kiểm/đọc chứng từ, **không gọi lại khi giao thành công/giao lại**. |
| `sp_huy_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Chỉ nghiệp vụ hủy trước xuất cũ. Không dùng xử lý giao thất bại/hàng hoàn về; trigger/guard từ chối hủy đã xuất. |

Header routine yêu cầu caller READ COMMITTED, cùng PDO, không commit/rollback con; CALL cần closeCursor khi được nối. Source chưa có GRANT gắn role SQL theo nghiệp vụ; thử bằng root trên instance biệt lập không chứng nhận quyền DB môi trường đích. Quyền HTTP do guard Session/role/CN/chủ; Minh cần chốt quyền gọi/transaction/khóa/replay/lỗi cho writer nhận trả và tài chính trước wiring. Không tự suy thứ tự khóa vật lý của JOIN FOR UPDATE là hợp đồng đã được xác nhận.

## Vòng đời và transaction

| Luồng | Chuyển trạng thái | Mở trong đợt này |
|---|---|---|
| Thực xuất trước F48 | Đang Chuẩn Bị → Đang Giao | Kế thừa, không thay writer. Pickup cũ bàn giao → Hoàn Thành. |
| Giao trả trước | Đang Giao → Hoàn Thành | Có, sau xác nhận nhận đủ và kiểm chứng từ/tài chính. Ghi Ngay_Hoan_Thanh, không ghi lại khi replay. |
| COD/giao thất bại/giao lại/hàng hoàn | Không giả thêm ENUM | BLOCKED; không đổi Đã Hủy, không nhập khi đang về. |
| Gửi trả | Đơn Hoàn Thành → phiếu Chờ Duyệt | Có, toàn đơn trong 7 ngày từ mốc nhận hợp lệ. Đơn gốc giữ Hoàn Thành. |
| Xét yêu cầu | Chờ Duyệt → Đã Duyệt hoặc Từ Chối | Có, quản lý; duyệt không nhận hàng/nhập/chi hoàn. |
| Rút | Chờ Duyệt → Đã Hủy | Có, chính chủ và chưa phát sinh xử lý; không có Ngay_Huy nên không dựng lịch sử thời điểm rút giả. |
| Nhận/hoàn tất trả | Đã Duyệt → Đã Nhận Hàng → Hoàn Thành | Có ENUM/routine nền nhưng BLOCKED nghiệp vụ nhận/giá vốn/tiền, không tự chuyển. |

Thời hạn là `NOW() <= DATE_ADD(Ngay_Hoan_Thanh, INTERVAL 7 DAY)`, gồm đúng giây cuối; cùng session MySQL, không thay timezone toàn dự án. Mốc phải không tương lai/không trước ngày tạo hoặc ledger và có ORDER_OUT đúng mọi SKU/số lượng thực tế/giữ của kho CN. Legacy sai/thiếu → PENDING và POST 409. Xét duyệt kiểm ngày gửi nằm trong hạn, không bắt quản lý duyệt trước khi hết 7 ngày.

Controller sở hữu transaction ngắn qua helper RC đã thử ở LR-02. Tạo trả khóa actor/Khach_Hang → Don_Hang → Tra_Hang; xét/rút/ảnh khóa actor → Don_Hang → Tra_Hang; giao khóa actor → Don_Hang → tiền khi kiểm LR-01. Model nhận cùng PDO. Không giữ transaction lúc nhập UI/giải mã ảnh/HTTP ngoài. 45000/1205/1213 rollback/409 an toàn, không retry tự động.

Schema không có active-key theo đơn: các writer được mở đều khóa **cùng Don_Hang** trước kiểm/tạo/xét phiếu. Một Chờ Duyệt cùng lý do/toàn dòng replay phiếu cũ, khác lý do 409; không sửa lý do khi replay. Đã nhận/hoàn tất hoặc có số thực nhận/nhập lại/RETURN_IN/tài chính liên kết chặn rút và tạo mới. Duyệt/từ chối lặp cùng kết quả không thay người/ngày; duyệt cạnh tranh rút chỉ một transition thắng. Writer tương lai của Minh phải theo cùng khóa đơn; không coi UNIQUE(Ma_TH,Ma_DH) là UNIQUE một phiếu active mỗi đơn.

## Endpoint, JSON và HTTP status

Không thêm file entry API, vẫn **19**. [API hiện hành](../../API.md#giao-hàng-và-trả-hàng-f48f50) có bảng action. Tất cả dưới `/api/don-hang.php`, GET đọc và POST ghi có Session/CSRF; GET/HEAD ảnh theo quyền riêng.

| Action | Method / query / JSON | Response chính |
|---|---|---|
| giao-hang-danh-sach | GET page/q/status/ma_cn? | items/has_more/page, 20 dòng; status Đang Giao mặc định hoặc Hoàn Thành. |
| giao-hang-chi-tiet | GET id=DH | Đơn/items/lich_su/tai_chinh/giao_hang; ban_giao là ledger, hoan_thanh là điều kiện BE. |
| xac-nhan-giao-hang | POST id=DH, `{"da_nhan_du_hang":true}` | 200 chi tiết Hoàn Thành, Ngay_Hoan_Thanh, co_lap_lai. Không nhận actor/CN từ body. |
| giao-that-bai/giao-lai/chuyen-hang-hoan-ve | POST id=DH | 409 BLOCKED sau guard/scope, không thay tồn/tiền/trạng thái. |
| dieu-kien-tra-hang | GET id=DH | du_dieu_kien/trang_thai/ly_do/nhan_luc/han_tra_hang/yeu_cau. DTO SAN_SANG/PENDING/KHONG_HOP_LE không phải ENUM lưu. |
| yeu-cau-tra-hang | POST id=DH, `{"reason":"Lý do và mô tả"}` | 201 mới / 200 replay, chi tiết phiếu và co_lap_lai. Chỉ trường reason, trim 1–1000 ký tự. |
| danh-sach-tra-hang / chi-tiet-tra-hang | GET page/q/status hoặc id=TH | Chính chủ; danh sách phân trang, chi tiết/items/don_goc/thanh_toan/tai_chinh/lich_su/quyen và trạng thái bước hàng/tiền. |
| van-hanh-danh-sach-tra-hang / van-hanh-chi-tiet-tra-hang | GET tương tự | Scope theo bảng quyền bên dưới. |
| rut-tra-hang / duyet-tra-hang | POST id=TH, `{}` | 200 chi tiết + co_lap_lai, không có tồn/tiền mới. |
| tu-choi-tra-hang | POST id=TH, `{"reason":"Lý do từ chối"}` | 200 Từ Chối, người/ngày/lý do thật; khác kết quả hoặc trạng thái 409. |
| nhan-tra-hang / ghi-nhan-hoan-tien / xac-nhan-hoan-tien / hoan-tat-tra-hang | POST id=TH | 409 BLOCKED, không diễn giải payload nhận/giá/tiền thành giao dịch. |
| anh.php?action=tai-anh&loai=tra-hang&id=TH | POST multipart image | 200 `{Duong_Dan_Anh:"api/anh.php?ten=..."}`; một ảnh/phiếu Chờ Duyệt, kiểm lại dưới khóa. |

Ví dụ điều kiện:

```json
{"success":true,"message":"Đã kiểm tra điều kiện trả hàng.","data":{"du_dieu_kien":true,"trang_thai":"SAN_SANG","ly_do":"Được gửi yêu cầu trả toàn bộ đơn trong 7 ngày từ mốc nhận. Quản lý xét lý do và tình trạng hàng.","nhan_luc":"2026-12-18 09:00:00","han_tra_hang":"2026-12-25 09:00:00","yeu_cau":[]},"csrf_token":"<token phiên>"}
```

Chi tiết trả có `Ma_TH,Ma_DH,Ma_CN,Trang_Thai,Ly_Do,Minh_Chung,Ngay_Tao,Ma_NV_Duyet,Ngay_Duyet,Ma_NV_Nhan,Ngay_Nhan,Ly_Do_Tu_Choi,Tien_Hoan_Hang,Tien_Hoan_Phi_Giao,Tong_Tien_Hoan`; items lấy đúng CT gốc gồm Ma_CT_DH/Ma_SKU/Ten_Hang_Khi_Dat/So_Luong/Don_Gia_Khi_Dat/SL_Yeu_Cau/SL_Thuc_Nhan/SL_Nhap_Lai/Ghi_Chu_Kiem_Tra/Tien_Hoan. Tiền DECIMAL string, số lượng int, chưa nhận là null. Không trả giá vốn. Tiền hoàn 0 mặc định không chứng minh đã chốt số phải hoàn.

`thanh_toan` đọc Ma_TT/Loai_GD/Phuong_Thuc_TT/So_Tien/Trang_Thai/Thoi_Diem_TT/Ma_TT_Goc/Ma_TH và muc_dich thu-goc/hoan-phan-du/tra-hang/chua-phan-loai, không Ghi_Chu/gateway/ref bí mật. `xu_ly_hang` và `xu_ly_tien` hiện BLOCKED, không phải kết quả ghi. Lịch sử chỉ hiển thị Ngay_Tao, Ngay_Duyet, Ngay_Nhan có thật; không bịa ngày hoàn tất trả/rút.

400 cho sai field/JSON/ACK/ID/filter; 401 phiên; 403 role/CSRF/giả CN; 404 ngoài scope; 405+Allow; 409 cho điều kiện/trạng thái/dependency/45000/1205/1213. Lỗi kỹ thuật 500 rollback không lộ SQL. Không có giao dịch tiền thật trong kiểm thử.

## Quyền và giao diện

| Phần | VT01 | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|
| Giao hàng API mới | Theo dõi đơn mình qua chi tiết khách, không xác nhận | CN/phân công hiện hành | Từ chối | Từ chối | Cùng CN | Hệ thống, API có lọc ma_cn |
| Tạo/đọc/rút trả | Chính chủ, đúng điều kiện | Từ chối | Từ chối | Từ chối thao tác khách | Không thao tác thay khách | Không thao tác thay khách |
| Đọc trả/ảnh riêng | Chính chủ | Từ chối | Từ chối | Chỉ lịch sử Ma_NV_Nhan chính mình và CN | CN mình | Hệ thống, có hồ sơ NV |
| Duyệt/từ chối | Từ chối | Từ chối | Từ chối | Từ chối | CN mình | Hệ thống |
| Nhận/RETURN_IN/hoàn/hoàn tất | Từ chối | Từ chối | Từ chối | BLOCKED | BLOCKED | BLOCKED |

HTML giữ guard role/hồ sơ/CN của router. Route giao: `le-tan-giao-hang`, `quan-ly-giao-hang`, `tong-quan-ly-giao-hang`; trả: `kho-tra-hang`, `quan-ly-tra-hang`, `tong-quan-ly-tra-hang`. Chi tiết thêm `chi-tiet-` sau tiền tố, query id là DH hoặc TH. Kho chỉ lịch sử đã nhận, không tự dùng Ma_NV_Nhan làm phân công nhận mới. Không nới quyền giá vốn/hủy VT06/POS.

Khách dùng `tai-khoan-don-hang&tab=tra-hang`, chi tiết đơn giữ route cũ và thêm phần trả hàng. GiaoTra.js/TraHang.js dùng P.api, modal/CSRF hiện có, không mock giao dịch. Danh sách/filter/phân trang, lỗi/loading/empty, ảnh riêng, rút và xác nhận quản lý đều từ BE. Không đổi CSS/Design System, layout/menu thêm đúng mục nghiệp vụ, không nạp controller demo trên các route mới. Nội dung lý do escape, không render HTML từ khách; URL minh chứng chỉ render khi đúng handler ảnh nội bộ.

## File thêm và sửa trong đợt này

| Nhóm | File |
|---|---|
| BE mới | app/Controllers/GiaoHangController.php, app/Controllers/TraHangController.php, app/Models/TraHang.php |
| BE sửa | app/Controllers/DonHangController.php (điều phối giữ API cũ, chuyển phần trả sang controller nghiệp vụ), app/Models/DonHang.php (mốc nhận/kiểm xuất/đọc bàn giao/ghi hoàn thành), app/Controllers/AnhHoSoController.php (ảnh trả riêng tư), public/api/don-hang.php, public/api/anh.php |
| FE mới | app/Views/VanHanh/GiaoTra/VanHanh.php, public/js/GiaoTra.js, public/js/TraHang.js |
| FE/router sửa | public/index.php, public/js/DonHang.js, public/js/Chung.js, app/Views/layouts/KhungVanHanh.php, Components/ManagementPages.php, MenuQuanTri.php, MenuVanHanh.php |
| Test mới | scripts/kiem-thu-giao-tra.py, scripts/kiem-thu-giao-dien-giao-tra.py; tái sử dụng fixture Chrome/MySQL hiện có |
| Tài liệu | docs/API.md, docs/PhanQuyen.md, báo cáo/JSON quyết định và bằng chứng F48_F50; refs Backend service-contract/transaction/pending, FE frontend-conventions, Integration feature-map |

Ảnh tái sử dụng LuuAnh hiện có, không sửa storage/cấu hình thật. Không thêm wrapper/alias API hoặc writer tồn/giá vốn. Không sửa file nghiệp vụ Minh. Các file khác trong working tree là công việc kế thừa; manifest đợt F48–F50 (`F48_F50_luong-manifest.json`) đối chiếu hash trước/sau những file chịu ảnh hưởng, không lấy toàn working tree làm diff của lượt này.

## Kiểm thử và Postman

MySQL 8.4.11 trên loopback/datadir TEMP biệt lập, nạp 01–06 + seed 08 chính thức, event scheduler OFF. PHP 8.2.12, GD bật ở worker thử ảnh; Chrome headless 1440/390. Script kiểm datadir và cổng trước thử. Không dùng DB 3306/chung. Dữ liệu đơn/thu tiền/ảnh là fixture tổng hợp, không tài chính thực. Không bật giao dịch tiền, email thật hoặc webhook công khai.

| Bộ thử | Kết quả |
|---|---|
| F48–F50 HTTP/DB (`kiem-thu-F48_F50-luong.json`) | **51 PASSED**, suite completed: giao trả trước, dư LR-01, chứng từ/replay, role/CN/phân công, COD guard; toàn đơn/chủ/thời hạn, ảnh riêng, trùng/rút/duyệt/từ chối cạnh tranh, rollback giữa dòng, trả sau hoàn tất, tác động nhận/tiền chặn rút, phân trang, POS BLOCKED, không lộ vốn. |
| Chrome F48–F50 (`giao-dien-F48_F50-luong.json`) | **18 PASSED**, suite completed: giao nhận đủ qua modal, tạo/rút/ảnh/tracking/duyệt thật, guard bước BLOCKED, escape nội dung, mobile/menu, không exception. |
| Hồi quy LR-01–LR-06 (`kiem-thu-F48_F50-hoi-quy-LR.json`) | **55 PASSED** với cổng payOS loopback giả lập, gồm thu thiếu/đủ/thừa, webhook/hết hạn/hủy/xuất, RC thực, timeout/rollback, route VT05 và runtime. Không ghi đè báo cáo Final Fix cũ. |
| Hồi quy kho (`kiem-thu-F48_F50-hoi-quy-kho.json`) | **48 PASSED** gồm nhập/giá vốn/snapshot/hao hụt/xuất/COD/giỏ/POS báo giá BLOCKED. Không làm lại F47. |
| Kiểm kỹ thuật cuối | **14 PHP lint, 4 JavaScript syntax, 2 Python AST PASSED**; git diff --check đạt, chỉ cảnh báo LF/CRLF composer.lock kế thừa. 30/30 ID/tiêu đề/toàn bộ nội dung gốc khớp JSON/bảng, SQL khớp hash trước lượt và HEAD, index trống. |

Biên 7 ngày được gọi đúng helper PHP/SQL với clock connection fixture: 604799 giây hợp lệ, **604800 hợp lệ**, 604801 từ chối; không giả ngày tạo thành ngày nhận. HTTP kiểm mốc NULL/tương lai/chứng từ không khớp. Ca COD có dòng Thành Công fixture vẫn BLOCKED vì thiếu contract xác minh; **không** báo PASS hoàn tất COD. Ca payload nhận hàng/hoàn vượt kiểm 409 và dữ liệu không đổi; **không** báo PASS nhận trả/RETURN_IN/giá vốn/hoàn tiền. Các ca nhận đủ/thiếu/sai SKU/hỏng, nhập lại lặp và chi hoàn thực tế là **BLOCKED**, không phải nghiệp vụ đã ghi thành công.

Một lần suite Chrome dừng do phép chờ đọc vùng DOM đang dựng lại sau rút. Đã dùng phép chờ an toàn khi node tạm vắng và chạy lại toàn bộ suite đạt. JSON có completed để không nhầm lượt dừng với lượt nghiệm thu hoàn chỉnh. PHP lint/JS syntax/git diff --check kiểm đúng file chịu ảnh hưởng; kết quả kỹ thuật cuối ghi trong manifest. Gmail/Goong/payOS thật và runtime Linux **NOT TESTED**.

Chạy lại:

```powershell
python -X utf8 scripts/kiem-thu-giao-tra.py --giao-dien
python -X utf8 scripts/kiem-thu-final-fix.py --bao-cao docs/integration/kiem-thu-F48_F50-hoi-quy-LR.json
python -X utf8 scripts/kiem-thu-kho.py --bao-cao docs/integration/kiem-thu-F48_F50-hoi-quy-kho.json
```

Với `--giu-moi-truong`, JSON/cookie/session/ảnh fixture chỉ trong TEMP, phải tắt đúng process/datadir khi xong. Không đưa cookie hoặc dump DB vào repo. Các process fixture giữ để kiểm giao diện đã được tắt khi bàn giao.

Postman: trỏ base_url vào PHP nối DB thử riêng; GET xac-thuc/thong-tin-ca-nhan lấy CSRF, login đúng role và lưu token mới/cookie cùng hostname. POST JSON object, X-CSRF-Token. Đơn trả trước đã xuất: GET giao-hang-chi-tiet → POST xac-nhan-giao-hang → GET đơn khách kiểm Ngay_Hoan_Thanh/ledger không thêm. Khách GET dieu-kien-tra-hang → POST yeu-cau-tra-hang → GET chi tiết → multipart ảnh nếu cần → rút Chờ Duyệt hoặc quản lý duyệt/từ chối. Gửi lặp cùng body để kiểm co_lap_lai, đổi lý do khi active kiểm 409. Sai chủ/CN kiểm 404/403; wrong method 405+Allow; các action chặn kiểm 409 và đối chiếu sổ/tổng tiền trước/sau. Không gọi payOS payout hoặc dùng nút duyệt thay chứng từ hoàn thực tế.

## Bàn giao dependency cho Minh, Mỹ, Định

Minh cần phát hành hợp đồng cụ thể (chữ ký IN/OUT, trạng thái/điều kiện/quyền/khóa/replay/lỗi/rollback), không chỉ tên cột:

1. Xác minh thực thu COD giao tận nơi/nhận quầy, liên kết đúng nguồn và chống trùng; khi nào cho Hoàn Thành, cách đối soát thiếu/thừa.
2. Chứng từ/lifecycle giao thất bại, giao lại, hàng đang về và nhận hàng hoàn; audit người xác nhận giao và sự kiện/transport nếu cần. Không đổi đơn đã xuất thành Đã Hủy để thay nghiệp vụ.
3. Chốt **một nơi duy nhất tính giá vốn RETURN_IN** và đính chính README/routine; xác nhận hash/source. sp_xac_nhan_tra_hang phải có contract nhận đủ toàn đơn/từng dòng, hàng hỏng/hết hạn/không bán lại, thiếu/sai SKU, cùng khóa đơn và idempotency nhận. Không nhập hàng hỏng vào tồn bán rồi trừ hao hụt độc lập.
4. Hợp đồng tiền hoàn từ thực nhận/snapshot giá/phí/voucher, phân loại lỗi cửa hàng và phí giao; tổng nghĩa vụ + đã hoàn không vượt thực nhận. Phân biệt yêu cầu trả với khoản dư LR-01, liên kết Ma_TH/Ma_TT_Goc và key theo mục đích, xử lý nghĩa vụ dư đã chi/đang chờ. Chốt chứng từ người duyệt/ngày/xác nhận tiền đã hoàn và điều kiện hoàn tất hoặc không cần hoàn, không payout tự động.
5. Phân công kho nhận trả rõ ràng; transition rút sau duyệt nếu muốn mở; chính sách hàng đã mở/sử dụng theo loại; voucher có/không cấp lại. Chốt active-key/dedupe xuyên mọi writer.

Đề xuất schema để Minh đánh giá: audit người xác nhận giao và bảng sự kiện/chứng từ giao; dữ liệu phân loại hàng nhận từng dòng và phân công nhận; khóa một nghiệp vụ nhận/nguồn hoàn theo đơn/phiếu/mục đích, audit nghĩa vụ/thực hoàn. Đây là đề xuất thiết kế, **không tạo migration/cột/trigger**, không tự chốt cách lưu.

Mỹ nhận flow khách/7 ngày/ảnh/tracking và nội dung cảnh báo, không toast hoàn tiền từ duyệt. Định nhận route/menu/breadcrumb/mobile/modal và file Chung.js dùng chung. Minh nhận snapshot nguồn và các điểm chặn trên. Giữ toàn bộ BLOCKED/PENDING cũ: POS tiền mặt/payOS/giảm thủ công, phân công kho deadline trước, COD thiếu xác minh, liên kết kiểm kê–hao hụt/định giá, sửa sai chứng từ, hoàn tiền thực, hủy VT06, quyền vốn/audit và ngoại lệ offline.

`database/` trùng HEAD và hash đầu lượt; 01_Tables `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`, 04_Procedures `64296708cf672992baa239bcbe12805c32ccc2f60255228b2c7e3d81945d6ee4`. Không mở các bước còn thiếu hợp đồng. Phần đủ dependency đã triển khai và kiểm thử; dừng ở bàn giao, chưa commit/push/merge.
