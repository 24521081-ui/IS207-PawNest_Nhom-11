# Đối chiếu ảnh sản phẩm VT01

[Manifest 30 dòng và 60 ảnh tham chiếu](VT01_PRODUCT_ASSET_REFERENCES.csv). Mỗi dòng giữ URL nguồn A/B và tên biến thể nguồn nếu có. Quyền của bộ ảnh chưa xác nhận. Ảnh và mã nguồn tham chiếu chưa được nhập vào PawNest.

- MySQL QA từ seed dự án có 24 sản phẩm và 44 SKU. 20 sản phẩm bán online tương ứng 40 SKU. Các dòng vật tư xuất hiện trong dữ liệu kiểm kê nhưng không thuộc catalog.
- Chưa có cặp mã PawNest và quy cách bao bì chắc chắn cho 30 ứng viên. Cùng thương hiệu hoặc cùng loại sản phẩm không đủ để khớp. Ví dụ, ảnh SmartHeart là pa-tê 400 g hoặc 130 g, khác hạt khô 800 g và 2 kg của SP03. Ảnh cát Cature/Aatas không chứng minh là SKU tiêu chuẩn/lớn của SP09.
- Trên dữ liệu QA hiện tại, 20/20 sản phẩm bán online có minh họa. Số ảnh bao bì xác nhận ở cấp sản phẩm là 0, số ảnh gắn SKU là 0, số ảnh phụ đã có quyền dùng là 0, số sản phẩm mới nhập là 0/30.
- Ảnh dự phòng giữ khung 1:1 bằng CSS và không làm biến dạng hình gốc. 18 file từ gói khôi phục khớp SHA256 với repo. [Nguồn ảnh hiển thị](IMAGE_SOURCES.md).
- Đề xuất nhập sau duyệt. Lương xác nhận mã `Ma_SP`, `Ma_DM_SP`, `Loai_SP` và từng `Ma_SKU`, `Ten_Phan_Loai`, `Gia_Ban`. Minh đối chiếu phạm vi chi nhánh, kho và nguồn tạo tồn của từng SKU. Định/Mỹ kiểm đúng tên, ảnh và giấy phép. Dùng thao tác BE hiện hành và đối chiếu mã trước/sau. Chỉ nhập trong QA khi có dữ liệu chuẩn, mỗi bản ghi dùng mã PawNest và chạy lại không sinh bản trùng. Danh sách bên ngoài không cung cấp giá bán hoặc tồn cho PawNest.
- Để có ảnh phụ đúng góc cùng một SKU, cần hợp đồng gallery từ BE. Source hiện dùng ảnh hợp lệ của các biến thể cùng Ma_SP đã có trong dữ liệu để xem trước trên thẻ. Hành động xem ảnh không thay mã SKU hoặc giá.
