# Bàn giao kho và POS — deadline 16/12 — Lương

> Tài liệu bàn giao lịch sử. Hợp đồng hiện hành theo [API PawNest](../../API.md). Các trạng thái và kết quả kiểm thử bên dưới phản ánh mốc đã ghi.

> Các script, JSON, PDF và ảnh kiểm thử nêu tại mốc này được lưu trong bản sao dự phòng ngoài repository. Số liệu nghiệm thu lịch sử được giữ nguyên.

> Cập nhật sau Final Review: bảng 56 quyết định đã thay bằng ID/nội dung gốc Lương cung cấp. LR-01 dùng chung điều kiện tài chính đủ tiền và hoàn riêng phần dư; LR-04 dùng khả dụng `<=` định mức. Route VT05, runtime và nghiệm thu sau sửa xem [Final Fix](luong-final-fix.md). Các bằng chứng deadline gốc bên dưới vẫn giữ theo mốc.

Triển khai ngày 17/12/2026 trên `BE/luong`, HEAD `910f7dd`. Working tree kế thừa toàn bộ thay đổi deadline 13–15/12. Không commit/push/merge. Không sửa `database/`, migration, Procedure, Trigger, Event, cấu hình local hoặc source nghiệp vụ của Minh. Ba Skill đã đọc: Backend 1.0.1, Frontend Final, Integration 1.0.0-rc.1.

## Phạm vi và nguồn

Excel local mới nhất tìm được: `BanGiao/PawNest_KeHoach_FE_BE_ChiTiet.xlsx`, sheet Kế hoạch, hàng 37–42, 48; ngày thực hiện 17/12, deadline 16/12 (hàng 48 là 17/12). Mỹ phụ trách FE cả sáu phân hệ. Excel giao Minh kho, chứng từ, giá vốn và tiền; Lương điều phối chuẩn bị/POS. **Yêu cầu trực tiếp của Lương trong đợt này mở rộng quyền sửa sang API/Controller/Model/Service và FE liên quan**, giữ SQL/giá vốn thuộc Minh. Lương là editor cho phần thay đổi router/layout/menu/docs trong phạm vi này. Không suy diễn Excel đã được nhóm cập nhật.

Đã đối chiếu nội dung trích xuất từ [Use Case](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.wr4c64i4sg8m) và [Activity](https://docs.google.com/document/d/1TeFTUmbgsxrG9TEeA0dgSkL8Rvi-w2nq-oHBNCCg5R0/edit?tab=t.r7h4d0uqpk3b), tài liệu Google Docs sửa lần cuối 11/12/2026. Connector trả văn bản toàn tài liệu; hình sơ đồ nhúng chưa được kiểm riêng bằng ảnh. Khác biệt: Use Case cũ có điều chuyển và trạng thái Pending/Approved; yêu cầu hiện tại không có điều chuyển, V3 dùng Nháp/Đã Duyệt. Không dùng nhãn demo “Đã Đóng Gói” để ghi đơn. Đọc lại [13/12](deadline-13-12-luong.md), [14/12](deadline-14-12-luong.md), [15/12](deadline-15-12-luong.md), hợp đồng đặt/thu/giữ/hủy đang có và sổ pending của Skill.

| Phân hệ | Triển khai thực tế | Còn thiếu |
|---|---|---|
| Tồn kho | IMPLEMENTED API/FE nội bộ: tìm tên/mã SP/SKU, CN/danh mục/tình trạng, phân trang, chi tiết, sổ kho, cảnh báo, SKU ngừng bán còn tồn. | Giá vốn không trả qua API mới; chưa có hợp đồng quyền đọc giá vốn riêng. |
| Nhập kho | IMPLEMENTED luồng V3: lập, sửa header/thêm/sửa/xóa dòng nháp, hủy, quản lý duyệt; routine tăng tồn và tính giá vốn. | Liên kết nguồn/đơn mua và cơ chế sửa sai sau duyệt PENDING, không tạo ngoài phạm vi. |
| Chuẩn bị/xuất | PARTIAL: danh sách/chi tiết, kiểm giữ/tiền, bàn giao toàn đơn, lịch sử; COD giao tận nơi không ghi thu tiền giả; nhận tại quầy đã trả trước hoàn tất cùng xuất. | Trạng thái đã chuẩn bị; phân công kho riêng; thu COD tại quầy chưa có hợp đồng. |
| Kiểm kê | PARTIAL: mở snapshot SKU/toàn kho, ghi kết quả và chênh lệch, duyệt qua routine, hủy nháp, lịch sử. | Gửi duyệt/từ chối không có trạng thái V3. |
| Hao hụt | PARTIAL: một SKU/phiếu đúng schema, tạo Chờ Duyệt, cập nhật, duyệt, từ chối, lịch sử. | Không có Nháp/Đã Hủy, liên kết kiểm kê hoặc snapshot giá trị tổn thất. |
| POS | PARTIAL: tìm hàng/tồn thật, chọn khách hoặc khách lẻ, giỏ riêng trong bộ nhớ trang, báo giá/voucher/đủ tiền/tiền thừa ở BE. | Hoàn tất tiền mặt, payOS POS và phiếu bán BLOCKED bởi hợp đồng Minh; giảm thủ công PENDING. |

## Ma trận 56 quyết định A1–F15

Bảng đã được hiệu chỉnh theo danh sách gốc đầy đủ do Lương cung cấp sau Final Review; giữ nguyên từng ID và nội dung. Bảng cũ gắn sai ID được thay thế, không đổi bằng chứng kiểm thử lịch sử bên dưới. Quyết định được xác nhận không đồng nghĩa đã triển khai. LR-04 cụ thể hóa A5 bằng `SL_Kha_Dung <= Dinh_Muc_Ton_Toi_Thieu`. [Kết quả Final Fix](luong-final-fix.md).

| ID | Quyết định gốc của Lương | Trạng thái và bằng chứng hiện hành |
|---|---|---|
| A1 | Phân công: Lương triển khai API, Controller, Model và FE liên quan; Minh quản lý Database, Procedure và giá vốn. | **IMPLEMENTED**. Lương sửa BE/FE điều phối; database/ trùng HEAD, nhập/điều chỉnh gọi routine Minh. |
| A2 | Quyền xem tồn: Nhân viên và VT05 xem kho chi nhánh mình, VT06 xem toàn hệ thống. | **IMPLEMENTED**. DieuPhoiKho::chiNhanh/phamVi; HTTP role/CN trong bộ hồi quy. |
| A3 | Tồn khả dụng: Tồn thực tế trừ tồn đang giữ, theo quy tắc Database hiện tại. | **IMPLEMENTED**. Đọc Ton_Kho.SL_Kha_Dung generated, không có nguồn tồn PHP song song. |
| A4 | Tồn kho âm: Không cho phép. | **IMPLEMENTED**. CHECK/routine chính thức; invariant, vượt tồn và rollback đã thử. |
| A5 | Cảnh báo tồn thấp: Có, dùng ngưỡng tồn tối thiểu nếu schema hỗ trợ. | **IMPLEMENTED**. LR-04 cụ thể hóa <=; API flag/filter, tổng quan và view dùng cùng quy tắc. |
| A6 | Sửa trực tiếp tồn kho: Không, mọi thay đổi phải qua nghiệp vụ và chứng từ hợp lệ. | **IMPLEMENTED**. Không mở action sửa số tồn; chỉ routine chính thức ghi biến động. |
| A7 | Lịch sử biến động kho: Có, xem theo SKU, loại nghiệp vụ, ngày và chứng từ nguồn. | **IMPLEMENTED**. kho.php phan_he=bien-dong; filter ma_sku/loai/tu_ngay/den_ngay/chung_tu. |
| A8 | Sản phẩm ngừng hoạt động còn tồn: Không bán mới; vẫn hiển thị để kiểm kê và xử lý tồn. | **IMPLEMENTED**. Tồn nội bộ giữ SKU ngừng; checkout/POS báo giá chặn bán mới, nhập thường bị chặn. |
| B1 | Quyền lập phiếu nhập: Nhân viên kho, VT05 trong chi nhánh và VT06 theo phạm vi được cấp. | **IMPLEMENTED**. tao nhap-kho kiểm VT04/05/06, Session và CN bản ghi. |
| B2 | Quyền xác nhận hoàn tất phiếu nhập: VT05 cùng chi nhánh hoặc VT06. | **IMPLEMENTED**. duyet nhap-kho kiểm quản lý; VT04 và CN khác bị 403. |
| B3 | Chứng từ nguồn: Hỗ trợ nhập trực tiếp theo chứng từ hợp lệ và liên kết chứng từ nguồn nếu schema có. | **PARTIAL**. Nhập trực tiếp lưu Nha_Cung_Cap/Ghi_Chu; liên kết nguồn PENDING vì V3 không có FK/hợp đồng. |
| B4 | Số dòng phiếu nhập: Một phiếu có nhiều dòng SKU. | **IMPLEMENTED**. 1–50 SKU duy nhất; thêm/sửa/xóa bằng tập items của phiếu Nháp. |
| B5 | Thời điểm tăng tồn: Khi xác nhận hoàn tất phiếu nhập. | **IMPLEMENTED**. Nháp chưa đổi tồn; sp_xac_nhan_nhap_kho khi duyệt, replay không tăng lần hai. |
| B6 | Phiếu chưa xác nhận: Được sửa hoặc hủy theo quyền và trạng thái. | **IMPLEMENTED**. Nháp cho cập nhật/hủy; phien và khóa header chống cập nhật cũ. |
| B7 | Phiếu đã hoàn tất nhưng nhập sai: Không sửa hoặc xóa trực tiếp, xử lý bằng chứng từ điều chỉnh được duyệt. | **PARTIAL**. Đã Duyệt bất biến; cơ chế sửa sai sau chốt PENDING hợp đồng Minh, không mở writer thay thế. |
| B8 | Giá vốn sau nhập: Sử dụng đúng phương pháp và Procedure hiện hành của Minh. | **IMPLEMENTED**. sp_xac_nhan_nhap_kho; bình quân 50000 → 52000 và rollback giá vốn đã thử. |
| B9 | Nhập SKU ngừng hoạt động: Chặn nhập thông thường, chỉ cho nghiệp vụ hoàn trả hoặc điều chỉnh hợp lệ. | **IMPLEMENTED**. Chặn cả tạo/sửa/duyệt nhập thường; không mở ngoại lệ hoàn trả ngoài hợp đồng. |
| C1 | Quyền chuẩn bị hàng: Nhân viên kho cùng chi nhánh, theo quyền và phân công. | **PARTIAL**. VT04 kiểm CN và Ma_NV_Ho_Tro; bàn giao phân công từ người tiếp nhận sang kho BLOCKED. |
| C2 | Quyền xác nhận xuất: Nhân viên kho được giao xử lý hoặc quản lý có quyền tương ứng. | **PARTIAL**. Guard VT04 phân công/VT05 CN/VT06 hệ thống đã có; chưa mở quy trình phân công kho mới. |
| C3 | Thời điểm chuẩn bị: Sau khi đơn đã được tiếp nhận và chuyển sang Đang Chuẩn Bị. | **IMPLEMENTED**. Chuẩn bị chỉ đọc Đang Chuẩn Bị; mốc đã chuẩn bị riêng BLOCKED vì thiếu trạng thái V3. |
| C4 | Thời điểm giảm tồn thực tế: Khi xác nhận thực xuất và bàn giao hàng; đồng thời xử lý phần tồn giữ tương ứng. | **IMPLEMENTED**. sp_xuat_kho_don_hang nguyên tử thực tế/giữ; xem/tiếp nhận không trừ, replay chỉ một ORDER_OUT. |
| C5 | Xuất một phần đơn hàng: Không, chỉ xuất khi đủ toàn bộ hàng của đơn. | **IMPLEMENTED**. Không nhận tập dòng/SL xuất từ client, kiểm đủ giữ và thực tế rồi CALL toàn đơn. |
| C6 | Thiếu hoặc hỏng hàng khi chuẩn bị: Chặn xuất hàng, ghi nhận sự cố và chuyển quản lý xử lý. | **PARTIAL**. 409 và cảnh báo quản lý khi thiếu/hỏng/giữ lệch; nơi lưu sự cố và workflow xử lý riêng PENDING. |
| C7 | Nhận tại cửa hàng: Thực xuất khi xác nhận bàn giao hàng trực tiếp cho khách. | **PARTIAL**. PTG03 đã trả trước xuất/hoàn tất nguyên tử; COD thiếu hợp đồng thực thu tiếp tục BLOCKED. |
| C8 | Phiếu xuất đã hoàn tất: Không sửa hoặc hủy trực tiếp; nếu sai phải xử lý nghiệp vụ điều chỉnh hoặc trả hàng. | **PARTIAL**. Đơn/ledger xuất bất biến, hủy sau xuất 409; điều chỉnh/nhận hàng trả và tài chính thực PENDING. |
| C9 | Xuất vật tư Grooming và lưu trú: Dùng hợp đồng kho chung của Minh; không tự triển khai thêm writer vật tư ngoài phạm vi được giao. | **IMPLEMENTED**. Không thêm writer dịch vụ; consumer Grooming/lưu trú giữ hợp đồng Minh và phạm vi owner. |
| D1 | Phạm vi kiểm kê: Theo chi nhánh, hỗ trợ kiểm kê toàn kho hoặc các SKU được chọn. | **IMPLEMENTED**. ma_skus tối đa 50 hoặc toan_kho tối đa 500 dòng tồn của CN. |
| D2 | Quyền tạo phiếu kiểm kê: Nhân viên kho, VT05 cùng chi nhánh hoặc VT06 theo quyền. | **IMPLEMENTED**. tao kiem-ke kiểm VT04/05/06 và CN Session/bản ghi. |
| D3 | Quyền duyệt kiểm kê: VT05 cùng chi nhánh hoặc VT06. | **IMPLEMENTED**. Duyệt quản lý có khóa chứng từ, kiểm role/CN thật. |
| D4 | Số lượng kiểm đếm thực tế: Đếm tất cả hàng còn hiện hữu vật lý, kể cả hàng giữ chưa xuất. | **IMPLEMENTED**. Snapshot SL_Ton_Thuc_Te, form hướng dẫn đếm gồm hàng giữ; không dùng khả dụng làm tồn vật lý. |
| D5 | Hiển thị tồn hệ thống khi kiểm đếm: Có, để hỗ trợ đối chiếu. | **IMPLEMENTED**. Chi tiết/form hiện SL_He_Thong, SL_Thuc_Te và chênh lệch. |
| D6 | Hoạt động trong lúc kiểm kê: Tạm chặn thay đổi tồn của SKU đang kiểm kê hoặc áp dụng cơ chế khóa/snapshot đã được Minh thống nhất. | **IMPLEMENTED**. Snapshot SL_He_Thong/Ma_BD_Cuoi chính thức; nhập và hold/release làm cũ, duyệt 409. Không giữ transaction lúc đếm. |
| D7 | Thời điểm điều chỉnh tồn do chênh lệch: Chỉ điều chỉnh sau khi được duyệt. | **IMPLEMENTED**. Ghi kết quả chưa đổi tồn; sp_xac_nhan_kiem_ke duyệt tạo AUDIT một lần. |
| D8 | Tồn thực tế thấp hơn số lượng đang giữ: Chặn điều chỉnh gây vi phạm tồn giữ; xử lý các đơn bị ảnh hưởng trước. | **IMPLEMENTED**. Routine/CHECK chặn và rollback toàn phiếu, không tự hủy đơn. |
| D9 | Ghi nhận chênh lệch thiếu hoặc thừa: Tạo chứng từ điều chỉnh hoặc hao hụt bằng Procedure chính thức, tránh ghi nhận hai lần. | **IMPLEMENTED**. Điều chỉnh AUDIT theo phiếu kiểm kê qua routine; replay không lặp. Không mở luồng chuyển tiếp hao hụt khi E5 BLOCKED. |
| E1 | Nguyên nhân hao hụt: Hư hỏng, mất mát, hết hạn và nguyên nhân khác có giải trình. | **IMPLEMENTED**. Validate bốn nguyên nhân, giải trình và lưu Ly_Do hiện có. |
| E2 | Quyền lập phiếu hao hụt: Nhân viên kho và quản lý trong phạm vi được cấp. | **IMPLEMENTED**. VT04/05/06 lập, kiểm CN và Ma_NV từ Session. |
| E3 | Quyền duyệt hao hụt: VT05 cùng chi nhánh hoặc VT06. | **IMPLEMENTED**. Duyệt/từ chối kiểm role và CN; hai quản lý không ghi lặp. |
| E4 | Thời điểm giảm tồn: Sau khi phiếu được phê duyệt và xác nhận theo nghiệp vụ. | **IMPLEMENTED**. Tạo Chờ Duyệt không trừ; sp_xac_nhan_hao_hut mới trừ, không xuống dưới giữ. |
| E5 | Hao hụt phát hiện trong kiểm kê: Liên kết với phiếu kiểm kê hoặc cơ chế chứng từ hiện hành; chỉ trừ tồn một lần. | **BLOCKED**. Thiếu liên kết/dedupe chênh lệch V3; ma_pkk bị từ chối, không mở chuyển kiểm kê sang hao hụt. |
| E6 | Giá trị tổn thất: Có lưu, dùng giá vốn và cấu trúc chứng từ hiện hành của Minh. | **BLOCKED**. V3 chưa có snapshot giá trị tổn thất và hợp đồng định giá AUDIT/WASTE; không tự ghi giá vốn bằng PHP. |
| F1 | Quyền bán POS: VT02, VT05 hoặc vai trò thu ngân được đặc tả cho phép, đúng chi nhánh. | **PARTIAL**. VT02/VT05 và VT06 được tra cứu/báo giá trong scope; giao dịch bán hoàn tất BLOCKED. |
| F2 | Xác định chi nhánh: Tự lấy chi nhánh từ Session nhân viên; VT06 chọn nếu được cấp quyền. | **IMPLEMENTED**. Báo giá lấy CN Session, chống giả CN; VT06 phải chọn một CN. |
| F3 | Khách hàng POS: Không bắt buộc xác định khách; hỗ trợ khách lẻ nếu schema cho phép hoặc chọn khách có sẵn. | **PARTIAL**. Tra mã/SĐT, chọn Ma_KH hoặc null khi báo giá; không tạo hồ sơ lẻ chung, chốt bán BLOCKED. |
| F4 | Giỏ POS: Độc lập với giỏ online của khách. | **IMPLEMENTED**. Kho.js lưu giỏ trong bộ nhớ màn; không ghi giỏ online, không giữ/trừ tồn khi sửa. |
| F5 | Phạm vi tồn được bán: Chỉ bán từ tồn khả dụng, không bán hàng đang giữ cho đơn online. | **PARTIAL**. Báo giá kiểm SKU hoạt động/tồn khả dụng thật, vượt tồn 409; writer chốt bán BLOCKED. |
| F6 | Giá bán POS: Giá bán SKU hiện hành do Backend xác định. | **IMPLEMENTED**. baoGiaPOS đọc Gia_Ban, không nhận giá client; chưa có xác nhận bán cuối. |
| F7 | Voucher POS: Có, sử dụng chung quy tắc và Procedure voucher hiện hành. | **PARTIAL**. sp_tinh_voucher chỉ báo giá, không tiêu lượt; commit voucher cùng chốt POS BLOCKED. |
| F8 | Giảm giá thủ công ngoài voucher: Cho VT05 và VT06 giảm giá. | **PENDING**. Quyền đã chốt, còn thiếu kiểu/trần/thứ tự voucher/lý do/người duyệt/cách lưu; chưa mở cho bất kỳ role. |
| F9 | Phương thức thanh toán POS: Tiền mặt và chuyển khoản QR payOS. | **BLOCKED**. Chưa có hợp đồng hoàn tất POS tiền mặt; POS payOS thiếu giữ/nhả/xuất theo kênh POS. |
| F10 | Giữ tồn khi POS chờ chuyển khoản: Giữ tồn trong 15 phút, xác nhận thanh toán rồi hoàn tất bán; giải phóng tồn sau đối soát nếu hết hạn. | **BLOCKED**. Routine order hiện chỉ online; không dùng luồng vận chuyển online để giả hoàn tất POS. |
| F11 | Thời điểm giảm tồn POS: Khi giao dịch bán hàng hoàn tất hợp lệ, trong transaction. | **BLOCKED**. Thiếu routine/atomic contract POS_OUT/tiền/voucher/giá vốn/idempotency của Minh; báo giá không trừ tồn. |
| F12 | Tính tiền thừa: Có, nhập tiền khách đưa và tính tiền thừa. | **IMPLEMENTED**. baoGiaPOS tính đủ/thiếu và Tien_Thua ở BE bằng decimal; không coi báo giá là đã thu tiền. |
| F13 | Phiếu bán hàng: Có phiếu bán hàng hoặc bản in nội bộ, chưa tích hợp hóa đơn điện tử. | **BLOCKED**. Chưa có giao dịch POS hoàn tất để phát hành phiếu; không in báo giá thành phiếu bán. |
| F14 | Hủy POS đã hoàn tất: Không hủy trực tiếp, chuyển sang nghiệp vụ trả hàng và hoàn tiền riêng. | **BLOCKED**. Chốt POS chưa mở, không có action hủy POS hoàn tất; nghiệp vụ trả/hoàn riêng tiếp tục chờ. |
| F15 | Thanh toán kết hợp: Không, mỗi đơn dùng một phương thức. | **PARTIAL**. Không mở thanh toán kết hợp; xác nhận giao dịch POS một phương thức vẫn BLOCKED cùng F9/F11. |

## Kiểm kê dependency V3 của Minh

Hash SHA-256 raw bytes: `01_Tables.sql` = `b2e532ec507c4141504a79077230b4e4b626b91d4bcba92df048d9137cfabe2f`; `04_Procedures.sql` = `64296708cf672992baa239bcbe12805c32ccc2f60255228b2c7e3d81945d6ee4`. Các file SQL còn lại ghi trong bằng chứng kiểm thử (`kiem-thu-16-12-luong.json`). File tự ghi v4 ở header routine, còn schema/seed gọi V3: nhận diện bằng hash, không tự đổi phiên bản hoặc import vào DB chung.

| Dependency | Hiện trạng chính xác và phạm vi |
|---|---|
| Kho/tồn SKU | Kho(Ma_Kho PK, Ma_CN UNIQUE, Trang_Thai); Ton_Kho PK(Ma_Kho,Ma_SKU), SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung generated, Dinh_Muc_Ton_Toi_Thieu, Gia_Von_Binh_Quan. CHECK thực tế >= giữ >= 0. |
| Nhập | Phieu_NH, CT_PNH; Nháp/Đã Duyệt/Đã Hủy. Nha_Cung_Cap là text, không có đơn mua hoặc FK chứng từ nguồn. |
| Xuất | Không có bảng phiếu xuất riêng. Don_Hang + CT_Don_Hang + Bien_Dong_TK ORDER_OUT là nguồn. |
| Kiểm kê | Phieu_Kiem_Ke Nháp/Đã Duyệt/Đã Hủy. CT_Kiem_Ke gồm SL_He_Thong, SL_Thuc_Te NOT NULL, Ma_BD_Cuoi NOT NULL, Ly_Do nullable. |
| Hao hụt | Hao_Hut_Vat_Tu: một SKU/phiếu, Chờ Duyệt/Đã Duyệt/Từ Chối; không có cột liên kết kiểm kê, trạng thái hủy hoặc snapshot giá trị tổn thất. |
| Đơn/POS | Don_Hang Kenh_Ban Trực Tuyến/POS, Ma_KH nullable cho POS, Request_Key UNIQUE; CT_Don_Hang chứa snapshot đơn giá, Gia_Von_Khi_Ban; không có bảng giỏ POS. |
| Trạng thái đơn | Chờ Thanh Toán, Chờ Xử Lý, Đang Chuẩn Bị, Đang Giao, Hoàn Thành, Đã Hủy. Không có Đã Đóng Gói/Đã Chuẩn Bị. |
| Tiền | Thanh_Toan liên kết đúng một nguồn, So_Tien > 0, Request_Key UNIQUE, gateway/ref UNIQUE, trạng thái tài chính V3; giao dịch Thành Công bất biến bởi trigger. |
| Giảm thủ công | Giam_Tien_Hang là tổng giảm đơn, không đủ phân biệt thủ công/voucher, người duyệt/lý do/giới hạn/thứ tự. Không tự suy ra hợp đồng từ cột này. |

### Chữ ký routine và lỗi

Tất cả `IN` là chữ ký source hiện hành. Các routine không trả DTO/result set nghiệp vụ, chỉ side effect; voucher có OUT. `Ma_NV` truyền mã nhân viên từ Session, không nhận actor từ body. Routine không tự kiểm HTTP role; app phải kiểm quyền, trạng thái và phạm vi. Tất cả CALL dưới transaction caller READ COMMITTED, cùng PDO, closeCursor sau CALL. SQLSTATE 45000 và deadlock/timeout/duplicate ở nghiệp vụ mới ánh xạ 409, rollback toàn bộ; không gửi SQL/message nội bộ ra client.

| Routine | Điều kiện, output/side effect và lỗi chính |
|---|---|
| `sp_bien_dong_ton(IN p_Ma_Kho VARCHAR(20), IN p_Ma_SKU VARCHAR(20), IN p_SL_Thuc_Te DECIMAL(16,3), IN p_SL_Giu_Cho DECIMAL(16,3), IN p_Loai_Bien_Dong VARCHAR(30), IN p_Ma_Chung_Tu VARCHAR(40), IN p_Ma_NV VARCHAR(20))` | Khóa dòng tồn; cập nhật có điều kiện thực tế >= giữ >= 0 và ghi ledger UNIQUE loại/nguồn/kho/SKU. RECEIPT kiểm CT_PNH và tính bình quân bằng function chính thức. Chặn biến động 0/thiếu tồn/phiếu nhập sai. Không công bố HTTP cho routine generic này. |
| `sp_xac_nhan_nhap_kho(IN p_Ma_PNH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Khóa phiếu Nháp có dòng, đổi Đã Duyệt/người/ngày; theo SKU tăng tạo dòng tồn nếu cần rồi RECEIPT. Chặn phiếu đã chốt/rỗng. App kiểm SKU hoạt động. |
| `sp_xac_nhan_kiem_ke(IN p_Ma_PKK VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Khóa phiếu Nháp, tồn từng SKU tăng; so SL_He_Thong và MAX Ma_BD_TK với Ma_BD_Cuoi; AUDIT nếu chênh khác 0; đổi Đã Duyệt. Snapshot cũ hoặc giảm dưới giữ làm rollback cả phiếu. Không thay Gia_Von_Binh_Quan cho AUDIT trong source hiện tại; chính sách định giá/audit tài chính cần Minh xác nhận riêng. |
| `sp_xac_nhan_hao_hut(IN p_Ma_HH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Khóa phiếu Chờ Duyệt, WASTE giảm thực tế, không giảm giữ; đổi Đã Duyệt/người/ngày. Chặn thiếu khả dụng hoặc phiếu sai trạng thái. Không trả giá trị tổn thất. |
| `sp_giu_cho_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Chỉ Trực Tuyến, Chờ Thanh Toán/Chờ Xử Lý, có dòng; khóa đơn/Kho, SKU tăng, ORDER_HOLD. Không có hạn 15 phút trong SP; caller quản lý Han_Thanh_Toan. Không gọi ở bước chuẩn bị. |
| `sp_huy_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Chỉ Trực Tuyến, ba trạng thái trước xuất; kiểm ORDER_HOLD từng dòng, ORDER_RELEASE rồi Đã Hủy. Hợp đồng 15/12 kiểm thanh toán trước gọi. Không dùng cho POS. |
| `sp_xuat_kho_don_hang(IN p_Ma_DH VARCHAR(20), IN p_Ma_NV VARCHAR(20))` | Chỉ Trực Tuyến, Đang Chuẩn Bị, có dòng, ORDER_HOLD khớp; snapshot Gia_Von_Khi_Ban từ tồn, ORDER_OUT giảm thực tế/giữ bằng nhau; chuyển Đang Giao. App chốt Hoàn Thành cùng transaction khi bàn giao khách PTG03. |
| `sp_kiem_tra_voucher(IN v VARCHAR(30), IN kh VARCHAR(20), IN phamvi VARCHAR(30), IN kenh VARCHAR(30), IN tien DECIMAL(15,2), IN phi DECIMAL(15,2), OUT giam DECIMAL(15,2))` | Khóa Voucher; kiểm hoạt động/thời hạn/phạm vi/tối thiểu/tổng lượt/khách. POS truyền Sản Phẩm/POS/phí 0. Khách lẻ bị chặn voucher có giới hạn theo KH. OUT tiền giảm; không tự tiêu lượt, usage đếm Don_Hang/Dat_Lich. |
| `sp_lap_hoa_don_don_hang(IN hd VARCHAR(20), IN dh VARCHAR(20))` | Có trong source, không tự ghép vào POS khi hợp đồng giá vốn/thanh toán/xuất chưa chốt. Không gọi trong phần triển khai mới. |
| Procedure bán POS, giữ/xuất POS trả trước | **BLOCKED: không có trong 04_Procedures.sql.** ENUM POS_OUT không đủ để chứng nhận giá vốn, chứng từ, thanh toán, voucher, hoàn tất và replay. |

Giá vốn bình quân nhập do `fn_tinh_gia_von_binh_quan` và RECEIPT thực hiện; PHP không tính/ghi giá vốn. Mâu thuẫn lịch sử RETURN_IN giữa README và routine giữ PENDING, không mở hoàn trả. Trigger đơn chặn hủy sau Đang Giao/Hoàn Thành; trigger Bien_Dong_TK chặn sửa/xóa; trigger tài chính bảo vệ khoản Thành Công. Hai Event hiện có chỉ dọn giỏ và kết thúc chiến dịch quyên góp, không quản lý khóa kiểm kê hay hết hạn POS. Không bật event scheduler khi thử.

## Transaction, snapshot và chống lặp

`DieuPhoiKho` sở hữu transaction ngắn cho thao tác ghi và báo giá POS, từ chối nested transaction, xác thực lại credential stamp/role/CN/NV dưới khóa. Chứng từ nhập/kiểm kê/hao hụt khóa header trước khi đọc phiên/sửa/gọi SP; SP khóa Ton_Kho theo SKU tăng. Thực xuất khóa danh tính → Don_Hang → Thanh_Toan → Kho → Ton_Kho theo SKU tăng trước CALL, giữ đúng thứ tự Kho mà JOIN trong routine đơn cũng khóa. Nhờ khóa tồn trước CALL, snapshot giá vốn trong SP không xen với nhập kho. Không HTTP bên ngoài trong transaction mới.

Mọi header mới có Ma_Phieu do client tạo, dùng PK sẵn có để chống tạo lại cùng mã. Gửi lại `tao` cùng mã trả 409, dùng GET chi tiết để xác minh; không sinh mã mới sau mất phản hồi. `phien` là hash header và dòng từ BE, bắt buộc khi sửa/duyệt/hủy/từ chối. Phiếu đã duyệt trả lại kết quả khi duyệt lặp, không CALL lần hai. Hai manager cùng duyệt được tuần tự hóa bởi khóa header. Không tự retry một CALL bị deadlock.

Kiểm kê chụp SL_Ton_Thuc_Te và Ma_BD_Cuoi trong transaction lúc mở phiếu. Trong khi người dùng nhập, không có transaction/khóa nghiệp vụ giữ mở. SL_Thuc_Te bắt buộc NOT NULL trong V3 nên khởi tạo 0, **Ly_Do NULL nghĩa là chưa ghi kết quả trong hợp đồng app này**; UI hiển thị Chưa đếm, không coi là kiểm đếm bằng 0. Ghi kết quả phải có giải trình từng dòng; duyệt từ chối mọi dòng Ly_Do NULL/rỗng. Không dùng convention này để tự tạo trạng thái phê duyệt mới. Dữ liệu nháp legacy thiếu ghi chú phải được kiểm/ghi lại trước duyệt.

Snapshot cũ không tự làm mới mốc hoặc lấy số cũ điều chỉnh tồn mới: hủy và lập phiếu khác, đếm lại. Giữ/nhả về cùng tồn thực tế vẫn đổi Ma_BD_Cuoi nên bị phát hiện. SP AUDIT/WASTE không giảm dưới giữ; app không hủy đơn để hợp thức hóa thiếu hàng. Không có endpoint chuyển hao hụt từ kiểm kê, không có hai writer cho cùng liên kết.

## API và JSON

Endpoint mới duy nhất: `/api/kho.php?phan_he=<phan_he>&action=<action>`. GET/POST và envelope `success/message/data/csrf_token`; POST JSON object <=256 KiB với cookie Session và X-CSRF-Token. API tồn công khai `/api/ton-kho.php` và helper cũ giữ nguyên.

| Phân hệ | GET | POST |
|---|---|---|
| ton-kho | kha-nang; danh-sach; chi-tiet&id=SKU&ma_cn=CN | Không có writer tồn. |
| bien-dong | danh-sach | Không có writer lịch sử. |
| nhap-kho | danh-sach; chi-tiet&id=PNH; tra-cuu-sku | tao; cap-nhat&id=PNH; huy&id=PNH; duyet&id=PNH |
| kiem-ke | danh-sach; chi-tiet&id=PKK | tao; ghi-ket-qua; duyet; huy (đều có id khi nhắm phiếu); gui-duyet/tu-choi trả 409 BLOCKED. |
| hao-hut | danh-sach; chi-tiet&id=HH | tao; cap-nhat; duyet; tu-choi; huy trả 409 BLOCKED. Tạo đồng thời là gửi Chờ Duyệt. |
| xuat-hang | danh-sach; chi-tiet&id=DH | ban-giao&id=DH |
| pos | Tra hàng qua ton-kho; khách qua API khách hiện hành | bao-gia; hoan-tat/tao-payos trả 409 BLOCKED. |

Danh sách trả `{items,has_more,page}`, 20 dòng/trang, page là chuỗi nguyên 1–9999 trong query. `ma_cn` nhân viên chỉ được trống hoặc bằng CN Session; VT06 danh sách được toàn hệ thống, lập/báo giá/chi tiết tồn phải chọn CN. Tồn hỗ trợ `q,ma_dm,tinh_trang=con-hang|het-hang|ton-thap`. Phiếu hỗ trợ `q,trang_thai`; xuất hỗ trợ q và scope phân công. Sổ kho hỗ trợ `ma_sku,chung_tu,loai,tu_ngay,den_ngay` (YYYY-MM-DD, bao gồm hết ngày cuối). Không trả giá vốn. Ngày giờ DATETIME theo cấu hình DB hiện hành; không tự công bố đã chốt múi giờ toàn dự án.

Tạo nhập (body); VT06 thêm ma_cn. Ma_Phieu client tạo 1–20 ký tự ASCII chữ/số/gạch dưới/gạch ngang:

```json
{"ma_phieu":"PNH-TEST-0001","nha_cung_cap":"Theo chứng từ nhập","ghi_chu":"Số chứng từ giấy ABC","items":[{"ma_sku":"SKU012","so_luong":"2.500","don_gia":"60000.00"}]}
```

Response 201 có `data.Ma_PNH,Ma_Kho,Ma_CN,Ma_NV_Lap,Trang_Thai:"Nháp",phien,items,lich_su`. Dòng có Ma_CT_PNH/Ma_SKU/So_Luong/Don_Gia_Nhap/Ten_SP/Ten_Phan_Loai. Sửa gửi `{phien,nha_cung_cap?,ghi_chu?,items:[...]}` thay toàn bộ tập dòng. Duyệt/hủy gửi `{"phien":"<từ GET chi tiết>"}`. Không nhận chỉnh số tồn hoặc giá vốn.

Mở kiểm kê và ghi kết quả là hai request riêng:

```json
{"ma_phieu":"PKK-TEST-0001","ma_skus":["SKU012"],"ghi_chu":"Đếm hàng cuối ca"}
```

Hoặc `{ma_phieu,toan_kho:true,ghi_chu?}`, không gửi đồng thời ma_skus. GET trả từng dòng có SL_He_Thong, SL_Thuc_Te, Ma_BD_Cuoi, Ly_Do. Ghi kết quả cho một phần hoặc toàn bộ dòng đã mở:

```json
{"phien":"<phiên hiện tại>","items":[{"ma_sku":"SKU012","so_thuc_te":"12.000","ly_do":"Đã đếm cả hàng đang giữ"}]}
```

Hao hụt mới (một SKU), sửa dùng phien, so_luong, nguyen_nhan, giai_trinh; không đổi SKU/CN của phiếu:

```json
{"ma_phieu":"HH-TEST-0001","ma_sku":"SKU012","so_luong":"0.500","nguyen_nhan":"Hư hỏng","giai_trinh":"Bao bì rách, hàng không còn sử dụng"}
```

Thực xuất: `{"ban_giao":"van-chuyen","hang_nguyen_ven":true}` hoặc ban_giao bằng `khach` cho PTG03. Thiếu/hỏng gửi false bị chặn 409. Chỉ Đang Chuẩn Bị và đủ giữ/tiền; GET trả `du_giu_ton,bat_thuong,items,lich_su`. Đã xuất hợp lệ replay trả kết quả cũ. Không ghi thu COD chỉ vì đã bàn giao shipper.

POS báo giá:

```json
{"ma_cn":"CN01","ma_kh":null,"ma_voucher":null,"items":[{"ma_sku":"SKU012","so_luong":1}],"tien_khach_dua":"200000.00"}
```

Response 200: `{Ma_CN,Ma_KH,items,Tien_Hang,Giam_Gia,Can_Thu,Tien_Thua,co_the_hoan_tat:false,trang_thai:"BLOCKED",ly_do}`. Tiền/decimal là string, số lượng POS nguyên dương, giá đọc lại BE mỗi lần báo giá. Không lưu báo giá thành giao dịch, không tiêu lượt voucher, không giữ/trừ tồn, không thay giỏ online. Request không nhận giá client hoặc giảm thủ công. Tra SĐT qua `GET /api/khach-hang.php?action=tra-cuu-sdt&phone=...`; form cho chọn đúng Ma_KH, không tạo khách lẻ chung.

400 sai kiểu/field/SL/giá/phiên JSON; 401 thiếu hoặc thu hồi phiên; 403 role/CSRF/CN; 404 không có dữ liệu; 405 kèm Allow; 409 chứng từ/snapshot/tồn/contract bị chặn; 500 lỗi kỹ thuật không công bố SQL. `phien` cũ trả 409. Không tự gửi lại request ghi khi mất mạng.

## Ma trận quyền

| Nghiệp vụ | VT01/khách vãng lai | VT02 | VT03 | VT04 | VT05 | VT06 |
|---|---|---|---|---|---|---|
| Tồn/sổ kho | Từ chối API nội bộ | CN mình | CN mình | CN mình | CN mình | Hệ thống |
| Xem/lập/sửa phiếu chưa chốt | Từ chối | Từ chối | Từ chối | CN mình | CN mình | Chọn CN |
| Duyệt nhập/kiểm kê/hao hụt | Từ chối | Từ chối | Từ chối | Từ chối | CN mình | Hệ thống |
| Hủy nhập/kiểm kê nháp | Từ chối | Từ chối | Từ chối | CN mình | CN mình | Hệ thống |
| Từ chối hao hụt chờ duyệt | Từ chối | Từ chối | Từ chối | Từ chối | CN mình | Hệ thống |
| Xem/bàn giao xuất | Từ chối | Tiếp nhận API cũ; chưa cấp API xuất | Từ chối | CN mình + đúng Ma_NV_Ho_Tro | CN mình | Hệ thống |
| POS báo giá | Từ chối | CN mình | Từ chối | Từ chối | CN mình | Chọn CN |
| Đọc giá vốn qua API mới | Từ chối | Từ chối | Từ chối | Từ chối | Chưa mở | Chưa mở |
| Giảm thủ công/chốt POS | Từ chối | Từ chối | Từ chối | Từ chối | PENDING/BLOCKED | PENDING/BLOCKED |

Đơn giá nhập trên phiếu là dữ liệu chứng từ cần cho người lập/duyệt, không đồng nghĩa được đọc Gia_Von_Binh_Quan hoặc Gia_Von_Khi_Ban.

## Service và file bàn giao

`new DieuPhoiKho(PDO $pdo, array $nguoiDung)` dùng đúng PDO của database() và actor từ Session. Public method đang chạy: `khaNang(): array`, `chiNhanh(mixed $yeuCau=null,bool $batBuoc=false): ?string`, `traCuuSKU(array $loc): array`, `danhSach(string $phanHe,array $loc): array`, `chiTiet(string $phanHe,string $ma,?string $chiNhanh=null): array`, `tao(string $phanHe,array $duLieu): array`, `capNhat(string $phanHe,string $ma,string $hanhDong,array $duLieu): array`, `xuat(string $ma,array $duLieu): array`, `baoGiaPOS(array $duLieu): array`. Entry Controller: `xuLyKho(string $phanHe,string $hanhDong,array $query,array $duLieu): array`.

| Nhóm | Thêm/sửa trong đợt này |
|---|---|
| BE thêm | app/Models/VanHanhKho.php; app/Services/DieuPhoiKho.php; app/Controllers/KhoController.php; public/api/kho.php |
| BE tái dùng, không sửa | TonKho.php, ChiNhanh.php, DonHang.php, ThanhToanDonHang.php, Core XacThuc và helper đặt/thu/hủy trước đó. |
| CLI sửa | scripts/doi-soat-payos.php thêm điều kiện kênh Trực Tuyến. |
| FE thêm | app/Views/VanHanh/Kho/VanHanh.php |
| FE/router sửa | public/js/Kho.js; public/index.php; app/Views/layouts/KhungVanHanh.php; app/Views/VanHanh/Portal.php; app/Views/VanHanh/POS/DanhSach.php; app/Views/Components/MenuQuanTri.php, MenuVanHanh.php |
| Kiểm thử thêm | scripts/kiem-thu-kho.py; scripts/kiem-thu-giao-dien-kho.py; docs/integration/kiem-thu-16-12-luong.json; docs/integration/giao-dien-16-12-luong.json |
| Tài liệu | Bản này; docs/API.md; docs/PhanQuyen.md; references service-contract, pending-decisions, frontend-conventions, feature-map, transaction. |

Màn runtime: warehouse-inventory/products/inbound/outbound/stocktake/movements/orders; branch-approvals; le-tan-pos; route mới le-tan-ton-kho, care-ton-kho, branch-kho, system-kho, branch-pos, system-pos. Giữ shell/sidebar, CSS/token/component/modal hiện có; không thay stylesheet/Design System. Các màn này dùng Kho.js và API thật trong phiên thật, không chạy AdminConsole/LeTan mock. Preview vẫn tách theo chế độ demo sẵn có. Không thay bộ thu ngân dịch vụ/Grooming/lưu trú.

## Kiểm thử và Postman

Môi trường: mysqld 8.4.11 mới trên loopback/cổng ngẫu nhiên, schema paw_nest chỉ trong instance tạm, nạp 01/02/03/04/05/06/08 chính thức; **không chạy 00**, scheduler OFF. Hai PHP server và tài khoản fixture khác nhau cho tranh chấp. Đổi hash mật khẩu và thêm SKU/chứng từ chỉ trong fixture. Ca rollback dùng trigger fault-injection chỉ trong DB thử, không sửa SQL source. Báo cáo JSON ghi HEAD + hash source và SQL, từng nhóm ca có PASSED/FAILED.

Kết quả cuối: **48 nhóm ca HTTP/DB PASSED, 16 ca giao diện PASSED**. PHP lint 12 file ảnh hưởng, Node syntax Kho.js, Python syntax hai script thử và git diff --check đạt. Hash source trong hai báo cáo khớp working tree cuối; `database/` không có diff. Các kết quả chỉ áp dụng fixture và phạm vi ca dưới đây.

Đã kiểm HTTP các nhóm quyền của sáu role, CN giả và chứng từ CN khác, method/CSRF/JSON, phiếu nhập nháp/cập nhật/hủy/giá âm/SL sai/SKU ngừng, giá vốn 50.000 → 52.000 khi nhập 2,5 vào 10 hàng với giá 60.000, duyệt lặp, hai quản lý cùng phiếu, hai phiếu cùng SKU, rollback sau SKU đầu; kiểm kê thiếu/thừa/không lệch/toàn kho/chưa đếm/dưới giữ/snapshot sau nhập và sau hold-release; hao hụt nháp nghiệp vụ/duyệt/từ chối/vượt khả dụng/chặn liên kết; POS báo giá/voucher/tiền thiếu/thừa/vượt tồn/tách giỏ/chặn hoàn tất; tiếp nhận, xuất lặp, thiếu/hỏng, phạm vi phân công, hủy sau xuất, COD tại quầy chưa có thu, nhận tại quầy trả trước; hủy/xuất đồng thời, kiểm kê/nhập và kiểm kê/hao hụt qua hai worker. Hồi quy giỏ/checkout COD/replay/hủy chính chủ; online payOS khi tắt cấu hình trả 503.

Chrome headless: tồn/tìm SKU desktop, Tab trong modal, tạo phiếu nhập, VT05 duyệt qua modal, mở snapshot và ghi kết quả kiểm kê, tạo hao hụt chờ duyệt, bàn giao toàn đơn, POS báo giá/hiện blocker, mobile 390px không tràn trang, không ngoại lệ JS. Nhãn cột mobile dùng data-label theo CSS sẵn có. Bằng chứng HTTP/DB (`kiem-thu-16-12-luong.json`) · Bằng chứng giao diện (`giao-dien-16-12-luong.json`).

Các ca POS thực thu, tranh SKU cuối POS/online, webhook POS lặp/expiry/thu muộn, kiểm kê/POS: **BLOCKED**, vì không mở writer POS. Hồi quy toàn bộ webhook payOS online giả lập ngày 15/12: **NOT TESTED lại trong đợt này**, không tái sử dụng PASS lịch sử làm kết quả mới. Goong thật/payOS thật/webhook công khai: **NOT TESTED**, không giao dịch tiền thật. Chưa tuyên bố đã review mọi tổ hợp màn/role/responsive/bàn phím với Mỹ/Định.

Chạy lại tự động: `python scripts/kiem-thu-kho.py --bao-cao <file-bao-cao.json>` (requests; mysql/mysqld/PHP trong PATH). Muốn giữ fixture cho Chrome thêm `--giu-moi-truong`; script in đường dẫn temp/moi-truong.json. Chạy `python scripts/kiem-thu-giao-dien-kho.py <temp>/moi-truong.json` (websocket-client, Chrome local). File môi trường chứa cookie fixture chỉ để trong temp, không đưa vào repo. Mặc định tiến trình do script tạo được tắt cuối ca; khi giữ fixture, người chạy phải tắt đúng các process/cổng fixture sau test.

Postman trên **DB biệt lập**:

1. GET xac-thuc.php?action=thong-tin-ca-nhan lấy cookie và csrf_token kể cả 401. POST dang-nhap với identifier/password fixture, cập nhật token mới. Giữ cùng host/cookie, gửi X-CSRF-Token cho mọi POST.
2. VT04 đọc kha-nang/tồn/sổ kho; lập nhập với mã cố định; GET chi tiết lưu phien. Dùng VT05 cùng CN duyệt; gửi lại duyệt kiểm tồn/ledger không đổi. Sửa/tạo lại mã cũ xác minh 409 và GET dữ liệu thật.
3. Mở kiểm kê trước khi đếm; lưu kết quả/giải trình từng SKU bằng phien mới, duyệt. Thử có nhập/hold sau mốc thì 409; thiếu dưới giữ phải rollback và đơn không bị hủy.
4. Lập hao hụt độc lập, VT05 duyệt/từ chối; thử vượt khả dụng và field ma_pkk. Không chọn luồng hủy hao hụt hoặc gửi duyệt kiểm kê khi chưa có schema.
5. Tiếp nhận online qua API 15/12, GET danh sách/chi tiết xuất, xác nhận đúng ban_giao và hàng nguyên vẹn. Thử hủy cùng lúc ở phiên khác; kiểm chỉ có ORDER_OUT hoặc ORDER_RELEASE.
6. VT02 POS bao-gia, thử tiền thiếu/thừa/voucher/khách lẻ/vượt tồn. hoan-tat/tao-payos phải trả 409, không có đơn/thanh toán/biến động mới; không dùng phản hồi báo giá làm phiếu bán.

## Dependency cần Minh cung cấp và đề xuất schema

Không gửi tin nhắn thay Lương; danh sách sau là yêu cầu bàn giao cụ thể để Minh xử lý:

1. **POS tiền mặt:** routine/Service contract hoàn tất gồm chữ ký IN/OUT, caller transaction, khóa Kho/Ton_Kho và thứ tự, snapshot giá vốn, voucher/phân bổ, Don_Hang/Thanh_Toan/bill, cách xác minh replay cùng payload, lỗi và rollback. Xác nhận liệu có cho orchestration gọi generic POS_OUT; không mặc định đó là hợp đồng đã duyệt.
2. **POS payOS:** giữ/nhả/xuất cho Kenh_Ban POS, TTL 15 phút, loại giao dịch đối soát và idempotency, xử lý tiền đã nhận nhưng xuất thất bại/thiếu/thừa/muộn; không gọi procedure online với POS.
3. **Giảm thủ công:** amount/percent, trần, thứ tự với voucher, lý do/người duyệt, cách snapshot vào đơn/dòng. Đề xuất cột/bảng audit do Minh thiết kế, không tận dụng tổng giảm để trộn hai nguồn không phân biệt.
4. **Phân công kho và trạng thái chuẩn bị:** owner kho tách khỏi Ma_NV_Ho_Tro lễ tân, role/action chuyển giao, audit và trạng thái đã chuẩn bị nếu cần. Không ghi đè người tiếp nhận cũ.
5. **COD nhận tại quầy:** API/Service xác nhận đủ thực thu, actor thu, chứng từ/ref và replay cùng bước bàn giao. Hiện chỉ nhận giao dịch đủ tiền đã có, không tạo giả thực thu.
6. **Kiểm kê/hao hụt:** enum và transition gửi duyệt/từ chối/hủy; liên kết unique kiểm kê–hao hụt để một chênh lệch chỉ có một writer; snapshot giá vốn/giá trị tổn thất và định giá AUDIT (source hiện giữ giá vốn cũ). Nếu muốn trường đếm riêng thay Ly_Do NULL, cần cột Da_Kiem_Dem/nullable SL_Thuc_Te và routine validate tương ứng do Minh cung cấp.
7. **Nhập:** nếu cần FK chứng từ/đơn mua, cơ chế điều chỉnh sai sau duyệt và quyền ngoại lệ SKU ngừng; không tự xây nhà cung cấp/đơn mua.

Đây là đề xuất/PENDING, không phải migration đã viết hoặc schema đã được Minh chấp thuận. Luồng nhập/kiểm kê/hao hụt hiện dùng routine source chính thức; nghiệm thu giá vốn và tài chính trên máy Minh vẫn cần đối chiếu.

## Bàn giao Mỹ và Định

Mỹ review sáu màn, data-label/table mobile, empty/error/loading, giữ input và thông báo blocker, nội dung form chứng từ thực tế. Dùng GET kha-nang và DTO BE, giữ Ma_Phieu khi thử lại; đừng bật nút POS/giảm thủ công/đã chuẩn bị theo nhãn demo. Giỏ POS chỉ là bản đang thao tác; tải lại trang sẽ mất giỏ, chưa có persistence POS được chốt.

Định review shell/menu theo role và các route mới, giữ luồng thu ngân dịch vụ/chăm sóc/lưu trú riêng; tái sử dụng tra cứu SĐT hiện có. Không dùng luồng POS này để thay writer vật tư hoặc tài chính của Minh. Nhận lại các blocker từ Minh bằng chữ ký cụ thể trước khi nối bước ghi. Các API deadline cũ và quyền hủy VT06 chưa được mở rộng trong đợt này.
