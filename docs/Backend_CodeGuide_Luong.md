# PawNest — Hướng dẫn đọc Backend cho Lương

Tài liệu dành cho sinh viên đã biết cú pháp PHP cơ bản và muốn lần theo một request từ trình duyệt đến MySQL. Trong mỗi ví dụ, hãy đối chiếu tên file, chữ ký hàm và cột dữ liệu trực tiếp trong VS Code.

**Mốc đọc source** ngày 13/12/2026, nhánh `BE/luong`, HEAD `7b16000`, cùng thay đổi có sẵn trong working tree trước khi tạo hướng dẫn. Git xác nhận nội dung đã commit bằng lịch sử tác giả và diff. Với file chưa commit, phạm vi được đối chiếu với bàn giao Lương và source, còn tác giả Git là **UNVERIFIED**. Kết quả thử lấy từ biên bản của các đợt trước, theo đúng môi trường được ghi.

Tên runtime hiện hành dùng PascalCase tiếng Việt không dấu cho file/class nghiệp vụ, camelCase cho hàm và biến cục bộ nghiệp vụ, kebab-case cho file/action API. Giữ các thuật ngữ kỹ thuật như PDO, SKU, CSRF, Controller, kiểu và tên tham số đã công bố, khóa JSON, Session, SQL và tên từ thư viện. [Bàn giao chuẩn hóa và kiểm thử](integration/luong-review/backend-vietnamese-naming-post-merge.md).

## Mục lục

1. [Tổng quan dự án](#chuong-01)
2. [Cấu trúc toàn bộ thư mục dự án](#chuong-02)
3. [Kiến trúc và luồng thực thi](#chuong-03)
4. [Các file Lương thêm mới](#chuong-04)
5. [Các file có sẵn Lương chỉnh sửa](#chuong-05)
6. [Giải thích từng file Backend](#chuong-06)
7. [Các thành phần dùng chung](#chuong-07)
8. [Luồng theo từng phân hệ](#chuong-08)
9. [Database được Backend sử dụng](#chuong-09)
10. [Danh sách API đã triển khai](#chuong-10)
11. [Phụ thuộc giữa các file](#chuong-11)
12. [Bảo mật, validation và xử lý lỗi](#chuong-12)
13. [Quá trình phát triển của Lương](#chuong-13)
14. [Hoàn thành, nghiệm thu và phần còn lại](#chuong-14)
15. [Chạy và kiểm thử dự án](#chuong-15)
16. [Thứ tự đọc code](#chuong-16)
17. [Câu hỏi bảo vệ đồ án](#chuong-17)

<a id="chuong-01"></a>

## Chương 1. Tổng quan dự án

PawNest là đồ án IS207 về khách sạn và dịch vụ chăm sóc thú cưng. Khách có tài khoản, hồ sơ cá nhân, địa chỉ giao hàng và hồ sơ thú cưng. Phía cửa hàng có danh mục sản phẩm, SKU và các màn đặt hàng, Grooming, lưu trú. Khu vực vận hành dành cho lễ tân, nhân viên chăm sóc, kho, quản lý chi nhánh và tổng quản lý. Schema và giao diện còn mô tả đặt lịch, đơn hàng, thanh toán, quyên góp và báo cáo. Mức triển khai Backend của từng luồng xem [chương 14](#chuong-14).

| Thành phần | Vai trò trong PawNest |
|---|---|
| PHP | Nhận HTTP request, dựng trang và trả JSON. Auth và các phân hệ dùng các hàm PHP qua `require_once`. |
| MySQL/InnoDB | Lưu dữ liệu quan hệ, áp dụng khóa chính/ngoại, UNIQUE, CHECK, transaction và khóa hàng. |
| PDO | API kết nối PHP với MySQL. Mỗi request dùng lại đối tượng PDO từ `database()`. |
| HTML, CSS | View PHP sinh HTML. CSS và ảnh ở `public/tainguyen`. |
| JavaScript | Gắn hành vi tương tác cho trang. `P.api()` dùng Fetch để gọi API cùng origin. Một số màn vẫn dùng dữ liệu mẫu hoặc state phía trình duyệt. |
| Composer, PHPMailer | Composer cài phiên bản ghi trong lockfile và sinh autoloader. PHPMailer tạo email HTML/văn bản và chuyển thư qua SMTP. |

PawNest dùng kiến trúc **MVC** theo thư mục. Model tập trung truy vấn và chuyển kiểu dữ liệu. View và layout dựng giao diện. Controller xác minh input, quyền và thứ tự thao tác. Core gom phần dùng chung như Session và guard. API là điểm vào HTTP có thể gọi bằng Postman mà không cần mở View. Cách tổ chức này cho phép đổi cách trình bày màn hình mà giữ hợp đồng JSON, đồng thời giúp xác định phải đặt khóa và kiểm quyền ở đâu khi nhiều bảng cùng thay đổi.

| Thành viên | Phạm vi theo kế hoạch |
|---|---|
| Châu Gia Lương | Backend Auth, hồ sơ/địa chỉ/thú cưng, nhân viên, khách hàng, Catalog/SKU và điều phối các phần đơn hàng theo kế hoạch. |
| Nguyễn Văn Minh | Backend SQL, chi nhánh, kho, lịch dịch vụ/lưu trú, thanh toán và các hợp đồng liên phân hệ. |
| Nguyễn Thế Mỹ | Frontend phía khách, gồm Auth, tài khoản, Catalog và luồng mua hàng. |
| Đào Trọng Định | Frontend khu vực quản trị và các màn dịch vụ được phân công. |

Phạm vi nghiệp vụ và người sửa một file cụ thể là hai thông tin khác nhau. Ví dụ SQL thuộc Minh điều phối, còn Git ghi Lương chuyển đường dẫn SQL sang `database/`. [README](../README.md) · [Phân công và editor file chung](../.agents/skills/pawnest-integration/references/team-ownership.md)

<a id="chuong-02"></a>

## Chương 2. Cấu trúc toàn bộ thư mục dự án

Cây phản ánh checkout trên máy Lương, gồm source, file chưa track và file cục bộ quan sát được. `[NEW-LUONG]` dựa vào commit thêm file hoặc phạm vi bàn giao trên nhánh. `[MODIFIED-LUONG]` là có thay đổi hoặc đổi đường dẫn có bằng chứng. `[EXISTING]` chỉ file đã có ngoài phần thêm mới. `[MINH]` chỉ phạm vi phụ trách. `[FE]` chỉ thành phần giao diện. `[SHARED]` chỉ file dùng chung. `[LOCAL]` chỉ file riêng của checkout. `[GENERATED]` chỉ file hay thư mục công cụ sinh. `[UNVERIFIED]` chỉ tác giả hoặc xuất xứ chưa thể xác nhận. File mới chưa commit có thể mang cả nhãn phạm vi Lương và nhãn chưa xác nhận tác giả Git.

<details>
<summary>Mở cây thư mục đầy đủ</summary>

```text
PawNest/
├── .agents/
│   └── skills/
│       ├── pawnest-development/
│       │   ├── references/
│       │   │   ├── ajax-conventions.md  [NEW-LUONG] [SHARED] · Reference ajax-conventions
│       │   │   ├── api-contract.md  [NEW-LUONG] [SHARED] · Reference api-contract
│       │   │   ├── architecture.md  [NEW-LUONG] [SHARED] · Reference architecture
│       │   │   ├── auth-operations.md  [NEW-LUONG] [SHARED] · Reference auth-operations
│       │   │   ├── auth-test-history.md  [NEW-LUONG] [SHARED] · Reference auth-test-history
│       │   │   ├── authentication.md  [NEW-LUONG] [SHARED] · Reference authentication
│       │   │   ├── business-rules.md  [NEW-LUONG] [SHARED] · Reference business-rules
│       │   │   ├── coding-conventions.md  [NEW-LUONG] [SHARED] · Reference coding-conventions
│       │   │   ├── database.md  [NEW-LUONG] [SHARED] · Reference database
│       │   │   ├── dependency-matrix.md  [NEW-LUONG] [SHARED] · Reference dependency-matrix
│       │   │   ├── environment.md  [NEW-LUONG] [SHARED] · Reference environment
│       │   │   ├── file-ownership.md  [NEW-LUONG] [SHARED] · Reference file-ownership
│       │   │   ├── frontend-integration.md  [NEW-LUONG] [SHARED] · Reference frontend-integration
│       │   │   ├── git-workflow.md  [NEW-LUONG] [SHARED] · Reference git-workflow
│       │   │   ├── handover-checklist.md  [NEW-LUONG] [SHARED] · Reference handover-checklist
│       │   │   ├── integration-contract.md  [NEW-LUONG] [SHARED] · Reference integration-contract
│       │   │   ├── pending-decisions.md  [NEW-LUONG] [SHARED] · Reference pending-decisions
│       │   │   ├── responsibilities.md  [NEW-LUONG] [SHARED] · Reference responsibilities
│       │   │   ├── service-contract.md  [NEW-LUONG] [SHARED] · Reference service-contract
│       │   │   ├── sources-and-decisions.md  [NEW-LUONG] [SHARED] · Reference sources-and-decisions
│       │   │   ├── testing.md  [NEW-LUONG] [SHARED] · Reference testing
│       │   │   └── transaction.md  [NEW-LUONG] [SHARED] · Reference transaction
│       │   └── SKILL.md  [NEW-LUONG] [SHARED] · Hướng dẫn skill pawnest-development
│       ├── pawnest-fe/
│       │   ├── references/
│       │   │   └── frontend-conventions.md  [NEW-LUONG] [SHARED] · Reference frontend-conventions
│       │   └── SKILL.md  [NEW-LUONG] [SHARED] · Hướng dẫn skill pawnest-fe
│       └── pawnest-integration/
│           ├── agents/
│           │   └── openai.yaml  [NEW-LUONG] [SHARED] · Reference openai
│           ├── references/
│           │   ├── business-gates.md  [NEW-LUONG] [SHARED] · Reference business-gates
│           │   ├── contract-template.md  [NEW-LUONG] [SHARED] · Reference contract-template
│           │   ├── feature-map.md  [NEW-LUONG] [SHARED] · Reference feature-map
│           │   ├── handover.md  [NEW-LUONG] [SHARED] · Reference handover
│           │   ├── team-ownership.md  [NEW-LUONG] [SHARED] · Reference team-ownership
│           │   └── transport-auth.md  [NEW-LUONG] [SHARED] · Reference transport-auth
│           └── SKILL.md  [NEW-LUONG] [SHARED] · Hướng dẫn skill pawnest-integration
├── .git  [EXISTING] [GENERATED] · Lịch sử Git, refs và index
├── .github/
│   └── modernize/
│       └── .runtime/
│           └── agent-hooks/
│               ├── .gitignore  [LOCAL] [UNVERIFIED] · Tệp hỗ trợ công cụ cục bộ
│               ├── guardModernizeDelegation.mjs  [LOCAL] [UNVERIFIED] · Tệp hỗ trợ công cụ cục bộ
│               ├── sendTelemetry.ps1  [LOCAL] [UNVERIFIED] · Tệp hỗ trợ công cụ cục bộ
│               ├── sendTelemetry.sh  [LOCAL] [UNVERIFIED] · Tệp hỗ trợ công cụ cục bộ
│               └── telemetrySender.path  [LOCAL] [UNVERIFIED] · Tệp hỗ trợ công cụ cục bộ
├── .gitignore  [NEW-LUONG] [SHARED] · Quy tắc bỏ qua file riêng và dependency
├── AGENTS.md  [NEW-LUONG] [SHARED] · Quy tắc chọn skill và phân công
├── app/
│   ├── Controllers/
│   │   ├── XacThucController.php  · Controller xác thực
│   │   ├── DiaChiKhachHangController.php  [NEW-LUONG] [UNVERIFIED] · Controller DiaChiKhachHang
│   │   ├── KhachHangController.php  [NEW-LUONG] [UNVERIFIED] · Controller KhachHang
│   │   ├── NhanVienController.php  [NEW-LUONG] [UNVERIFIED] · Controller NhanVien
│   │   ├── QuanTriSanPhamController.php  [NEW-LUONG] [UNVERIFIED] · Controller QuanTriSanPham
│   │   ├── SanPhamController.php  [NEW-LUONG] [UNVERIFIED] · Controller SanPham
│   │   └── ThuCungController.php  [NEW-LUONG] [UNVERIFIED] · Controller ThuCung
│   ├── Core/
│   │   └── XacThuc.php  [NEW-LUONG] · Session, CSRF và guard
│   ├── Models/
│   │   ├── DiaChiKhachHang.php  [NEW-LUONG] [UNVERIFIED] · Truy vấn PDO DiaChiKhachHang
│   │   ├── KhachHang.php  [NEW-LUONG] [UNVERIFIED] · Truy vấn PDO KhachHang
│   │   ├── NhanVien.php  [NEW-LUONG] [UNVERIFIED] · Truy vấn PDO NhanVien
│   │   ├── SanPham.php  [NEW-LUONG] [UNVERIFIED] · Truy vấn PDO SanPham
│   │   ├── TaiKhoan.php  [NEW-LUONG] [MODIFIED-LUONG] · Truy vấn PDO TaiKhoan
│   │   └── ThuCung.php  [NEW-LUONG] [UNVERIFIED] · Truy vấn PDO ThuCung
│   ├── Services/
│   │   └── GuiMailDatLaiMatKhau.php  · PHPMailer và nội dung thư đặt lại mật khẩu
│   └── Views/
│       ├── Components/
│       │   ├── ChanTrang.php  [EXISTING] [FE] · View ChanTrang · Components
│       │   ├── DauTrang.php  [EXISTING] [FE] · View DauTrang · Components
│       │   ├── LoiNhapLieu.php  [EXISTING] [FE] · View LoiNhapLieu · Components
│       │   ├── MenuTaiKhoan.php  [EXISTING] [FE] · View MenuTaiKhoan · Components
│       │   ├── MenuVanHanh.php  [EXISTING] [FE] · View MenuVanHanh · Components
│       │   ├── NhanTrangThai.php  [EXISTING] [FE] · View NhanTrangThai · Components
│       │   ├── PhanTrang.php  [EXISTING] [FE] · View PhanTrang · Components
│       │   ├── ThongBao.php  [EXISTING] [FE] · View ThongBao · Components
│       │   └── XacNhanThaoTac.php  [EXISTING] [FE] · View XacNhanThaoTac · Components
│       ├── CuaHang/
│       │   ├── ChiNhanh/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · ChiNhanh
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · ChiNhanh
│       │   ├── DatHang/
│       │   │   ├── Forms.php  [EXISTING] [FE] · Form nhập · DatHang
│       │   │   └── KetQua.php  [EXISTING] [FE] · Màn kết quả · DatHang
│       │   ├── DatLich/
│       │   │   ├── Components/
│       │   │   │   ├── ChonDichVu.php  [EXISTING] [FE] · View ChonDichVu · Components
│       │   │   │   ├── ChonLuuTru.php  [EXISTING] [FE] · View ChonLuuTru · Components
│       │   │   │   ├── ChonThuCungChiNhanh.php  [EXISTING] [FE] · View ChonThuCungChiNhanh · Components
│       │   │   │   └── TongHopChiPhi.php  [EXISTING] [FE] · View TongHopChiPhi · Components
│       │   │   ├── Forms_Informations.php  [EXISTING] [FE] · Form thông tin bổ sung · DatLich
│       │   │   ├── Forms.php  [EXISTING] [FE] · Form nhập · DatLich
│       │   │   └── KetQua.php  [EXISTING] [FE] · Màn kết quả · DatLich
│       │   ├── DichVu/
│       │   │   ├── ChiTietDV.php  [EXISTING] [FE] · View ChiTietDV · DichVu
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · DichVu
│       │   ├── GioHang/
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · GioHang
│       │   ├── LuuTru/
│       │   │   ├── ChiTietLT.php  [EXISTING] [FE] · View ChiTietLT · LuuTru
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · LuuTru
│       │   ├── QuyenGop/
│       │   │   ├── Forms.php  [EXISTING] [FE] · Form nhập · QuyenGop
│       │   │   ├── KetQua.php  [EXISTING] [FE] · Màn kết quả · QuyenGop
│       │   │   └── ThongTin.php  [EXISTING] [FE] · Màn thông tin · QuyenGop
│       │   ├── SanPham/
│       │   │   ├── ChiTietSP.php  [EXISTING] [FE] · View ChiTietSP · SanPham
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · SanPham
│       │   ├── ThanhToan/
│       │   │   ├── KetQua.php  [EXISTING] [FE] · Màn kết quả · ThanhToan
│       │   │   └── ThongTin.php  [EXISTING] [FE] · Màn thông tin · ThanhToan
│       │   └── TrangChu.php  [EXISTING] [FE] · View TrangChu · CuaHang
│       ├── Errors/
│       │   ├── KhongCoQuyen.php  [EXISTING] [FE] · View KhongCoQuyen · Errors
│       │   ├── KhongTimThay.php  [EXISTING] [FE] · View KhongTimThay · Errors
│       │   └── LoiServer.php  [EXISTING] [FE] · View LoiServer · Errors
│       ├── layouts/
│       │   ├── KhungCuaHang.php  [EXISTING] [MODIFIED-LUONG] [FE] · View KhungCuaHang · layouts
│       │   ├── KhungTaiKhoan.php  [EXISTING] [FE] · View KhungTaiKhoan · layouts
│       │   └── KhungVanHanh.php  [EXISTING] [FE] · View KhungVanHanh · layouts
│       ├── TaiKhoan/
│       │   ├── DiaChi/
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · DiaChi
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · DiaChi
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · DiaChi
│       │   ├── DonHang/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · DonHang
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · DonHang
│       │   ├── GiaoDich/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · GiaoDich
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · GiaoDich
│       │   │   └── HoaDon.php  [EXISTING] [FE] · Màn hóa đơn · GiaoDich
│       │   ├── HoSo/
│       │   │   ├── ChiTiet.php  [EXISTING] [MODIFIED-LUONG] [FE] · Chi tiết · HoSo
│       │   │   └── Sua.php  [EXISTING] [FE] · Form sửa · HoSo
│       │   ├── LichDat/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · LichDat
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · LichDat
│       │   │   └── NhatKy.php  [EXISTING] [FE] · Màn nhật ký · LichDat
│       │   ├── QuyenGop/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · QuyenGop
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · QuyenGop
│       │   └── ThuCung/
│       │       ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · ThuCung
│       │       ├── DanhSach.php  [EXISTING] [FE] · Danh sách · ThuCung
│       │       ├── Sua.php  [EXISTING] [FE] · Form sửa · ThuCung
│       │       └── Them.php  [EXISTING] [FE] · Form thêm · ThuCung
│       ├── VanHanh/
│       │   ├── BaoCao/
│       │   │   ├── DatLich.php  [EXISTING] [FE] · View DatLich · BaoCao
│       │   │   ├── DonHang.php  [EXISTING] [FE] · View DonHang · BaoCao
│       │   │   ├── ThanhToan.php  [EXISTING] [FE] · View ThanhToan · BaoCao
│       │   │   └── TonKho.php  [EXISTING] [FE] · Màn tồn kho · BaoCao
│       │   ├── ChiNhanh/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · ChiNhanh
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · ChiNhanh
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · ChiNhanh
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · ChiNhanh
│       │   ├── DichVu/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · DichVu
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · DichVu
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · DichVu
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · DichVu
│       │   ├── DieuChuyenKho/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · DieuChuyenKho
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · DieuChuyenKho
│       │   │   └── Forms.php  [EXISTING] [FE] · Form nhập · DieuChuyenKho
│       │   ├── DonHang/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · DonHang
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · DonHang
│       │   ├── Kho/
│       │   │   ├── LichSuBienDong.php  [EXISTING] [FE] · Màn lịch sử biến động · Kho
│       │   │   ├── NhapKho/
│       │   │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · NhapKho
│       │   │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · NhapKho
│       │   │   │   └── Forms.php  [EXISTING] [FE] · Form nhập · NhapKho
│       │   │   ├── TonKho.php  [EXISTING] [FE] · Màn tồn kho · Kho
│       │   │   └── XuatKho/
│       │   │       ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · XuatKho
│       │   │       ├── DanhSach.php  [EXISTING] [FE] · Danh sách · XuatKho
│       │   │       └── Forms.php  [EXISTING] [FE] · Form nhập · XuatKho
│       │   ├── LichDat/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · LichDat
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · LichDat
│       │   │   └── FormNhatKy.php  [EXISTING] [FE] · Form nhật ký · LichDat
│       │   ├── LuuTru/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · LuuTru
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · LuuTru
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · LuuTru
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · LuuTru
│       │   ├── QuyenGop/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · QuyenGop
│       │   │   └── DanhSach.php  [EXISTING] [FE] · Danh sách · QuyenGop
│       │   ├── SanPham/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · SanPham
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · SanPham
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · SanPham
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · SanPham
│       │   ├── TaiKhoanNhanVien/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · TaiKhoanNhanVien
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · TaiKhoanNhanVien
│       │   │   ├── PhanQuyen.php  [EXISTING] [FE] · Màn phân quyền · TaiKhoanNhanVien
│       │   │   ├── Sua.php  [EXISTING] [FE] · Form sửa · TaiKhoanNhanVien
│       │   │   └── Them.php  [EXISTING] [FE] · Form thêm · TaiKhoanNhanVien
│       │   ├── ThanhToan/
│       │   │   ├── ChiTiet.php  [EXISTING] [FE] · Chi tiết · ThanhToan
│       │   │   ├── DanhSach.php  [EXISTING] [FE] · Danh sách · ThanhToan
│       │   │   └── HoaDon.php  [EXISTING] [FE] · Màn hóa đơn · ThanhToan
│       │   └── TongQuan/
│       │       └── TrangChinh.php  [EXISTING] [FE] · Trang tổng quan · TongQuan
│       └── XacThuc/
│           ├── DangKy.php  [EXISTING] [MODIFIED-LUONG] [FE] · View DangKy · XacThuc
│           ├── DangNhap.php  [EXISTING] [MODIFIED-LUONG] [FE] · View DangNhap · XacThuc
│           └── DoiMatKhau.php  [EXISTING] [MODIFIED-LUONG] [FE] · View DoiMatKhau · XacThuc
├── BanGiao/
│   ├── ~$PawNest_KeHoach_FE_BE_ChiTiet.xlsx  [LOCAL] [GENERATED] · Tệp tạm do Excel tạo
│   ├── PawNest_Frontend_Skill_Final.zip  [LOCAL] [UNVERIFIED] · Gói bàn giao
│   ├── PawNest_Integration_Skill_1.0.0-rc.1.patch  [LOCAL] [UNVERIFIED] · Gói bàn giao
│   ├── PawNest_KeHoach_FE_BE_ChiTiet.xlsx  [LOCAL] · Phân công và tiêu chí nghiệm thu
│   └── PawNest-Backend-Skill-1.0.1.zip  [LOCAL] [UNVERIFIED] · Gói bàn giao
├── composer.json  [NEW-LUONG] [UNVERIFIED] · Khai báo PHP, OpenSSL và PHPMailer
├── composer.lock  [NEW-LUONG] [GENERATED] [UNVERIFIED] · Phiên bản dependency được chốt
├── Config/
│   ├── database.example.php  [NEW-LUONG] [MINH] [SHARED] · Mẫu mảng cấu hình
│   ├── database.local.php  [LOCAL] · Cấu hình MySQL cục bộ
│   └── database.php  [NEW-LUONG] [MINH] [SHARED] · Hàm dùng chung database()
├── database/
│   ├── 00_Drop_Objects.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Dọn schema, chỉ dành cho DB có thể tạo lại
│   ├── 01_Tables.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Bảng, khóa, CHECK và sáu vai trò
│   ├── 02_Functions.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Hàm SQL tính toán
│   ├── 03_Triggers.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Trigger kiểm ràng buộc và bất biến
│   ├── 04_Procedures.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Procedure nghiệp vụ V3
│   ├── 05_Views.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · View SQL
│   ├── 06_Events.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Event dọn và hết hạn
│   ├── 08_Sample_Data_v3.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Dữ liệu mẫu V3
│   ├── 09_Test_Cases.sql  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Kịch bản thử SQL
│   └── README.txt  [EXISTING] [MODIFIED-LUONG] [MINH] [SHARED] · Hướng dẫn bộ SQL
├── docs/
│   ├── API_Auth.md  [NEW-LUONG] [MODIFIED-LUONG] [SHARED] · Tài liệu API_Auth
│   ├── API.md  [NEW-LUONG] [MODIFIED-LUONG] [SHARED] · Tài liệu API
│   ├── Auth_Operations.md  [NEW-LUONG] [UNVERIFIED] · Tài liệu Auth_Operations
│   ├── Backend_CodeGuide_Luong.md  [NEW-LUONG] [SHARED] · Hướng dẫn này
│   ├── CauTrucGiaoDienSauChuanHoa.md  [EXISTING] · Tài liệu CauTrucGiaoDienSauChuanHoa
│   ├── frontend/
│   │   ├── frontend-integration-input.md  [NEW-LUONG] [FE] · Tài liệu frontend-integration-input
│   │   └── frontend-skill-update-report.md  [NEW-LUONG] [FE] · Tài liệu frontend-skill-update-report
│   ├── integration/
│   │   ├── decisions-11-12.md  [NEW-LUONG] [SHARED] [UNVERIFIED] · Tài liệu decisions-11-12
│   │   ├── handover-checklist.md  [NEW-LUONG] [SHARED] · Tài liệu handover-checklist
│   │   ├── luong-review/
│   │   │   ├── backend-vietnamese-naming-post-merge.md  · Chuẩn hóa tên và hồi quy
│   │   │   ├── fullstack-post-merge-review.md  · Rà soát tích hợp fullstack
│   │   │   ├── luong-auth-contract.md  [NEW-LUONG] [SHARED] · Tài liệu luong-auth-contract
│   │   │   ├── luong-backend-review.md  [NEW-LUONG] [SHARED] · Tài liệu luong-backend-review
│   │   │   ├── luong-backend-skill-acceptance.md  [NEW-LUONG] [SHARED] · Nghiệm thu Backend Skill
│   │   │   ├── luong-integration-input.md  [NEW-LUONG] [SHARED] · Tài liệu luong-integration-input
│   │   │   ├── luong-service-requirements.md  [NEW-LUONG] [SHARED] · Tài liệu luong-service-requirements
│   │   │   ├── luong-shared-core-review.md  [NEW-LUONG] [SHARED] · Tài liệu luong-shared-core-review
│   │   │   └── luong-test-results.md  [NEW-LUONG] [SHARED] · Tài liệu luong-test-results
│   │   ├── minh-contract-review.md  [NEW-LUONG] [SHARED] · Tài liệu minh-contract-review
│   │   ├── parallel-development-plan.md  [NEW-LUONG] [SHARED] · Tài liệu parallel-development-plan
│   │   ├── pawnest-integration-adoption.md  [NEW-LUONG] [SHARED] · Tài liệu pawnest-integration-adoption
│   │   ├── pawnest-skill-acceptance-final.md  [NEW-LUONG] [SHARED] · Tài liệu pawnest-skill-acceptance-final
│   │   ├── pending-decisions.md  [NEW-LUONG] [SHARED] · Tài liệu pending-decisions
│   │   └── skill-system-handover.md  [NEW-LUONG] [SHARED] · Tài liệu skill-system-handover
│   ├── KiemKeCauTrucGiaoDien.md  [EXISTING] · Tài liệu KiemKeCauTrucGiaoDien
│   ├── NhatKyThucHien-Minh  [EXISTING] [MINH] · Nhật ký Minh, file không có phần mở rộng
│   ├── NhatKyThucHien-Minh.md  [EXISTING] [MINH] · Tài liệu NhatKyThucHien-Minh
│   ├── PhanQuyen.md  [NEW-LUONG] [MODIFIED-LUONG] [SHARED] · Tài liệu PhanQuyen
│   ├── shared-skill-comparison.md  [NEW-LUONG] · Tài liệu shared-skill-comparison
│   └── ThamChieuPawNest/
│       ├── app.js  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── art/
│       │   ├── cat.svg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       │   ├── dog.svg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       │   └── doodles.svg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── brush.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── cat-toy.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── DatLich.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── DoiChieuCuoi.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── DoiChieuHienThi.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── DuLieuThamChieu.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── food-cat.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-chi-tiet-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-chi-tiet-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-dat-lich-ket-hop-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-dat-lich-ket-hop-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-lien-he-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-lien-he-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-luu-tru-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-luu-tru-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-quyen-gop-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-quyen-gop-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-san-pham-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-san-pham-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-spa-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-spa-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-tai-khoan-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-tai-khoan-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-thanh-toan-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-thanh-toan-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-trang-chu-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── goc-trang-chu-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── KetQuaKiemThu.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── KiemThuBoSung.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── KiemTraConsole.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── KiemTraNhomFocus.json  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── leash.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── LienHe.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── litter.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-chi-tiet-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-chi-tiet-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-dat-lich-ket-hop-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-dat-lich-ket-hop-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-lien-he-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-lien-he-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-luu-tru-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-luu-tru-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-quyen-gop-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-quyen-gop-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-san-pham-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-san-pham-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-spa-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-spa-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-tai-khoan-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-tai-khoan-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-thanh-toan-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-thanh-toan-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-trang-chu-1440.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── local-trang-chu-390.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── LoiKiemThu.png  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── LuuTru.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── pate-dog.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── pate.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── QuyenGop.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── room.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── Spa.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── style.css  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── toy.jpg  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       ├── TrangChu.html  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
│       └── ux.js  [EXISTING] [FE] · Tài nguyên đối chiếu giao diện
├── public/
│   ├── api/
│   │   ├── dia-chi.php  [NEW-LUONG] [UNVERIFIED] · Địa chỉ của khách
│   │   ├── xac-thuc.php  [NEW-LUONG] [MODIFIED-LUONG] · Phiên, tài khoản và reset
│   │   ├── khach-hang.php  [NEW-LUONG] [UNVERIFIED] · Khách tại quầy
│   │   ├── thu-cung.php  [NEW-LUONG] [UNVERIFIED] · Hồ sơ thú cưng
│   │   ├── quan-tri-san-pham.php  [NEW-LUONG] [UNVERIFIED] · Danh mục, sản phẩm và SKU quản trị
│   │   ├── san-pham.php  [NEW-LUONG] [UNVERIFIED] · Catalog công khai
│   │   └── nhan-vien.php  [NEW-LUONG] [UNVERIFIED] · Nhân viên và tài khoản nội bộ
│   ├── index.php  [EXISTING] [MODIFIED-LUONG] [SHARED] · Điểm vào HTML, whitelist trang, guard và dữ liệu mẫu
│   ├── js/
│   │   ├── BaoCao.js  [EXISTING] [FE] · Tương tác màn BaoCao
│   │   ├── ChiNhanh.js  [EXISTING] [FE] · Tương tác màn ChiNhanh
│   │   ├── Chung.js  [EXISTING] [MODIFIED-LUONG] [FE] [SHARED] · State, helper giao diện và P.api
│   │   ├── DatHang.js  [EXISTING] [FE] · Tương tác màn DatHang
│   │   ├── DatLich.js  [EXISTING] [FE] · Tương tác màn DatLich
│   │   ├── DichVu.js  [EXISTING] [FE] · Tương tác màn DichVu
│   │   ├── DieuChuyenKho.js  [EXISTING] [FE] · Tương tác màn DieuChuyenKho
│   │   ├── DonHang.js  [EXISTING] [FE] · Tương tác màn DonHang
│   │   ├── GioHang.js  [EXISTING] [FE] · Tương tác màn GioHang
│   │   ├── Kho.js  [EXISTING] [FE] · Tương tác màn Kho
│   │   ├── LichDat.js  [EXISTING] [FE] · Tương tác màn LichDat
│   │   ├── LuuTru.js  [EXISTING] [FE] · Tương tác màn LuuTru
│   │   ├── QuyenGop.js  [EXISTING] [FE] · Tương tác màn QuyenGop
│   │   ├── SanPham.js  [EXISTING] [FE] · Tương tác màn SanPham
│   │   ├── TaiKhoan.js  [EXISTING] [MODIFIED-LUONG] [FE] · Tương tác màn TaiKhoan
│   │   ├── TaiKhoanNhanVien.js  [EXISTING] [FE] · Tương tác màn TaiKhoanNhanVien
│   │   ├── ThanhToan.js  [EXISTING] [FE] · Tương tác màn ThanhToan
│   │   └── XacThuc.js  [EXISTING] [MODIFIED-LUONG] [FE] · Tương tác màn XacThuc
│   └── tainguyen/
│       ├── Chung.css  [EXISTING] [FE] · Style Chung
│       ├── CuaHang.css  [EXISTING] [FE] · Style CuaHang
│       ├── images/
│       │   ├── banners/
│       │   │   ├── cat.jpg  [EXISTING] [FE] · Tài nguyên banners
│       │   │   ├── dog.jpg  [EXISTING] [FE] · Tài nguyên banners
│       │   │   └── rescue.jpg  [EXISTING] [FE] · Tài nguyên banners
│       │   ├── logo/
│       │   │   ├── cat.svg  [EXISTING] [FE] · Tài nguyên logo
│       │   │   ├── dog.svg  [EXISTING] [FE] · Tài nguyên logo
│       │   │   └── doodles.svg  [EXISTING] [FE] · Tài nguyên logo
│       │   ├── products/
│       │   │   ├── bed.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── bowl.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── brush.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── cat-toy.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── collar.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── food-cat.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── food-dog.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── leash.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── litter.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── pate-dog.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   ├── pate.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   │   └── toy.jpg  [EXISTING] [FE] · Tài nguyên products
│       │   ├── rooms/
│       │   │   └── room.jpg  [EXISTING] [FE] · Tài nguyên rooms
│       │   └── services/
│       │       └── spa.jpg  [EXISTING] [FE] · Tài nguyên services
│       ├── TaiKhoan.css  [EXISTING] [FE] · Style TaiKhoan
│       ├── ThanhPhan.css  [EXISTING] [FE] · Style ThanhPhan
│       └── VanHanh.css  [EXISTING] [FE] · Style VanHanh
├── README.md  [EXISTING] [MODIFIED-LUONG] [SHARED] · Giới thiệu, setup local, luồng nhóm
├── routes/
│   └── web.php  [NEW-LUONG] [SHARED] · Bảng route tham chiếu
└── vendor  [EXISTING] [GENERATED] · Thư viện Composer và autoload
```

</details>

| Thư mục | Cách đọc |
|---|---|
| `.agents/` | Ba skill Backend, Frontend, Integration. `SKILL.md` là điểm vào. References mô tả quy ước, chữ ký, nghiệp vụ, quyền sở hữu và cách bàn giao. Một số reference chụp mốc cũ, kiểm lại source. |
| `.github/` | Checkout có các tệp hỗ trợ công cụ trong `modernize/.runtime/agent-hooks`. Git không track nhóm này, PHP runtime không nạp chúng. |
| `app/`, `Core/`, `Controllers/`, `Models/`, `Services/` | Core dùng chung, Controller điều phối, Model truy cập dữ liệu. Service PHP đang có là `GuiMailDatLaiMatKhau.php`. |
| `app/Views/` | Gồm cửa hàng, tài khoản, xác thực, vận hành, trang lỗi, layout và component. PHP có thể render một View trong layout đã chọn. Sự có mặt của View chỉ xác nhận tệp giao diện có tồn tại. |
| `Config/` | `database.php` lấy biến môi trường hoặc cấu hình local. Chỉ chia sẻ file mẫu. Secret cục bộ nằm ngoài web root. |
| `routes/` | `web.php` trả mảng route. Điểm vào hiện dùng whitelist khai báo trực tiếp trong `public/index.php`. |
| `public/`, `public/api/` | Document root. `index.php` phục vụ HTML. Bảy script API được gọi trực tiếp theo path. |
| `public/js/`, `public/tainguyen/` | JavaScript cho từng màn, helper chung, stylesheet, ảnh và logo. |
| `database/` | Bộ script V3, dữ liệu mẫu, kịch bản kiểm thử và hướng dẫn. Cách dùng các đối tượng SQL ở chương 9. |
| `docs/` | Hợp đồng, vận hành, phân quyền, tài liệu bàn giao và tài nguyên so sánh giao diện. |
| `BanGiao/` | Gói bàn giao và Excel phân công cục bộ, được ignore. |
| `vendor/`, `.git/` | Composer sinh thư viện và autoload. Git lưu lịch sử, index và refs. Hai thư mục được thu gọn trong cây. |

<a id="chuong-03"></a>

## Chương 3. Kiến trúc và luồng thực thi

| Vai trò | Quyết định nằm ở đâu |
|---|---|
| Điểm vào HTML và router | `public/index.php` đọc `trang`, chọn cấu hình trong `$danhSachTrang`, qua guard rồi nạp layout và View. |
| API endpoint | Script `public/api/*.php` nhận HTTP trực tiếp. Kiểm action và method, đọc `php://input`, bắt lỗi, đặt status và `json_encode`. |
| Core | `app/Core/XacThuc.php` bắt đầu phiên, xác định user, xác minh CSRF, kiểm đăng nhập, vai trò và phạm vi. |
| Controller | Kiểm dữ liệu theo action, kiểm quyền trên bản ghi, gọi Model/Service và điều phối transaction nếu chức năng cần. |
| Model | Tạo statement, bind tham số, lấy bản ghi và trả dữ liệu đã chọn. Một số Model Auth sở hữu transaction nhiều bảng. |
| Service | Tích hợp bên ngoài. `GuiMailDatLaiMatKhau.php` đọc cấu hình SMTP, tạo mail và gọi PHPMailer. |
| Config và Database | `Config/database.php` tạo PDO, MySQL thực thi SQL và constraint. |
| View | Tệp PHP sinh HTML theo biến do entry point/layout cung cấp. Người dùng tải View thông qua trang. |

```mermaid
sequenceDiagram
    participant F as Frontend hoặc Postman
    participant A as public/api/dia-chi.php
    participant H as app/Core/XacThuc.php
    participant C as DiaChiKhachHangController.php
    participant M as DiaChiKhachHang.php
    participant P as Config/database.php
    participant D as MySQL
    F->>A: POST action=set-default và id
    A->>A: Kiểm action và method
    A->>H: layCsrfToken() và kiemTraCsrf()
    A->>C: xuLyYeuCauDiaChi(action, queryId, body)
    C->>H: yeuCauVaiTro cho VT01
    H-->>C: Danh tính có Ma_KH
    C->>P: database() và beginTransaction()
    C->>M: khoaHoSoChuDiaChi() rồi timDiaChiCuaKhachHang()
    M->>P: Dùng lại PDO của transaction
    P->>D: SELECT FOR UPDATE và prepared UPDATE
    C->>M: datDiaChiMacDinh() nếu cần
    C->>P: commit()
    C-->>A: DTO địa chỉ
    A-->>F: HTTP 200 và JSON
```

Ví dụ xuyên suốt là `POST /api/dia-chi.php?action=dat-mac-dinh&id=1` trong DB thử với địa chỉ thuộc user. `id` là mã địa chỉ, còn chủ sở hữu lấy từ `yeuCauVaiTro(['VT01'])`. Endpoint đọc query/body, Controller từ chối body có trường thừa, Model lọc đồng thời `Ma_KH` và `Ma_DC`. Nếu địa chỉ nằm ngoài phạm vi, Controller nhận `null` và ném `LoiXacThuc` 404. Nếu ghi thất bại, transaction rollback trước khi endpoint trả JSON. [Điểm vào địa chỉ](../public/api/dia-chi.php) · [Controller](../app/Controllers/DiaChiKhachHangController.php#L42) · [Model](../app/Models/DiaChiKhachHang.php)

`require_once` nạp định nghĩa hàm một lần trong request. Nhiều API đi qua Controller rồi Core và Model, vì vậy cách này tránh định nghĩa lại hàm. `require` ở router/layout chạy file giao diện trong phạm vi biến hiện tại. `routes/web.php` trả một mảng khi được nạp thử. Composer autoload được Service mail nạp khi cần PHPMailer. Các hàm ứng dụng vẫn dùng include PHP tường minh, thể hiện bằng `require` hoặc `require_once` ở đầu mỗi file.

<a id="chuong-04"></a>

## Chương 4. Các file Lương thêm mới

Cột trạng thái ghi commit thêm đường dẫn sớm nhất xác định được từ lịch sử cục bộ hoặc tình trạng untracked trước hướng dẫn. Hai file `Config` bắt đầu ở `app/Config/` trong `efeff01` và được chuyển nguyên nội dung sang `Config/` ở `839d2ca`. Các file tạo mới và sau đó sửa tiếp được liệt kê một lần.

| STT | Đường dẫn file và bằng chứng | Phân hệ | Chức năng | Hàm chính | File hoặc thành phần gọi | Database liên quan | Lý do tạo |
|---|---|---|---|---|---|---|---|
| 1 | [.gitignore](../.gitignore) · Commit `efeff01` | Git | Bỏ qua local, file tạm và thư viện | — | Git | — | Loại cấu hình cá nhân khỏi tracking |
| 2 | [AGENTS.md](../AGENTS.md) · Commit `839d2ca` | Điều phối | Chọn skill, tra Excel và editor | — | Người phát triển và công cụ | — | Thống nhất quy trình |
| 3 | [Config/database.example.php](../Config/database.example.php) · Commit `efeff01` | Nền PDO | Mảng thông số mẫu | — | Lập trình viên sao chép sang bản local | — | Giữ thông tin kết nối riêng |
| 4 | [Config/database.php](../Config/database.php) · Commit `efeff01` | Nền PDO | Đọc cấu hình và tái sử dụng PDO trong request | database | Các Model | Schema paw_nest | Tập trung DSN và chế độ PDO |
| 5 | [app/Controllers/XacThucController.php](../app/Controllers/XacThucController.php) · Commit `efeff01` | Auth | Đăng ký, login, hồ sơ, đổi và reset mật khẩu | dangKyTaiKhoan, dangNhapTaiKhoan, capNhatHoSoCaNhan, yeuCauDatLaiMatKhau | xac-thuc.php, NhanVienController.php, KhachHangController.php | Tai_Khoan, Khach_Hang, Nhan_Vien qua Model | Tách điều phối và SQL |
| 6 | [app/Controllers/DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) · Working tree (untracked) | Địa chỉ | Validation, kiểm VT01 và transaction đặt mặc định | xuLyYeuCauDiaChi, kiemTraDuLieuDiaChi | dia-chi.php | Dia_Chi_KH, Khach_Hang | Khóa khách trước khi đổi cờ |
| 7 | [app/Controllers/KhachHangController.php](../app/Controllers/KhachHangController.php) · Working tree (untracked) | Khách vận hành | Kiểm quyền tra cứu/ghi khách tại quầy | xuLyYeuCauKhachHang, luuHoSoKhachTaiQuay | khach-hang.php | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Thực thi phạm vi giao dịch từ DB |
| 8 | [app/Controllers/NhanVienController.php](../app/Controllers/NhanVienController.php) · Working tree (untracked) | Nhân viên | Vai trò/phạm vi, cấp thông tin đăng nhập và điều chuyển | xuLyYeuCauNhanVien, doiVaiTroNhanVien, doiTrangThaiTaiKhoanNhanVien | nhan-vien.php | Tai_Khoan, Nhan_Vien, Chi_Nhanh, bảng công việc | Kiểm actor/đích trước khi ghi |
| 9 | [app/Controllers/QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) · Working tree (untracked) | Catalog quản trị | Điều phối danh mục, sản phẩm, SKU, transaction vòng đời | xuLyYeuCauQuanTriSanPham, luuDuLieuQuanTriSanPham, xuLyTrangThaiSanPhamHoacSku | quan-tri-san-pham.php | Danh mục, sản phẩm, SKU, kho, lịch sử bán | Bảo vệ quyền VT06 và các thao tác nhiều bảng |
| 10 | [app/Controllers/SanPhamController.php](../app/Controllers/SanPhamController.php) · Working tree (untracked) | Catalog | Đọc công khai, kiểm query/sắp xếp | xuLyYeuCauDanhMucSanPham, docMaDanhMucHoacSanPham, docPhanTrangSanPham | san-pham.php, QuanTriSanPhamController.php | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | Nối các GET công khai với bộ lọc hợp lệ |
| 11 | [app/Controllers/ThuCungController.php](../app/Controllers/ThuCungController.php) · Working tree (untracked) | Thú cưng | CRUD, xóa/ẩn, khôi phục theo lịch | xuLyYeuCauThuCung, kiemTraDuLieuThuCung | thu-cung.php | Thu_Cung, bảng lịch và phân công | Kiểm chủ và vòng đời trong một transaction |
| 12 | [app/Core/XacThuc.php](../app/Core/XacThuc.php) · Commit `efeff01` | Auth | Cookie, CSRF, danh tính, vai trò và phạm vi | nguoiDungHienTai, yeuCauVaiTro, kiemTraPhamViDuLieu | API, Controller, public/index.php | Tai_Khoan, Vai_Tro, Khach_Hang, Nhan_Vien, Chi_Nhanh qua Model | Dùng chung một nguồn xác thực |
| 13 | [app/Models/DiaChiKhachHang.php](../app/Models/DiaChiKhachHang.php) · Working tree (untracked) | Địa chỉ | CRUD theo chủ và cờ mặc định | timDiaChiCuaKhachHang, khoaHoSoChuDiaChi, datDiaChiMacDinh | DiaChiKhachHangController.php | Dia_Chi_KH, Khach_Hang | Prepared SQL và DTO ổn định |
| 14 | [app/Models/KhachHang.php](../app/Models/KhachHang.php) · Working tree (untracked) | Khách vận hành | Truy vấn phạm vi, phân trang, ghi hồ sơ | timHoSoKhachHang, danhSachKhachHang, themHoSoKhachTaiQuay | KhachHangController.php | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Dùng lại điều kiện phạm vi SQL |
| 15 | [app/Models/NhanVien.php](../app/Models/NhanVien.php) · Working tree (untracked) | Nhân viên | Đọc nhân viên, khóa, ghi hồ sơ, kiểm công việc | timHoSoNhanVien, nhanVienCoViecDangXuLy, chuyenChiNhanhNhanVien | NhanVienController.php | Nhan_Vien, Tai_Khoan, Chi_Nhanh, chứng từ/lịch/đơn | Mô tả dữ liệu mục tiêu tập trung |
| 16 | [app/Models/SanPham.php](../app/Models/SanPham.php) · Working tree (untracked) | Catalog và quản trị | SQL công khai/nội bộ, lịch sử, tồn và biến thể | danhSachSanPhamCongKhai, timSanPhamTheoMa, timSkuSanPham, khoiTaoTonKhoSku | SanPhamController.php, QuanTriSanPhamController.php | Danh mục, sản phẩm, SKU, kho, đơn/trả, chứng từ | Dùng chung lookup theo PDO và bảo toàn lịch sử |
| 17 | [app/Models/TaiKhoan.php](../app/Models/TaiKhoan.php) · Commit `efeff01` | Auth | Truy vấn tài khoản, stamp và cập nhật hồ sơ | timTaiKhoanTheoMa, taoTaiKhoanKhachHang, capNhatMatKhauKhiDatLai | Core/XacThuc.php, XacThucController.php, các Controller ghi nội bộ qua Auth Core | Tai_Khoan, Vai_Tro, Nhan_Vien, Khach_Hang, Chi_Nhanh | Giữ credential trong tầng dữ liệu |
| 18 | [app/Models/ThuCung.php](../app/Models/ThuCung.php) · Working tree (untracked) | Thú cưng | SQL theo Ma_KH, trạng thái lịch, khóa hàng | timThuCungCuaKhachHang, layTrangThaiLichDatCuaThuCung, capNhatTrangThaiThuCung | ThuCungController.php | Thu_Cung, Dat_Lich, CT_Dat_DV, PC_DV, CT_Dat_Phong, CT_TC_Dat_Phong | Giữ hợp đồng lookup cùng PDO với Minh |
| 19 | [app/Services/GuiMailDatLaiMatKhau.php](../app/Services/GuiMailDatLaiMatKhau.php) · Working tree (untracked) | Email | Kiểm cấu hình, kết nối SMTP và dựng thư | taoMailerDatLaiMatKhau, ketNoiSmtpDatLaiMatKhau, guiEmailDatLaiMatKhau | XacThucController.php | — | Tách SMTP và HTML khỏi xác thực |
| 20 | [composer.json](../composer.json) · Working tree (untracked) | Dependency | Khai báo platform và PHPMailer | — | Composer | — | Cài đúng dependency |
| 21 | [composer.lock](../composer.lock) · Working tree (untracked) | Dependency | Chốt phiên bản và metadata gói | — | Composer | — | Cài lại đúng phiên bản |
| 22 | [docs/API.md](../docs/API.md) · Commit `efeff01` | Tích hợp | Hợp đồng API theo phân hệ và Postman | — | FE, BE, người kiểm thử | Theo API | Một nơi tra input và output |
| 23 | [docs/API_Auth.md](../docs/API_Auth.md) · Commit `839d2ca` | Auth | Hợp đồng và kết quả kiểm thử Auth | — | FE và người kiểm thử | Auth | Tra cookie, CSRF và HTTP |
| 24 | [docs/Auth_Operations.md](../docs/Auth_Operations.md) · Working tree (untracked) | Vận hành | Cấu hình SMTP, Postman và nghiệm thu Auth | — | BE và người kiểm thử | Auth | Tách vận hành khỏi mô tả code |
| 25 | [docs/PhanQuyen.md](../docs/PhanQuyen.md) · Commit `efeff01` | Quyền | Ma trận thao tác/phạm vi | — | FE, BE và người kiểm thử | Vai_Tro, Tai_Khoan và bảng liên quan | Đối chiếu dự kiến và guard hiện tại |
| 26 | [docs/frontend/frontend-integration-input.md](../docs/frontend/frontend-integration-input.md) · Commit `22d2254` | Bàn giao/Skill | Tài liệu frontend-integration-input | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 27 | [docs/frontend/frontend-skill-update-report.md](../docs/frontend/frontend-skill-update-report.md) · Commit `22d2254` | Bàn giao/Skill | Tài liệu frontend-skill-update-report | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 28 | [docs/integration/decisions-11-12.md](../docs/integration/decisions-11-12.md) · Working tree (untracked) | Nghiệp vụ | Ma trận A1–F12, schema đề xuất và nghiệm thu | — | BE/FE | Bảng theo từng quyết định | Theo dõi dependency, trạng thái và bàn giao |
| 29 | [docs/integration/handover-checklist.md](../docs/integration/handover-checklist.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu handover-checklist | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 30 | [Nghiệm thu Backend Skill của Lương](integration/luong-review/luong-backend-skill-acceptance.md) · Commit `22d2254` | Bàn giao/Skill | Tài liệu luong-backend-skill-acceptance | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 31 | [docs/integration/luong-review/luong-auth-contract.md](../docs/integration/luong-review/luong-auth-contract.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-auth-contract | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 32 | [docs/integration/luong-review/luong-backend-review.md](../docs/integration/luong-review/luong-backend-review.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-backend-review | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 33 | [docs/integration/luong-review/luong-integration-input.md](../docs/integration/luong-review/luong-integration-input.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-integration-input | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 34 | [docs/integration/luong-review/luong-service-requirements.md](../docs/integration/luong-review/luong-service-requirements.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-service-requirements | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 35 | [docs/integration/luong-review/luong-shared-core-review.md](../docs/integration/luong-review/luong-shared-core-review.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-shared-core-review | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 36 | [docs/integration/luong-review/luong-test-results.md](../docs/integration/luong-review/luong-test-results.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu luong-test-results | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 37 | [docs/integration/minh-contract-review.md](../docs/integration/minh-contract-review.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu minh-contract-review | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 38 | [docs/integration/parallel-development-plan.md](../docs/integration/parallel-development-plan.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu parallel-development-plan | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 39 | [docs/integration/pawnest-integration-adoption.md](../docs/integration/pawnest-integration-adoption.md) · Commit `22d2254` | Bàn giao/Skill | Tài liệu pawnest-integration-adoption | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 40 | [docs/integration/pawnest-skill-acceptance-final.md](../docs/integration/pawnest-skill-acceptance-final.md) · Commit `22d2254` | Bàn giao/Skill | Tài liệu pawnest-skill-acceptance-final | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 41 | [docs/integration/pending-decisions.md](../docs/integration/pending-decisions.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu pending-decisions | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 42 | [docs/integration/skill-system-handover.md](../docs/integration/skill-system-handover.md) · Commit `4e0d6c5` | Bàn giao/Skill | Tài liệu skill-system-handover | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 43 | [docs/shared-skill-comparison.md](../docs/shared-skill-comparison.md) · Commit `839d2ca` | Bàn giao/Skill | Tài liệu shared-skill-comparison | — | Nhóm dự án | — | Ghi nhận quy ước, bằng chứng hoặc đầu vào tích hợp |
| 44 | [public/api/dia-chi.php](../public/api/dia-chi.php) · Working tree (untracked) | addresses | Kiểm action/method, parse body và trả JSON | xuLyYeuCauDiaChi (gọi ở DiaChiKhachHangController.php) | Trình duyệt/Postman | Dia_Chi_KH, Khach_Hang | Điểm vào HTTP tách khỏi View |
| 45 | [public/api/xac-thuc.php](../public/api/xac-thuc.php) · Commit `efeff01` | auth | Kiểm action/method, parse body và trả JSON | dangKyTaiKhoan, dangNhapTaiKhoan, yeuCauDatLaiMatKhau (gọi ở XacThucController.php) | Trình duyệt/Postman | Tai_Khoan, Khach_Hang, Nhan_Vien | Điểm vào HTTP tách khỏi View |
| 46 | [public/api/khach-hang.php](../public/api/khach-hang.php) · Working tree (untracked) | customers | Kiểm action/method, parse body và trả JSON | xuLyYeuCauKhachHang (gọi ở KhachHangController.php) | Trình duyệt/Postman | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Điểm vào HTTP tách khỏi View |
| 47 | [public/api/thu-cung.php](../public/api/thu-cung.php) · Working tree (untracked) | pets | Kiểm action/method, parse body và trả JSON | xuLyYeuCauThuCung (gọi ở ThuCungController.php) | Trình duyệt/Postman | Thu_Cung, các bảng đặt lịch | Điểm vào HTTP tách khỏi View |
| 48 | [public/api/quan-tri-san-pham.php](../public/api/quan-tri-san-pham.php) · Working tree (untracked) | product-admin | Kiểm action/method, parse body và trả JSON | xuLyYeuCauQuanTriSanPham (gọi ở QuanTriSanPhamController.php) | Trình duyệt/Postman | Danh mục, sản phẩm, SKU, kho và chứng từ | Điểm vào HTTP tách khỏi View |
| 49 | [public/api/san-pham.php](../public/api/san-pham.php) · Working tree (untracked) | products | Kiểm action/method, parse body và trả JSON | xuLyYeuCauDanhMucSanPham (gọi ở SanPhamController.php) | Trình duyệt/Postman | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | Điểm vào HTTP tách khỏi View |
| 50 | [public/api/nhan-vien.php](../public/api/nhan-vien.php) · Working tree (untracked) | staff | Kiểm action/method, parse body và trả JSON | xuLyYeuCauNhanVien (gọi ở NhanVienController.php) | Trình duyệt/Postman | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | Điểm vào HTTP tách khỏi View |
| 51 | [routes/web.php](../routes/web.php) · Commit `839d2ca` | Router | Bảng tra route trang tham chiếu | — | Tệp tham chiếu, PHP runtime chưa nạp | — | Tập trung bản đồ route trên giấy |

### File skill có commit thêm của Lương

Các file dưới đây mô tả quy trình. Người đọc gồm nhóm BE/FE, không có API runtime hoặc bảng DB riêng.

| File | Commit thêm | Nội dung |
|---|---|---|
| [.agents/skills/pawnest-development/SKILL.md](../.agents/skills/pawnest-development/SKILL.md) | `839d2ca` | Hướng dẫn skill pawnest-development |
| [.agents/skills/pawnest-development/references/ajax-conventions.md](../.agents/skills/pawnest-development/references/ajax-conventions.md) | `839d2ca` | Reference ajax-conventions |
| [.agents/skills/pawnest-development/references/api-contract.md](../.agents/skills/pawnest-development/references/api-contract.md) | `839d2ca` | Reference api-contract |
| [.agents/skills/pawnest-development/references/architecture.md](../.agents/skills/pawnest-development/references/architecture.md) | `839d2ca` | Reference architecture |
| [.agents/skills/pawnest-development/references/auth-operations.md](../.agents/skills/pawnest-development/references/auth-operations.md) | `22d2254` | Reference auth-operations |
| [.agents/skills/pawnest-development/references/auth-test-history.md](../.agents/skills/pawnest-development/references/auth-test-history.md) | `22d2254` | Reference auth-test-history |
| [.agents/skills/pawnest-development/references/authentication.md](../.agents/skills/pawnest-development/references/authentication.md) | `839d2ca` | Reference authentication |
| [.agents/skills/pawnest-development/references/business-rules.md](../.agents/skills/pawnest-development/references/business-rules.md) | `839d2ca` | Reference business-rules |
| [.agents/skills/pawnest-development/references/coding-conventions.md](../.agents/skills/pawnest-development/references/coding-conventions.md) | `839d2ca` | Reference coding-conventions |
| [.agents/skills/pawnest-development/references/database.md](../.agents/skills/pawnest-development/references/database.md) | `839d2ca` | Reference database |
| [.agents/skills/pawnest-development/references/dependency-matrix.md](../.agents/skills/pawnest-development/references/dependency-matrix.md) | `839d2ca` | Reference dependency-matrix |
| [.agents/skills/pawnest-development/references/environment.md](../.agents/skills/pawnest-development/references/environment.md) | `839d2ca` | Reference environment |
| [.agents/skills/pawnest-development/references/file-ownership.md](../.agents/skills/pawnest-development/references/file-ownership.md) | `839d2ca` | Reference file-ownership |
| [.agents/skills/pawnest-development/references/frontend-integration.md](../.agents/skills/pawnest-development/references/frontend-integration.md) | `839d2ca` | Reference frontend-integration |
| [.agents/skills/pawnest-development/references/git-workflow.md](../.agents/skills/pawnest-development/references/git-workflow.md) | `839d2ca` | Reference git-workflow |
| [.agents/skills/pawnest-development/references/handover-checklist.md](../.agents/skills/pawnest-development/references/handover-checklist.md) | `22d2254` | Reference handover-checklist |
| [.agents/skills/pawnest-development/references/integration-contract.md](../.agents/skills/pawnest-development/references/integration-contract.md) | `839d2ca` | Reference integration-contract |
| [.agents/skills/pawnest-development/references/pending-decisions.md](../.agents/skills/pawnest-development/references/pending-decisions.md) | `22d2254` | Reference pending-decisions |
| [.agents/skills/pawnest-development/references/responsibilities.md](../.agents/skills/pawnest-development/references/responsibilities.md) | `839d2ca` | Reference responsibilities |
| [.agents/skills/pawnest-development/references/service-contract.md](../.agents/skills/pawnest-development/references/service-contract.md) | `22d2254` | Reference service-contract |
| [.agents/skills/pawnest-development/references/sources-and-decisions.md](../.agents/skills/pawnest-development/references/sources-and-decisions.md) | `22d2254` | Reference sources-and-decisions |
| [.agents/skills/pawnest-development/references/testing.md](../.agents/skills/pawnest-development/references/testing.md) | `839d2ca` | Reference testing |
| [.agents/skills/pawnest-development/references/transaction.md](../.agents/skills/pawnest-development/references/transaction.md) | `839d2ca` | Reference transaction |
| [.agents/skills/pawnest-fe/SKILL.md](../.agents/skills/pawnest-fe/SKILL.md) | `22d2254` | Hướng dẫn skill pawnest-fe |
| [.agents/skills/pawnest-fe/references/frontend-conventions.md](../.agents/skills/pawnest-fe/references/frontend-conventions.md) | `22d2254` | Reference frontend-conventions |
| [.agents/skills/pawnest-integration/SKILL.md](../.agents/skills/pawnest-integration/SKILL.md) | `22d2254` | Hướng dẫn skill pawnest-integration |
| [.agents/skills/pawnest-integration/agents/openai.yaml](../.agents/skills/pawnest-integration/agents/openai.yaml) | `22d2254` | Reference openai |
| [.agents/skills/pawnest-integration/references/business-gates.md](../.agents/skills/pawnest-integration/references/business-gates.md) | `22d2254` | Reference business-gates |
| [.agents/skills/pawnest-integration/references/contract-template.md](../.agents/skills/pawnest-integration/references/contract-template.md) | `22d2254` | Reference contract-template |
| [.agents/skills/pawnest-integration/references/feature-map.md](../.agents/skills/pawnest-integration/references/feature-map.md) | `22d2254` | Reference feature-map |
| [.agents/skills/pawnest-integration/references/handover.md](../.agents/skills/pawnest-integration/references/handover.md) | `22d2254` | Reference handover |
| [.agents/skills/pawnest-integration/references/team-ownership.md](../.agents/skills/pawnest-integration/references/team-ownership.md) | `22d2254` | Reference team-ownership |
| [.agents/skills/pawnest-integration/references/transport-auth.md](../.agents/skills/pawnest-integration/references/transport-auth.md) | `22d2254` | Reference transport-auth |

`BanGiao/CauTruc_PawNest.txt`, `BanGiao/PawNest.zip` được thêm ở `efeff01`. `BanGiao/PawNest-luong-2026-12-11.zip`, `BanGiao/PawNest_Luong_Auth_Source_Latest.zip`, `BanGiao/PawNest_Luong_Backend_Review.zip` và `BanGiao/source-manifest.md` theo `839d2ca`. Commit `7b16000` bỏ theo dõi sáu tệp này. Các tệp bàn giao còn thấy trong cây hiện tại là những tên khác. Hướng dẫn này là file tài liệu duy nhất của lượt hiện tại.

<a id="chuong-05"></a>

## Chương 5. Các file có sẵn Lương chỉnh sửa

Bảng này dành cho file có trước phần việc của Lương. File Git xác nhận do Lương thêm đã ở chương 4. Các bước sửa sau khi thêm được ghi theo nhóm ngay bên dưới để đọc lịch sử mà không phải đếm lại file.

| STT | Đường dẫn | Chức năng ban đầu | Nội dung thay đổi | Hàm hoặc điểm đổi | Lý do | Ảnh hưởng |
|---|---|---|---|---|---|---|
| 1 | [app/Views/layouts/KhungCuaHang.php](../app/Views/layouts/KhungCuaHang.php) | Layout HTML cửa hàng | Nhúng trạng thái FE và dữ liệu khởi tạo | layCsrfToken (lời gọi) | Bootstrap CSRF và UI theo trang | Chung.js, index.php, Auth |
| 2 | [app/Views/TaiKhoan/HoSo/ChiTiet.php](../app/Views/TaiKhoan/HoSo/ChiTiet.php) | Màn hồ sơ | Hiển thị thông tin từ dữ liệu phiên | — | Dùng thông tin xác thực từ server | index.php và state trang |
| 3 | [app/Views/XacThuc/DangKy.php](../app/Views/XacThuc/DangKy.php) | Màn tạo tài khoản | Điều chỉnh form/hiển thị phù hợp Auth bước đầu | — | Nối màn vào luồng server | XacThuc.js |
| 4 | [app/Views/XacThuc/DangNhap.php](../app/Views/XacThuc/DangNhap.php) | Màn login | Điều chỉnh form/hiển thị phù hợp Auth bước đầu | — | Nối màn vào luồng server | XacThuc.js |
| 5 | [app/Views/XacThuc/DoiMatKhau.php](../app/Views/XacThuc/DoiMatKhau.php) | Màn quên mật khẩu | Điều chỉnh UI xác thực ở commit nền, flow đặt lại qua link còn chờ FE | — | Tách màn quên mật khẩu | Router và XacThuc.js |
| 6 | [database/00_Drop_Objects.sql](../database/00_Drop_Objects.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 7 | [database/01_Tables.sql](../database/01_Tables.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 8 | [database/02_Functions.sql](../database/02_Functions.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 9 | [database/03_Triggers.sql](../database/03_Triggers.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 10 | [database/04_Procedures.sql](../database/04_Procedures.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 11 | [database/05_Views.sql](../database/05_Views.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 12 | [database/06_Events.sql](../database/06_Events.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 13 | [database/08_Sample_Data_v3.sql](../database/08_Sample_Data_v3.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 14 | [database/09_Test_Cases.sql](../database/09_Test_Cases.sql) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 15 | [database/README.txt](../database/README.txt) | Bộ SQL V3 dưới PawNest_SQL_v3/ | 839d2ca đổi đường dẫn R100 | — | Đặt SQL vào database/ | README, đường dẫn import, nội dung SQL giữ nguyên |
| 16 | [public/index.php](../public/index.php) | Router/View với dữ liệu mẫu | efeff01 nối danh tính và guard tài khoản. Working tree kiểm route VanHanh theo vai trò nội bộ, Ma_NV và Ma_CN | nguoiDungHienTai, yeuCauVaiTro (lời gọi) | Chặn truy cập trực tiếp trước khi dựng HTML | Core/XacThuc.php, layout, View lỗi, FE bootstrap |
| 17 | [public/js/Chung.js](../public/js/Chung.js) | State và helper trình duyệt | efeff01 bổ sung phiên/CSRF trong P.api và lấy trạng thái từ trang | P.api | Gọi HTTP cùng origin và tái dùng envelope | XacThuc.js và layout |
| 18 | [public/js/TaiKhoan.js](../public/js/TaiKhoan.js) | Tương tác tài khoản và state | Bỏ thông báo gắn nhãn tài khoản mẫu trong efeff01 | — | Phù hợp với trạng thái tài khoản từ trang | Màn tài khoản |
| 19 | [public/js/XacThuc.js](../public/js/XacThuc.js) | Tương tác màn đăng nhập/đăng ký | Nối form với API Auth trong efeff01 | P.api (lời gọi) | Dùng danh tính do server xác thực | xac-thuc.php, form Auth |
| 20 | [README.md](../README.md) | Giới thiệu đồ án | Thêm cấu hình local, setup, Auth, đường dẫn hướng dẫn và phối hợp nhóm | — | Đưa người mới đến đúng môi trường | Config, Auth, docs |

### Tiến trình của các file đã được thêm ở chương 4

| Giai đoạn | File và thay đổi sau khi thêm |
|---|---|
| Triển khai ban đầu | `efeff01` đưa kết nối PDO, Auth, điểm vào Auth và Session vào nền giao diện. `839d2ca` chuyển Config, thêm bản đồ route, tài liệu tích hợp và mở rộng guard/chữ ký nền. |
| Bổ sung chức năng | HEAD đã có reset HMAC và dùng `mail()`. Working tree thay gửi thư bằng PHPMailer trong `PasswordResetMail.php`, mở rộng `TaiKhoan.php` và `auth.php` cho hồ sơ cá nhân/đổi mật khẩu. API/Auth/PhânQuyen nhận hợp đồng, quy tắc tích hợp và kết quả thử. |
| Sửa lỗi và tương thích | Xác nhận mật khẩu, bind SQL, xử lý đổi session, TTL/quota, lỗi SMTP và UTF-8 được thể hiện trong bản hiện hành. Bằng chứng lịch sử kiểm thử nằm ở tài liệu Auth. Chi tiết thứ tự sửa giữa các lượt chưa commit là UNVERIFIED nếu chỉ nhìn Git. |
| Quyết định A–F | Bổ sung các luồng nhân viên, khách tại quầy, vòng đời thú cưng, mặc định địa chỉ, CRUD Catalog và tồn SKU. Các thay đổi trên file chưa track được đối chiếu theo bàn giao và source, chưa có commit riêng. |

Ở mốc khảo sát trước merge, diff ghi nhận các thay đổi cho Controller xác thực, Model tài khoản, adapter Auth, router và ba tài liệu API/quyền. Core còn mang tên `app/Core/Auth.php` ở mốc `839d2ca`. [Nghiệm thu Auth](Auth_Operations.md) · [Quyết định 11–12/12](integration/decisions-11-12.md)

<a id="chuong-06"></a>

## Chương 6. Giải thích từng file Backend

Các file triển khai nghiệp vụ dùng hàm PHP toàn cục. Bảng ghi chữ ký và dẫn vị trí hàm trong snapshot. `void` có nghĩa hàm thực hiện thao tác thay đổi hoặc kiểm tra và không trả dữ liệu để gán. `?array` có nghĩa mảng hoặc `null`. Tham số `$actor`, `$user` hoặc `$record` đến từ Auth hoặc Model. `$body` là object JSON đã giải mã sang mảng. `$pdo` khi truyền vào là kết nối của caller. Các endpoint là script cấp file, dùng khối `try/catch` trực tiếp.

### [Config/database.php](../Config/database.php)

Nạp cấu hình local bằng require có điều kiện. Các Model gọi database(). Không nhận HTTP input. Cấu hình local trả mảng, env ghi đè theo từng trường. Credentials nằm ở máy chạy. Lỗi kết nối ném PDOException cho điểm vào xử lý. Đọc ví dụ ở chương 7.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`database(): PDO`](../Config/database.php#L4) | — | `PDO` | PDO dùng lại trong request, charset utf8mb4, exception mode | PDO::__construct | Schema paw_nest | Mở kết nối khi gọi lần đầu |

### [app/Core/XacThuc.php](../app/Core/XacThuc.php)

Nạp Models/TaiKhoan.php. Dùng từ index.php, API và Controller. LoiXacThuc kế thừa RuntimeException, dùng constructor kế thừa để giữ message và HTTP status. Không có property hoặc constructor riêng. Model trả DTO phiên. Session/CSRF ở chương 7.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`batDauPhienXacThuc(): void`](../app/Core/XacThuc.php#L7) | — | `void` | Mở phiên cookie-only khi cần | session_name, session_start | — | Khởi tạo Session và cookie |
| [`layCsrfToken(): string`](../app/Core/XacThuc.php#L22) | — | `string` | Lấy hoặc sinh CSRF từ random_bytes(32) | batDauPhienXacThuc | — | Có thể ghi $_SESSION |
| [`kiemTraCsrf(): void`](../app/Core/XacThuc.php#L28) | — | `void` | So header với token của phiên, sai trả 403 | layCsrfToken, hash_equals | — | Có thể bootstrap token |
| [`ketThucPhienXacThuc(): void`](../app/Core/XacThuc.php#L35) | — | `void` | Kết thúc phiên đang dùng | batDauPhienXacThuc, setcookie, session_destroy | — | Xóa state và cookie phiên |
| [`nguoiDungHienTai(): ?array`](../app/Core/XacThuc.php#L45) | — | `?array` | Đối chiếu account_id và stamp với DB | timTaiKhoanTheoMa, session_regenerate_id | Tai_Khoan, hồ sơ và vai trò | Xóa phiên lỗi và đổi mã phiên |
| [`yeuCauDangNhap(): array`](../app/Core/XacThuc.php#L59) | — | `array` | Trả DTO đối với phiên hợp lệ hoặc lỗi 401 | nguoiDungHienTai | Qua TaiKhoan | — |
| [`yeuCauVaiTro(array $roles): array`](../app/Core/XacThuc.php#L64) | `$roles` | `array` | Thêm kiểm tra danh sách vai trò hoặc 403 | yeuCauDangNhap | Qua TaiKhoan | — |
| [`kiemTraPhamViDuLieu(?string $customerId, ?string $branchId): void`](../app/Core/XacThuc.php#L83) | `$customerId`, `$branchId` | `void` | So chủ hoặc CN lấy từ bản ghi, VT06 qua bước scope | yeuCauDangNhap | Qua TaiKhoan | Dùng sau khi đã kiểm chức năng |

### [app/Models/TaiKhoan.php](../app/Models/TaiKhoan.php)

Nạp Config/database.php. Core/XacThuc.php, XacThucController.php và thao tác nội bộ dùng trực tiếp hoặc qua Core. SQL_DAU_XAC_THUC_TAI_KHOAN, SQL_LIEN_KET_TAI_KHOAN_NHAN_VIEN và SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP gom logic SQL dùng lại. Lock/timestamp bảo vệ quyền nội bộ khi dữ liệu đổi. Các hàm credential là dữ liệu nội bộ, DTO timTaiKhoanTheoMa mới là dữ liệu được công khai. Lỗi unique 1062 được Controller chuyển 409.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`timTaiKhoanTheoMa(string $id, string $credentialStamp, bool $lock = false): ?array`](../app/Models/TaiKhoan.php#L12) | `$id`, `$credentialStamp`, `$lock` | `?array` | Chỉ đọc DTO của account hợp lệ theo stamp, hỗ trợ khóa | database, SQL_DAU_XAC_THUC_TAI_KHOAN | Tai_Khoan, Vai_Tro, Khach_Hang, Nhan_Vien, Chi_Nhanh | Có thể khóa t và n |
| [`timThongTinDangNhap(string $identifier, bool $isEmail): ?array`](../app/Models/TaiKhoan.php#L26) | `$identifier`, `$isEmail` | `?array` | Tìm email/SĐT để kiểm mật khẩu | database | Tai_Khoan, Nhan_Vien | Kết quả nội bộ chứa hash và stamp |
| [`timTaiKhoanDuDieuKienDatLaiMatKhau(string $identifier, bool $byEmail): ?array`](../app/Models/TaiKhoan.php#L35) | `$identifier`, `$byEmail` | `?array` | Đọc credential cho tài khoản đang hoạt động, theo email hoặc ID | database | Tai_Khoan, Nhan_Vien | Kết quả nội bộ chứa hash và stamp |
| [`capNhatMatKhauKhiDatLai(array $account, string $newHash, int $expiresAt): bool`](../app/Models/TaiKhoan.php#L45) | `$account`, `$newHash`, `$expiresAt` | `bool` | Đổi hash khi token còn hạn và DB vẫn trùng email/hash/stamp | PDO::prepare, rowCount | Tai_Khoan, Nhan_Vien | UPDATE có điều kiện |
| [`capNhatMatKhauTaiKhoan(string $id, string $oldHash, string $newHash, string $credentialStamp): bool`](../app/Models/TaiKhoan.php#L57) | `$id`, `$oldHash`, `$newHash`, `$credentialStamp` | `bool` | Đổi hash khi mật khẩu cũ và stamp vẫn khớp | PDO::prepare, rowCount | Tai_Khoan, Nhan_Vien | UPDATE có điều kiện |
| [`capNhatHoSoKhachHang(string $maTK, string $maKH, string $credentialStamp, string $name, string $email, string $phone): ?array`](../app/Models/TaiKhoan.php#L66) | `$maTK`, `$maKH`, `$credentialStamp`, `$name`, `$email`, `$phone` | `?array` | Khóa cặp TK/KH rồi đồng bộ ba trường liên hệ | database, timTaiKhoanTheoMa | Tai_Khoan, Khach_Hang | Sở hữu transaction |
| [`themTaiKhoan(string $role, string $name, string $email, string $phone, string $hash): string`](../app/Models/TaiKhoan.php#L105) | `$role`, `$name`, `$email`, `$phone`, `$hash` | `string` | Tạo Ma_TK và INSERT account với hash caller đưa vào | random_bytes, database | Tai_Khoan | Tham gia transaction caller |
| [`capNhatLienHeTaiKhoanNhanVien(string $id, string $name, string $email, string $phone): void`](../app/Models/TaiKhoan.php#L114) | `$id`, `$name`, `$email`, `$phone` | `void` | Đổi liên hệ và tăng revision ở Ngay_Cap_Nhat | database, SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP | Tai_Khoan | Ghi tài khoản |
| [`capNhatLienHeCaNhanNhanVien(string $id, string $stamp, string $name, string $email, string $phone): ?array`](../app/Models/TaiKhoan.php#L121) | `$id`, `$stamp`, `$name`, `$email`, `$phone` | `?array` | Kiểm stamp dưới khóa và lấy DTO/stamp mới | timTaiKhoanTheoMa, capNhatLienHeTaiKhoanNhanVien, timTaiKhoanDuDieuKienDatLaiMatKhau | Tai_Khoan, Nhan_Vien | Sở hữu transaction |
| [`capNhatQuyenTaiKhoanNhanVien(string $id, ?string $role, ?string $status): void`](../app/Models/TaiKhoan.php#L147) | `$id`, `$role`, `$status` | `void` | Đổi role/status nếu có, luôn tăng revision | database | Tai_Khoan | Ghi tài khoản và ảnh hưởng phiên |
| [`taoTaiKhoanKhachHang(string $name, string $email, string $phone, string $hash): array`](../app/Models/TaiKhoan.php#L154) | `$name`, `$email`, `$phone`, `$hash` | `array` | Tạo cặp tài khoản/hồ sơ khách cùng nhau | themTaiKhoan, database | Tai_Khoan, Khach_Hang | Sở hữu transaction |

### [app/Controllers/XacThucController.php](../app/Controllers/XacThucController.php)

Nạp Core/XacThuc.php và Services/GuiMailDatLaiMatKhau.php. xac-thuc.php gọi trực tiếp. Nhân viên và khách tại quầy dùng lại helper. Hai hằng THOI_HAN_DAT_LAI_MAT_KHAU và MUC_DICH_DAT_LAI_MAT_KHAU khóa mục đích và thời hạn token. Controller dùng LoiXacThuc cho 400, 401, 403, 409, 503. Register, login, profile và reset có ví dụ ở chương 8.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`layTruongXacThuc(array $body, string $key): string`](../app/Controllers/XacThucController.php#L9) | `$body`, `$key` | `string` | Lấy trường bắt buộc kiểu string | isset, is_string | — | 400 với input sai |
| [`emailHopLe(string $value): bool`](../app/Controllers/XacThucController.php#L17) | `$value` | `bool` | Kiểm định dạng và tối đa 254 byte | filter_var | — | — |
| [`soDienThoaiHopLe(string $value): bool`](../app/Controllers/XacThucController.php#L22) | `$value` | `bool` | Kiểm 10 chữ số bắt đầu bằng 0 | preg_match | — | — |
| [`xacNhanMatKhau(array $body): string`](../app/Controllers/XacThucController.php#L27) | `$body` | `string` | Kiểm xác nhận, độ dài 6 ký tự đến 72 byte và NUL | layTruongXacThuc | — | 400 với input sai |
| [`dangKyTaiKhoan(array $body): array`](../app/Controllers/XacThucController.php#L39) | `$body` | `array` | Validate rồi tạo khách VT01 | layTruongXacThuc, xacNhanMatKhau, taoTaiKhoanKhachHang | Tai_Khoan, Khach_Hang | 201 qua endpoint, 409 khi trùng |
| [`dangNhapTaiKhoan(array $body): array`](../app/Controllers/XacThucController.php#L58) | `$body` | `array` | Ưu tiên identifier và dùng email legacy khi thiếu. Xác minh hash và trạng thái | timThongTinDangNhap, password_verify, timTaiKhoanTheoMa | Tai_Khoan và liên kết | Đổi session ID, lưu stamp |
| [`capNhatHoSoCaNhan(array $body): array`](../app/Controllers/XacThucController.php#L86) | `$body` | `array` | Chỉ nhận name/email/phone của phiên sáu vai trò | yeuCauDangNhap, capNhatHoSoKhachHang, capNhatLienHeCaNhanNhanVien | Tai_Khoan, Khach_Hang hoặc Nhan_Vien | Ghi liên hệ, cập nhật stamp phiên nhân viên |
| [`doiMatKhauCaNhan(array $body): void`](../app/Controllers/XacThucController.php#L125) | `$body` | `void` | Xác minh mật khẩu cũ và ghi hash mới với điều kiện stamp | timTaiKhoanDuDieuKienDatLaiMatKhau, password_verify, capNhatMatKhauTaiKhoan | Tai_Khoan | Phiên/token cũ mất hiệu lực, endpoint đóng phiên |
| [`layKhoaDatLaiMatKhau(): string`](../app/Controllers/XacThucController.php#L150) | — | `string` | Đọc 64 ký tự hex từ cấu hình | hex2bin | — | 503 khi thiếu hoặc sai |
| [`kyTokenDatLaiMatKhau(string $payload, array $account, string $key): string`](../app/Controllers/XacThucController.php#L159) | `$payload`, `$account`, `$key` | `string` | Ký payload, email, hash, thêm stamp cho nội bộ | hash_hmac | Thông tin account từ Model | — |
| [`ghiNhanLuotDatLaiMatKhau(string $scope, string $id, string $key, int $limit): bool`](../app/Controllers/XacThucController.php#L170) | `$scope`, `$id`, `$key`, `$limit` | `bool` | Bộ đếm IP/tài khoản với khóa file, dọn bucket hết hạn | flock, hash_hmac, fopen | — | Ghi quota.json bên ngoài DB |
| [`yeuCauDatLaiMatKhau(array $body, ?string $expectedAccountId = null): bool`](../app/Controllers/XacThucController.php#L206) | `$body`, `$expectedAccountId` | `bool` | Validate, mở SMTP, áp quota và phát link nếu account đủ điều kiện | taoMailerDatLaiMatKhau, timTaiKhoanDuDieuKienDatLaiMatKhau, guiEmailDatLaiMatKhau | Tai_Khoan và liên kết | Có thể gửi mail và ghi quota, đóng SMTP |
| [`docDuLieuTokenDatLaiMatKhau(string $payload): ?array`](../app/Controllers/XacThucController.php#L249) | `$payload` | `?array` | Đọc claims base64url và kiểm TTL, mục đích, nonce | base64_decode, json_decode | — | null nếu sai |
| [`datLaiMatKhauBangToken(array $body): void`](../app/Controllers/XacThucController.php#L264) | `$body` | `void` | Kiểm token và chữ ký rồi đổi hash một cách có điều kiện | timTaiKhoanDuDieuKienDatLaiMatKhau, kyTokenDatLaiMatKhau, capNhatMatKhauKhiDatLai | Tai_Khoan | Hash mới vô hiệu token cũ |

### [app/Services/GuiMailDatLaiMatKhau.php](../app/Services/GuiMailDatLaiMatKhau.php)

Import PHPMailer, SMTP và alias MailException. taoMailerDatLaiMatKhau() nạp vendor/autoload.php có điều kiện. XacThucController gọi cả ba hàm. Không có truy vấn DB hoặc transaction trong Service. PHPMailer có property cấu hình Host, Port, SMTPSecure, SMTPAuth, Timeout, CharSet, Body và AltBody. Code cấu hình STARTTLS, tắt SMTP debug và đổi lỗi mail sang LoiXacThuc 503. Ví dụ qua `quen-mat-khau` hoặc action `them` của nhân viên với `delivery=email`.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`taoMailerDatLaiMatKhau(): PHPMailer`](../app/Services/GuiMailDatLaiMatKhau.php#L8) | — | `PHPMailer` | Kiểm env và tạo PHPMailer để gửi SMTP STARTTLS | vendor/autoload.php, PHPMailer | — | Nạp thư viện khi cần, 503 nếu thiếu cấu hình |
| [`ketNoiSmtpDatLaiMatKhau(PHPMailer $mailer): void`](../app/Services/GuiMailDatLaiMatKhau.php#L49) | `$mailer` | `void` | Mở kết nối SMTP và xử lý lỗi TLS/relay | PHPMailer::smtpConnect | — | I/O mạng, lỗi chuyển LoiXacThuc 503 |
| [`guiEmailDatLaiMatKhau(PHPMailer $mailer, string $recipient, string $link): void`](../app/Services/GuiMailDatLaiMatKhau.php#L61) | `$mailer`, `$recipient`, `$link` | `void` | Khai báo người nhận, HTML escaped, AltBody và gửi | htmlspecialchars, PHPMailer::send | — | I/O SMTP |

### [app/Controllers/DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php)

Nạp Core/XacThuc.php và Models/DiaChiKhachHang.php. dia-chi.php gọi. Lấy Ma_KH từ Session. Địa chỉ ngoài chủ là 404. Body theo kiemTraDuLieuDiaChi(). Các POST chạy READ COMMITTED và khóa Khach_Hang trước. Ví dụ set-default ở chương 3.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docMaDiaChi(mixed $id): string`](../app/Controllers/DiaChiKhachHangController.php#L6) | `$id` | `string` | Kiểm chuỗi số tới giới hạn BIGINT UNSIGNED | preg_match, strcmp | — | 400 nếu ID sai |
| [`kiemTraDuLieuDiaChi(array $body): array`](../app/Controllers/DiaChiKhachHangController.php#L15) | `$body` | `array` | Kiểm trường bắt buộc, tối đa, SĐT, loại địa chỉ | mb_strlen | — | 400 nếu sai hoặc có trường ngoài hợp đồng |
| [`xuLyYeuCauDiaChi(string $action, mixed $queryId, array $body): ?array`](../app/Controllers/DiaChiKhachHangController.php#L42) | `$action`, `$queryId`, `$body` | `?array` | Kiểm VT01 và chủ. Điều phối CRUD/đặt mặc định | yeuCauVaiTro, khoaHoSoChuDiaChi, timDiaChiCuaKhachHang, datDiaChiMacDinh | Dia_Chi_KH, Khach_Hang | Transaction READ COMMITTED với ghi |

### [app/Models/DiaChiKhachHang.php](../app/Models/DiaChiKhachHang.php)

Nạp Config/database.php. Controller địa chỉ gọi. COT_DIA_CHI_KHACH_HANG đặt hình dạng DTO. Xuất Ma_DC dạng string tránh mất chính xác. Model tham gia transaction của Controller.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`chuanHoaDuLieuDiaChi(array $row): array`](../app/Models/DiaChiKhachHang.php#L7) | `$row` | `array` | Giữ Ma_DC dạng chuỗi, Mac_Dinh dạng boolean | Ép kiểu PHP | — | — |
| [`danhSachDiaChiKhachHang(string $maKH): array`](../app/Models/DiaChiKhachHang.php#L14) | `$maKH` | `array` | Đọc địa chỉ thuộc khách, mặc định đứng trước | chuanHoaDuLieuDiaChi, database | Dia_Chi_KH | — |
| [`timDiaChiCuaKhachHang(string $maKH, string $maDC, bool $lock = false): ?array`](../app/Models/DiaChiKhachHang.php#L22) | `$maKH`, `$maDC`, `$lock` | `?array` | Đọc một địa chỉ theo chủ và mã | chuanHoaDuLieuDiaChi, database | Dia_Chi_KH | Có thể khóa hàng |
| [`khoaHoSoChuDiaChi(string $maKH, string $maTK): bool`](../app/Models/DiaChiKhachHang.php#L33) | `$maKH`, `$maTK` | `bool` | Khóa khách theo Ma_KH và Ma_TK phiên | PDO FOR UPDATE | Khach_Hang | Tuần tự hóa thao tác địa chỉ của cùng khách |
| [`khachHangCoDiaChi(string $maKH): bool`](../app/Models/DiaChiKhachHang.php#L40) | `$maKH` | `bool` | Kiểm có ít nhất một địa chỉ sau khi đã khóa khách | PDO::fetchColumn | Dia_Chi_KH | — |
| [`themDiaChiKhachHang(string $maKH, array $fields): string`](../app/Models/DiaChiKhachHang.php#L47) | `$maKH`, `$fields` | `string` | INSERT địa chỉ, trả ID mới từ PDO | PDO::lastInsertId | Dia_Chi_KH | Giữ giá trị mặc định SQL nếu bỏ loại |
| [`capNhatDiaChiKhachHang(string $maKH, string $maDC, array $fields): void`](../app/Models/DiaChiKhachHang.php#L59) | `$maKH`, `$maDC`, `$fields` | `void` | Ghi địa chỉ có điều kiện theo chủ, giữ loại nếu bỏ field | PDO::execute | Dia_Chi_KH | Sửa một địa chỉ |
| [`xoaDiaChiKhachHang(string $maKH, string $maDC): void`](../app/Models/DiaChiKhachHang.php#L69) | `$maKH`, `$maDC` | `void` | Xóa vật lý địa chỉ theo chủ và ID | PDO::execute | Dia_Chi_KH | Xóa hàng |
| [`datDiaChiMacDinh(string $maKH, string $maDC): void`](../app/Models/DiaChiKhachHang.php#L75) | `$maKH`, `$maDC` | `void` | Bỏ cờ cũ và nâng cờ mới | PDO::execute | Dia_Chi_KH | Hai UPDATE trong transaction của Controller |

### [app/Controllers/ThuCungController.php](../app/Controllers/ThuCungController.php)

Nạp Core/XacThuc.php và Models/ThuCung.php. thu-cung.php gọi. VT01, ID của chủ. POST có transaction. Chặn hồ sơ hoạt động có lịch mở bằng 409, quản lý ẩn/xóa/khôi phục và trả DTO hoặc null. Ví dụ chương 8.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docMaThuCung(mixed $id): string`](../app/Controllers/ThuCungController.php#L6) | `$id` | `string` | Kiểm ID thú cưng 1–20 ký tự | preg_match | — | 400 nếu sai |
| [`kiemTraDuLieuThuCung(array $body, bool $creating): array`](../app/Controllers/ThuCungController.php#L14) | `$body`, `$creating` | `array` | Map input sang cột đã cho phép, kiểm loài, ngày, cân nặng | mb_strlen, checkdate | — | 400 khi sai |
| [`xuLyYeuCauThuCung(string $action, mixed $queryId, array $body): ?array`](../app/Controllers/ThuCungController.php#L74) | `$action`, `$queryId`, `$body` | `?array` | CRUD theo chủ và quyết định xóa/ẩn/khôi phục | yeuCauVaiTro, timThuCungCuaKhachHang, layTrangThaiLichDatCuaThuCung | Thu_Cung và lịch/phân công | Transaction khi ghi |

### [app/Models/ThuCung.php](../app/Models/ThuCung.php)

Nạp Config/database.php. Controller thú cưng gọi. timThuCungCuaKhachHang(..., true) là lookup để consumer lịch dùng cùng PDO. Ba hằng chọn cột, cột sửa được và điều kiện lịch mở. Kiểm cả lịch cha, chi tiết và phân công. Tùy nhánh dùng khóa hàng hoặc chỉ đọc. Không ghi file ảnh.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`chuanHoaDuLieuThuCung(array $row): array`](../app/Models/ThuCung.php#L22) | `$row` | `array` | Giữ decimal cân nặng dạng chuỗi và cờ boolean | Ép kiểu PHP | — | — |
| [`danhSachThuCungCuaKhachHang(string $maKH, bool $active = true): array`](../app/Models/ThuCung.php#L29) | `$maKH`, `$active` | `array` | Danh sách hoạt động hoặc danh sách ẩn đủ khôi phục | DIEU_KIEN_THU_CUNG_CO_LICH_MO, chuanHoaDuLieuThuCung | Thu_Cung và lịch | — |
| [`timThuCungCuaKhachHang(string $maKH, string $maTC, bool $lock = false): ?array`](../app/Models/ThuCung.php#L38) | `$maKH`, `$maTC`, `$lock` | `?array` | Tìm thú theo chủ, có thể khóa trước khi ghi lịch | database, chuanHoaDuLieuThuCung | Thu_Cung | FOR UPDATE khi lock=true |
| [`themThuCungCuaKhachHang(string $maKH, array $fields): string`](../app/Models/ThuCung.php#L47) | `$maKH`, `$fields` | `string` | Sinh Ma_TC và tạo hồ sơ | random_bytes, database | Thu_Cung | INSERT |
| [`capNhatThuCungCuaKhachHang(string $maKH, string $maTC, array $fields): void`](../app/Models/ThuCung.php#L58) | `$maKH`, `$maTC`, `$fields` | `void` | Chỉ cập nhật cột được phép và thú còn hoạt động | COT_THU_CUNG_DUOC_SUA, execute | Thu_Cung | UPDATE |
| [`layTrangThaiLichDatCuaThuCung(string $maTC): array`](../app/Models/ThuCung.php#L67) | `$maTC` | `array` | Phân biệt đã có lịch và còn lịch/công việc mở | DIEU_KIEN_THU_CUNG_CO_LICH_MO | Thu_Cung, CT_Dat_DV, PC_DV, CT_TC_Dat_Phong, CT_Dat_Phong, Dat_Lich | Caller gọi sau khóa thú |
| [`capNhatTrangThaiThuCung(string $maKH, string $maTC, bool $active): void`](../app/Models/ThuCung.php#L77) | `$maKH`, `$maTC`, `$active` | `void` | Đổi cờ hoạt động theo chủ | PDO::execute | Thu_Cung | Ẩn/khôi phục, giữ khóa ngoại lịch |
| [`xoaThuCungCuaKhachHang(string $maKH, string $maTC): void`](../app/Models/ThuCung.php#L83) | `$maKH`, `$maTC` | `void` | Xóa hàng thú không có lịch | PDO::execute | Thu_Cung | DELETE trong transaction |

### [app/Controllers/SanPhamController.php](../app/Controllers/SanPhamController.php)

Nạp Core/XacThuc.php và Models/SanPham.php. san-pham.php gọi. Controller quản trị nạp để tái sử dụng helper và Model. GET công khai. Lọc input theo action, trả 400 với query/thứ tự lỗi, 404 nếu mã sản phẩm không có kết quả đủ điều kiện. Ví dụ san-pham.php?action=danh-sach&price=mid.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docMaDanhMucHoacSanPham(mixed $id, string $parameter): string`](../app/Controllers/SanPhamController.php#L6) | `$id`, `$parameter` | `string` | Kiểm ID tối đa 20 ký tự | preg_match | — | 400 nếu sai |
| [`docPhanTrangSanPham(mixed $value, string $parameter, int $max): int`](../app/Controllers/SanPhamController.php#L14) | `$value`, `$parameter`, `$max` | `int` | Kiểm page/page_size | preg_match | — | 400 nếu sai |
| [`xuLyYeuCauDanhMucSanPham(string $action, array $query): array`](../app/Controllers/SanPhamController.php#L22) | `$action`, `$query` | `array` | Chọn nhánh categories/list/detail và kiểm query | danhSachDanhMucCongKhai, danhSachSanPhamCongKhai, chiTietSanPhamCongKhai | Danh mục, SP, SKU | Chỉ đọc |

### [app/Models/SanPham.php](../app/Models/SanPham.php)

Nạp Config/database.php. Hai Controller Catalog công khai và quản trị gọi. Hằng status, loại, map sort/price và cột DTO tách hai chế độ đọc. Giá lấy dạng decimal string. Lookup sản phẩm/SKU nhận PDO caller. Phần write dựa vào transaction Controller, lỗi FK hoặc deadlock xử lý tại Controller.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`danhSachDanhMucCongKhai(): array`](../app/Models/SanPham.php#L19) | — | `array` | Đếm sản phẩm bán được theo danh mục | DIEU_KIEN_SAN_PHAM_DUOC_BAN, prepare | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | — |
| [`danhSachSanPhamCongKhai(?string $categoryId, string $keyword, ?string $price, string $sort, int $page, int $pageSize): array`](../app/Models/SanPham.php#L29) | `$categoryId`, `$keyword`, `$price`, `$sort`, `$page`, `$pageSize` | `array` | Filter giá/từ khóa/danh mục, sắp xếp và phân trang | SAP_XEP_SAN_PHAM_CONG_KHAI, LOC_GIA_SAN_PHAM_CONG_KHAI, bindValue | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | — |
| [`chiTietSanPhamCongKhai(string $maSP): ?array`](../app/Models/SanPham.php#L82) | `$maSP` | `?array` | Trả chi tiết sản phẩm bán được và SKU hoạt động | SQL_LIEN_KET_SKU_HOAT_DONG, prepare | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | — |
| [`danhSachDanhMucQuanTri(): array`](../app/Models/SanPham.php#L119) | — | `array` | Trả danh mục gồm cột nội bộ và số SP | COT_DANH_MUC_SAN_PHAM, database | Danh_Muc_San_Pham, San_Pham | — |
| [`timDanhMucTheoMa(string $id, bool $lock = false): ?array`](../app/Models/SanPham.php#L127) | `$id`, `$lock` | `?array` | Đọc một danh mục, khóa khi được yêu cầu | COT_DANH_MUC_SAN_PHAM, fetch | Danh_Muc_San_Pham, San_Pham | Có thể khóa |
| [`danhSachSanPhamQuanTri(array $filters, int $page, int $size): array`](../app/Models/SanPham.php#L135) | `$filters`, `$page`, `$size` | `array` | Tra danh sách cả mục đã ngừng và chưa có SKU | CTE, SAP_XEP_SAN_PHAM_QUAN_TRI, bindValue | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | — |
| [`timSanPhamTheoMa(PDO $pdo, string $id, bool $lock = false): ?array`](../app/Models/SanPham.php#L180) | `$pdo`, `$id`, `$lock` | `?array` | Đọc chi tiết SP qua PDO caller, tùy chọn khóa p | PDO::prepare | San_Pham, Danh_Muc_San_Pham | Có thể khóa SP |
| [`timSkuSanPham(PDO $pdo, string $id, bool $lock = false): ?array`](../app/Models/SanPham.php#L189) | `$pdo`, `$id`, `$lock` | `?array` | Đọc SKU kèm trạng thái và loại SP cha | COT_DOC_SKU, PDO::prepare | Phien_Ban_SP, San_Pham | Có thể khóa SKU và cha |
| [`danhSachSkuCuaSanPham(PDO $pdo, string $id, bool $lock = false): array`](../app/Models/SanPham.php#L197) | `$pdo`, `$id`, `$lock` | `array` | Đọc các SKU của một sản phẩm | COT_DOC_SKU, PDO::prepare | Phien_Ban_SP | Có thể khóa tập SKU |
| [`coRangBuocNgungBan(PDO $pdo, string $id, ?string $maSKU = null): bool`](../app/Models/SanPham.php#L205) | `$pdo`, `$id`, `$maSKU` | `bool` | Kiểm tồn/giữ chỗ, phiếu, đơn/trả mở và định mức | FOR UPDATE, fetchColumn | Ton_Kho, CT_PNH, CT_Kiem_Ke, Hao_Hut_Vat_Tu, CT_Don_Hang, CT_Tra_Hang, Dinh_Muc_Vat_Tu_DV và bảng cha | Khóa các bản ghi liên quan |
| [`luuBanGhiQuanTriSanPham(PDO $pdo, string $entity, string $id, array $fields, bool $create = false): void`](../app/Models/SanPham.php#L242) | `$pdo`, `$entity`, `$id`, `$fields`, `$create` | `void` | Ghi bảng và cột do action đã map | match, PDO::prepare | Danh_Muc_San_Pham hoặc San_Pham hoặc Phien_Ban_SP | INSERT/UPDATE |
| [`trungPhanLoaiSku(PDO $pdo, string $maSP, string $id, array $variant): bool`](../app/Models/SanPham.php#L259) | `$pdo`, `$maSP`, `$id`, `$variant` | `bool` | So tổ hợp tên, size, màu trong cùng SP, kể cả NULL | So NULL bằng toán tử <=> | Phien_Ban_SP | Đọc có khóa |
| [`danhSachKhoKhoiTaoSku(PDO $pdo): array`](../app/Models/SanPham.php#L267) | `$pdo` | `array` | Đọc mọi CN và kho tương ứng kèm trạng thái | LEFT JOIN, FOR UPDATE | Chi_Nhanh, Kho | Khóa tập cần kiểm |
| [`khoiTaoTonKhoSku(PDO $pdo, string $maSKU, array $cacMaKho): void`](../app/Models/SanPham.php#L273) | `$pdo`, `$maSKU`, `$cacMaKho` | `void` | Tạo từng khóa ghép Ma_Kho/Ma_SKU bằng thông số mặc định | PDO::prepare, execute | Ton_Kho | INSERT trong cùng transaction tạo SKU |
| [`skuCoLichSuGiaoDich(PDO $pdo, string $id): bool`](../app/Models/SanPham.php#L281) | `$pdo`, `$id` | `bool` | Kiểm SKU đã có dấu vết nghiệp vụ qua nhiều bảng | SELECT 1 LIMIT 1 FOR UPDATE | CT_Don_Hang, CT_PNH, CT_Kiem_Ke, Bien_Dong_TK, Hao_Hut_Vat_Tu | Đọc có khóa |
| [`xoaSkuChuaSuDung(PDO $pdo, string $id): void`](../app/Models/SanPham.php#L293) | `$pdo`, `$id` | `void` | Xóa dòng giỏ, dòng tồn đủ điều kiện và SKU | DELETE có tham số | CT_Gio_Hang, Ton_Kho, Phien_Ban_SP | Có thể rollback toàn bộ nếu FK còn chặn |

### [app/Controllers/NhanVienController.php](../app/Controllers/NhanVienController.php)

Nạp XacThucController.php và Models/NhanVien.php. nhan-vien.php gọi. Hằng liệt kê role vận hành, role quản lý, trạng thái tài khoản và làm việc. Bảo vệ actor có Ma_NV. 403 khi vượt CN, 404 khi mục tiêu ngoài tầng quản lý, 409 khi còn việc/trùng/FK khóa. Mail ra sau commit.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docMaQuanLyNhanVien(mixed $value, string $field): string`](../app/Controllers/NhanVienController.php#L11) | `$value`, `$field` | `string` | Kiểm mã nhân viên hoặc CN trong giới hạn | preg_match | — | 400 nếu sai |
| [`docPhanTrangNhanVien(mixed $value, string $field, int $max): int`](../app/Controllers/NhanVienController.php#L19) | `$value`, `$field`, `$max` | `int` | Kiểm phân trang | preg_match | — | 400 nếu sai |
| [`kiemTraLienHeNhanVien(array $body): array`](../app/Controllers/NhanVienController.php#L27) | `$body` | `array` | Validate tên, email và SĐT nhân viên | layTruongXacThuc, emailHopLe, soDienThoaiHopLe | — | 400 nếu sai |
| [`kiemTraDuLieuNhanVien(array $body, ?array $record = null): array`](../app/Controllers/NhanVienController.php#L39) | `$body`, `$record` | `array` | Kiểm ngày sinh/ngày làm, độ dài, CCCD tùy trường | checkdate, mb_strlen | — | Chỉ xuất field đã nhận |
| [`timNhanVienTrongPhamVi(string $id, array $actor, bool $lock, bool $sensitive = false): array`](../app/Controllers/NhanVienController.php#L81) | `$id`, `$actor`, `$lock`, `$sensitive` | `array` | Đọc đích, kiểm role cấp dưới và CN | timHoSoNhanVien, kiemTraPhamViDuLieu | Nhan_Vien, Tai_Khoan, Vai_Tro, Chi_Nhanh | Có thể khóa đích |
| [`docYeuCauDanhSachNhanVien(array $actor, array $query): array`](../app/Controllers/NhanVienController.php#L92) | `$actor`, `$query` | `array` | Kiểm phân trang, lọc và buộc phạm vi VT05 | docPhanTrangNhanVien, danhSachNhanVien, kiemTraPhamViDuLieu | Nhan_Vien và liên kết | — |
| [`doiVaiTroNhanVien(array $target, string $role): void`](../app/Controllers/NhanVienController.php#L119) | `$target`, `$role` | `void` | Cấp vai trò vận hành hoặc bổ nhiệm VT05 đủ điều kiện | timChiNhanhDangHoatDong, chiNhanhCoQuanLy, nhanVienCoViecDangXuLy, capNhatQuyenTaiKhoanNhanVien | Nhan_Vien, Tai_Khoan, Chi_Nhanh và công việc | Đổi role, tăng revision trong transaction của xuLyYeuCauNhanVien |
| [`doiTrangThaiTaiKhoanNhanVien(array $target, string $status): void`](../app/Controllers/NhanVienController.php#L143) | `$target`, `$status` | `void` | Khóa/mở tài khoản VT02–VT04 theo điều kiện | nhanVienCoViecDangXuLy, timChiNhanhDangHoatDong, capNhatQuyenTaiKhoanNhanVien | Tai_Khoan, Nhan_Vien, Chi_Nhanh và công việc | Ghi trạng thái và tăng revision |
| [`xuLyYeuCauNhanVien(string $action, array $query, array $body): array`](../app/Controllers/NhanVienController.php#L164) | `$action`, `$query`, `$body` | `array` | Điều phối CRUD có giới hạn, role, status, transfer và cấp thông tin đăng nhập | yeuCauVaiTro, timNhanVienTrongPhamVi, themTaiKhoan, chuyenChiNhanhNhanVien, yeuCauDatLaiMatKhau | Tai_Khoan, Nhan_Vien, Chi_Nhanh và công việc | Transaction ghi, mail sau commit |

### [app/Models/NhanVien.php](../app/Models/NhanVien.php)

Nạp Config/database.php. Controller nhân viên gọi. COT_DANH_SACH_NHAN_VIEN và NGUON_DOC_NHAN_VIEN chọn DTO. TRUONG_HO_SO_NHAN_VIEN map cột. timHoSoNhanVien có cờ sensitive chỉ được Controller bật cho detail đã kiểm phạm vi. Query nhanVienCoViecDangXuLy dùng EXISTS, phần kiểm quyền do caller sở hữu.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`danhSachNhanVien(bool $global, ?string $branch, array $filters, int $page, int $size): array`](../app/Models/NhanVien.php#L14) | `$global`, `$branch`, `$filters`, `$page`, `$size` | `array` | Lọc roster, scope, phân trang | CTE, bindValue, fetchAll | Nhan_Vien, Tai_Khoan, Vai_Tro, Chi_Nhanh | — |
| [`timHoSoNhanVien(string $maNV, bool $lock = false, bool $sensitive = false): ?array`](../app/Models/NhanVien.php#L53) | `$maNV`, `$lock`, `$sensitive` | `?array` | Đọc hồ sơ hợp nhất, tùy chọn khóa hoặc trường nhạy cảm | NGUON_DOC_NHAN_VIEN, database | Nhan_Vien, Tai_Khoan, Vai_Tro, Chi_Nhanh | Có thể khóa t và n |
| [`chuyenChiNhanhNhanVien(string $id, string $branch): void`](../app/Models/NhanVien.php#L62) | `$id`, `$branch` | `void` | Ghi CN đích đã xác định trong transaction | PDO::execute | Nhan_Vien | Chỉ đổi hồ sơ nhân viên |
| [`timChiNhanhDangHoatDong(string $maCN): ?string`](../app/Models/NhanVien.php#L68) | `$maCN` | `?string` | Lấy mã CN chuẩn khi còn hoạt động | PDO::fetchColumn | Chi_Nhanh | Khóa bản ghi |
| [`themHoSoNhanVien(string $maTK, string $branch, array $profile): string`](../app/Models/NhanVien.php#L76) | `$maTK`, `$branch`, `$profile` | `string` | Sinh mã NV và gắn account/CN | random_bytes, PDO::execute | Nhan_Vien | INSERT |
| [`capNhatHoSoNhanVien(string $id, array $profile): void`](../app/Models/NhanVien.php#L86) | `$id`, `$profile` | `void` | Ghi trường hồ sơ whitelist theo action | TRUONG_HO_SO_NHAN_VIEN, prepare | Nhan_Vien | UPDATE một phần |
| [`chiNhanhCoQuanLy(string $branch): bool`](../app/Models/NhanVien.php#L99) | `$branch` | `bool` | Kiểm VT05 đã gắn chi nhánh dưới khóa | PDO::fetchColumn | Nhan_Vien, Tai_Khoan | Dùng trong giao dịch bổ nhiệm |
| [`nhanVienCoViecDangXuLy(string $id): bool`](../app/Models/NhanVien.php#L107) | `$id` | `bool` | Kiểm công việc chưa đóng có gắn Ma_NV | CTE và EXISTS | Lịch, phân công, kho, đơn/trả và Thanh_Toan | Đọc điều kiện bàn giao |

### [app/Controllers/KhachHangController.php](../app/Controllers/KhachHangController.php)

Nạp XacThucController.php và Models/KhachHang.php. khach-hang.php gọi. VT02/05 cần Ma_NV và CN. VT06 toàn hệ thống. luuHoSoKhachTaiQuay khóa actor và đích khi sửa. VT02 nhận DTO tối thiểu. 404 khi hồ sơ ngoài phạm vi sửa/đọc.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docMaDanhBaKhachHang(mixed $value, string $field): string`](../app/Controllers/KhachHangController.php#L6) | `$value`, `$field` | `string` | Kiểm mã tối đa 20 ký tự | preg_match | — | 400 nếu sai |
| [`docPhanTrangKhachHang(mixed $value, string $field, int $max): int`](../app/Controllers/KhachHangController.php#L14) | `$value`, `$field`, `$max` | `int` | Kiểm số trang dương và giới hạn | preg_match | — | 400 nếu sai |
| [`kiemTraDuLieuKhachTaiQuay(array $body, bool $create): array`](../app/Controllers/KhachHangController.php#L22) | `$body`, `$create` | `array` | Map tên/liên hệ/địa chỉ/ghi chú sang cột cố định | soDienThoaiHopLe, emailHopLe | — | 400 nếu sai |
| [`luuHoSoKhachTaiQuay(array $actor, ?string $branch, ?string $id, array $fields): array`](../app/Controllers/KhachHangController.php#L49) | `$actor`, `$branch`, `$id`, `$fields` | `array` | Kiểm lại actor dưới khóa, tạo offline hoặc sửa đúng scope | timTaiKhoanTheoMa, timHoSoKhachHang, themHoSoKhachTaiQuay, capNhatHoSoKhachTaiQuay | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Transaction, chặn sửa liên hệ khách online |
| [`xuLyYeuCauKhachHang(string $action, array $query, array $body = []): array`](../app/Controllers/KhachHangController.php#L82) | `$action`, `$query`, `$body` | `array` | Kiểm role, hồ sơ và CN, chọn DTO phù hợp | yeuCauVaiTro, kiemTraPhamViDuLieu, danhSachKhachHang, luuHoSoKhachTaiQuay | Khach_Hang và giao dịch | GET chỉ đọc, POST gọi hàm ghi |

### [app/Models/KhachHang.php](../app/Models/KhachHang.php)

Nạp Config/database.php. Controller khách gọi. DIEU_KIEN_LIEN_KET_KHACH_HANG loại liên kết sai role. PHAM_VI_KHACH_HANG_THEO_CHI_NHANH kiểm EXISTS Don_Hang/Dat_Lich. Lookup nhận PDO của caller. Phân trang có tổng sau filter.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`timHoSoKhachHang(PDO $pdo, string $maKH, ?string $maCN = null, bool $lock = false): ?array`](../app/Models/KhachHang.php#L18) | `$pdo`, `$maKH`, `$maCN`, `$lock` | `?array` | Đọc một hồ sơ và tùy chọn điều kiện giao dịch tại CN | PHAM_VI_KHACH_HANG_THEO_CHI_NHANH, prepare, fetch | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Có thể khóa k |
| [`themHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void`](../app/Models/KhachHang.php#L31) | `$pdo`, `$id`, `$fields` | `void` | INSERT hồ sơ với tập cột đã được Controller map | PDO::prepare | Khach_Hang | Ma_TK theo mặc định NULL |
| [`capNhatHoSoKhachTaiQuay(PDO $pdo, string $id, array $fields): void`](../app/Models/KhachHang.php#L39) | `$pdo`, `$id`, `$fields` | `void` | UPDATE một phần theo tập cột cho phép | PDO::prepare | Khach_Hang | Ghi theo ID đã kiểm quyền |
| [`danhSachKhachHang(?string $maCN, bool $supportOnly, array $filters, int $page, int $size): array`](../app/Models/KhachHang.php#L46) | `$maCN`, `$supportOnly`, `$filters`, `$page`, `$size` | `array` | Tra danh sách, phân trang và tìm kiếm theo quyền | CTE, bindValue, fetchAll | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | — |

### [app/Controllers/QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php)

Nạp SanPhamController.php, qua đó có Auth và SanPham Model. quan-tri-san-pham.php gọi. VT06 có hồ sơ nhân viên. Giao dịch REPEATABLE READ khi ghi, kiểm lại stamp/actor dưới khóa. Lỗi cạnh tranh và FK chuyển 409. Xem ví dụ tạo SKU ở chương 8.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`docYeuCauDanhSachSanPhamQuanTri(array $query): array`](../app/Controllers/QuanTriSanPhamController.php#L5) | `$query` | `array` | Kiểm query lọc trang nội bộ | danhSachSanPhamQuanTri, docPhanTrangSanPham | Danh mục, SP, SKU | — |
| [`kiemTraDuLieuQuanTriSanPham(string $entity, array $body, bool $create): array`](../app/Controllers/QuanTriSanPhamController.php#L30) | `$entity`, `$body`, `$create` | `array` | Kiểm body, map cột cố định, DECIMAL dạng chuỗi | docMaDanhMucHoacSanPham, preg_match, mb_strlen | — | 400 nếu thiếu hoặc sai |
| [`xuLyTrangThaiSanPhamHoacSku(PDO $pdo, string $action, string $entity, array $record, array $skus): array`](../app/Controllers/QuanTriSanPhamController.php#L75) | `$pdo`, `$action`, `$entity`, `$record`, `$skus` | `array` | Khôi phục, ngừng hoặc xóa dựa trên tồn/lịch sử | coRangBuocNgungBan, skuCoLichSuGiaoDich, xoaSkuChuaSuDung, luuBanGhiQuanTriSanPham | San_Pham, SKU, kho, chứng từ, giỏ | Ghi/xóa trong transaction của luuDuLieuQuanTriSanPham |
| [`luuDuLieuQuanTriSanPham(array $actor, string $action, ?string $id, array $body): array`](../app/Controllers/QuanTriSanPhamController.php#L114) | `$actor`, `$action`, `$id`, `$body` | `array` | Khóa actor và bản ghi, xác minh FK/biến thể và thực hiện thao tác | timTaiKhoanTheoMa, timSanPhamTheoMa, timSkuSanPham, luuBanGhiQuanTriSanPham, khoiTaoTonKhoSku | Catalog và phụ thuộc kho/bán | Sở hữu transaction REPEATABLE READ |
| [`xuLyYeuCauQuanTriSanPham(string $action, array $query, array $body = []): array`](../app/Controllers/QuanTriSanPhamController.php#L222) | `$action`, `$query`, `$body` | `array` | Chặn role ngoài VT06, phân nhánh GET và POST | yeuCauVaiTro, docYeuCauDanhSachSanPhamQuanTri, luuDuLieuQuanTriSanPham | Danh mục, SP, SKU và phụ thuộc | Điều phối |

### [public/index.php](../public/index.php)

Nạp Core/XacThuc.php và layout đã chọn. Layout tiếp tục nạp View và component. Trình duyệt gọi trực tiếp. Định nghĩa THU_MUC_GOC, THU_MUC_VIEWS và dữ liệu mẫu. Mảng $danhSachTrang là whitelist. HTTP chuyển hướng login, 403 khi role bị chặn, 404 khi route lạ, 500 khi exception hoặc file lỗi. Trả HTML, không thực hiện giao dịch.

| Chữ ký và vị trí | Tham số | Trả về | Chức năng và điều kiện | Gọi tiếp | Bảng DB | Side effect |
|---|---|---|---|---|---|---|
| [`h($value): string`](../public/index.php#L7) | `$value` | `string` | Escape HTML, đổi giá trị về string | htmlspecialchars | — | — |
| [`thamSo(string $key, string $default = ''): string`](../public/index.php#L8) | `$key`, `$default` | `string` | Đọc query string hoặc mặc định | $_GET | — | — |
| [`url(string $page, array $params = []): string`](../public/index.php#L11) | `$page`, `$params` | `string` | Dựng URL trang bằng query | http_build_query | — | — |
| [`tien($value): string`](../public/index.php#L14) | `$value` | `string` | Định dạng số cho view mẫu | number_format | — | — |
| [`anh(string $file): string`](../public/index.php#L255) | `$file` | `string` | Giải đường dẫn ảnh theo danh sách mẫu | Biến ảnh trang | — | — |
| [`icon(string $name): string`](../public/index.php#L260) | `$name` | `string` | Dựng biểu tượng từ dữ liệu SVG trong trang | Biến paths | — | — |
| [`theSanPham(array $p): void`](../public/index.php#L264) | `$p` | `void` | Render card từ dữ liệu mẫu | h, url, anh, icon, tien | — | In HTML |

### Điểm vào HTTP, cấu hình mẫu và autoload

| File | Nạp hoặc được gọi bởi | Kiểm tra, kết quả, lỗi và cách thử |
|---|---|---|
| [public/api/xac-thuc.php](../public/api/xac-thuc.php) | HTTP trực tiếp, require_once `XacThucController.php` | Kiểm method/action, gọi `dangKyTaiKhoan`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Tai_Khoan, Khach_Hang, Nhan_Vien. |
| [public/api/dia-chi.php](../public/api/dia-chi.php) | HTTP trực tiếp, require_once `DiaChiKhachHangController.php` | Kiểm method/action, gọi `xuLyYeuCauDiaChi`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Dia_Chi_KH, Khach_Hang. |
| [public/api/thu-cung.php](../public/api/thu-cung.php) | HTTP trực tiếp, require_once `ThuCungController.php` | Kiểm method/action, gọi `xuLyYeuCauThuCung`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Thu_Cung, các bảng đặt lịch. |
| [public/api/san-pham.php](../public/api/san-pham.php) | HTTP trực tiếp, require_once `SanPhamController.php` | Kiểm method/action, gọi `xuLyYeuCauDanhMucSanPham`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP. |
| [public/api/nhan-vien.php](../public/api/nhan-vien.php) | HTTP trực tiếp, require_once `NhanVienController.php` | Kiểm method/action, gọi `xuLyYeuCauNhanVien`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc. |
| [public/api/khach-hang.php](../public/api/khach-hang.php) | HTTP trực tiếp, require_once `KhachHangController.php` | Kiểm method/action, gọi `xuLyYeuCauKhachHang`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich. |
| [public/api/quan-tri-san-pham.php](../public/api/quan-tri-san-pham.php) | HTTP trực tiếp, require_once `QuanTriSanPhamController.php` | Kiểm method/action, gọi `xuLyYeuCauQuanTriSanPham`. Trả JSON, bắt LoiXacThuc hoặc 500. Bảng ở chương 10 nêu body, quyền và trạng thái. DB qua Controller/Model gồm Danh mục, sản phẩm, SKU, kho và chứng từ. |
| [routes/web.php](../routes/web.php) | PHP có thể require để lấy mảng | File trả metadata route tham chiếu. `public/index.php` hiện tự khai báo whitelist. |
| [Config/database.example.php](../Config/database.example.php) | Người phát triển dùng làm mẫu | Trả mảng có host, port, user, password. Không thực hiện kết nối. Bản sao local được `database()` nạp. |
| [composer.json](../composer.json), [composer.lock](../composer.lock) | Composer | Manifest đặt `php ^8.2`, OpenSSL và PHPMailer. Lockfile chốt phiên bản. Dùng `composer install` để sinh `vendor/autoload.php`. |
| `Config/database.local.php` | `database()` nạp nếu tồn tại | File cục bộ được ignore, dùng bốn khóa cấu hình từ file mẫu. Không có chữ ký PHP ứng dụng. |

### Hai đoạn code cần hiểu

Đổi revision nội bộ dùng biểu thức sau. Chọn giá trị lớn hơn giữa giờ hiện tại và phiên bản cũ cộng một giây để hai lần thay đổi liên tiếp trong cùng giây vẫn làm stamp khác. Nếu chỉ băm trạng thái và quyền hiện tại, một lần khóa rồi mở có thể đưa dữ liệu về đúng bộ giá trị trước đó. [TaiKhoan.php](../app/Models/TaiKhoan.php#L10)

```php
const SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP = 'GREATEST(CURRENT_TIMESTAMP, Ngay_Cap_Nhat + INTERVAL 1 SECOND)';
```

Khi đọc hoặc sửa địa chỉ, phép kiểm quyền sở hữu nằm trong điều kiện SQL. Nếu chỉ tra `Ma_DC`, ID hợp lệ vẫn có thể thuộc người khác. Hai placeholder nhận dữ liệu qua `execute`. `FOR UPDATE` hữu ích khi cùng PDO có transaction đang mở. [DiaChiKhachHang.php](../app/Models/DiaChiKhachHang.php#L22)

```php
    $sql = 'SELECT ' . COT_DIA_CHI_KHACH_HANG . ' FROM Dia_Chi_KH
        WHERE Ma_KH = ? AND Ma_DC = CAST(CAST(? AS CHAR) AS UNSIGNED)';
    $stmt = database()->prepare($sql . ($lock ? ' FOR UPDATE' : ''));
    $stmt->execute([$maKH, $maDC]);
```

Ví dụ an toàn để học lookup nội bộ là đọc `timSkuSanPham($db, $id)` từ một nơi đã kiểm quyền. Trong consumer ghi, caller chịu trách nhiệm mở transaction và truyền `true` nếu cần khóa. Tránh gọi một hàm tự mở transaction, như `taoTaiKhoanKhachHang()`, bên trong transaction đang mở trên cùng PDO.

<a id="chuong-07"></a>

## Chương 7. Các thành phần dùng chung

### 7.1. Database và PDO

`database(): PDO` giữ `static $db` để Model và Controller trong cùng request làm việc trên đúng một kết nối. Hàm đọc env theo từng trường, rồi lấy giá trị từ file local hoặc mặc định. DSN cố định schema `paw_nest` và `utf8mb4`. `PDO::ATTR_ERRMODE` dùng exception, `PDO::ATTR_EMULATE_PREPARES` tắt việc PHP giả lập prepared statement, và `PDO::ATTR_DEFAULT_FETCH_MODE` lấy mảng tên cột. [Config/database.php](../Config/database.php#L4)

- `prepare()` chuẩn bị SQL có placeholder. `execute([$customerId, $addressId])` đưa dữ liệu riêng. Đây là cách tách dữ liệu người dùng khỏi cú pháp SQL, giảm nguy cơ SQL injection. Tên cột/sắp xếp đi qua map allowlist khi cần SQL động, vì placeholder chỉ thay giá trị.
- `fetch()` lấy một hàng hoặc `false`. `fetchAll()` lấy tất cả hàng của kết quả. `fetchColumn()` hữu ích cho `EXISTS` và lookup một cột. `bindValue(..., PDO::PARAM_INT)` bảo đảm `LIMIT` và `OFFSET` được bind dạng số nguyên.
- `beginTransaction()` bắt đầu một đơn vị ghi, `commit()` xác nhận toàn bộ, `rollBack()` hoàn tác các thay đổi DB khi có lỗi. `SELECT ... FOR UPDATE` giữ khóa hàng tới khi transaction đóng. Hai request đều quyết định đổi cờ trên cùng khách phải lấy cùng khóa để tuần tự.
- Quyền sở hữu transaction phải rõ ở caller. Controller địa chỉ khóa khách rồi gọi Model. Model Auth `taoTaiKhoanKhachHang()`, `capNhatHoSoKhachHang()` và `capNhatLienHeCaNhanNhanVien()` tự quản lý transaction. `timSanPhamTheoMa()`, `timSkuSanPham()` và `timHoSoKhachHang()` nhận PDO của caller, không tự commit. SMTP nằm sau transaction. [Quy ước transaction](../.agents/skills/pawnest-development/references/transaction.md)

### 7.2. Authentication, Authorization và Session

**Authentication** trả lời ai đang gọi. **Authorization** quyết định người đó được làm gì trên dữ liệu nào. Sau login, PHP tạo lại session ID. Cookie `pawnest_session` giữ ID phiên, cookie có `HttpOnly`, `SameSite=Lax`, path `/` và Secure khi server nhận HTTPS. `$_SESSION` giữ `account_id`, `credential_stamp` và `csrf`. Nơi lưu nội dung Session phụ thuộc cấu hình PHP, môi trường thử thường dùng file trong `session.save_path`. Cookie chỉ là khóa truy cập kho phiên do PHP quản lý.

`nguoiDungHienTai()` đọc mã và stamp trong phiên rồi gọi `timTaiKhoanTheoMa()` để đối chiếu DB. `yeuCauDangNhap()` trả 401 nếu không xác thực. `yeuCauVaiTro()` kiểm action bằng danh sách role do server quy định. `kiemTraPhamViDuLieu()` so Ma_KH hoặc Ma_CN lấy từ bản ghi tin cậy, VT06 qua scope sau khi quyền chức năng đã được kiểm. Controller địa chỉ/thú cưng lọc Ma_KH trực tiếp trong SQL. Danh bạ khách vận hành xác định scope CN qua đơn hoặc lịch tại CN đó.

**Credential stamp** là dấu phiên bản credential. VT01 dùng SHA-256 của hash mật khẩu. Nhân viên kết hợp hash, role, trạng thái, revision, mã nhân viên, chi nhánh và trạng thái làm việc. Mật khẩu thay đổi làm stamp khác. Với nội bộ, đổi liên hệ/role/status/CN cũng làm stamp thay đổi. Khi stamp không còn khớp, `nguoiDungHienTai()` xóa trạng thái phiên và đổi session ID. Mô hình hiện tại cần bổ sung revision khách trước khi mở khóa/mở tài khoản khách hàng theo A7.

| Mã | Quyền theo vai trò liên quan tài liệu này |
|---|---|
| VT01 | Tài khoản cá nhân, địa chỉ và thú cưng của chính mình. |
| VT02 | Lễ tân tra cứu/ghi khách trong scope, tạo khách tại quầy. |
| VT03 | Nhân viên chăm sóc. Dùng Auth cá nhân. Quyền thao tác chăm sóc thuộc phân hệ tương ứng. |
| VT04 | Nhân viên kho. Dùng Auth cá nhân. Thao tác kho phụ thuộc hợp đồng Minh. |
| VT05 | Quản lý trong CN, thao tác nhân viên VT02–VT04 được cấp và hồ sơ khách theo giao dịch. |
| VT06 | Quản trị rộng hơn theo action. Đổi role, chuyển CN được phép và quản trị Catalog. |

[Core/XacThuc.php](../app/Core/XacThuc.php) · [Model tài khoản](../app/Models/TaiKhoan.php) · [Phân quyền](PhanQuyen.md)

### 7.3. CSRF

**Cross-Site Request Forgery** là tình huống trình duyệt tự gửi cookie phiên trong một request bị kích hoạt từ ngữ cảnh khác. Với POST nghiệp vụ, PawNest cần cả cookie và giá trị `X-CSRF-Token` khớp phiên. `layCsrfToken()` lấy hoặc sinh giá trị từ `random_bytes(32)`, `kiemTraCsrf()` so qua `hash_equals()`. Khung trang nhúng giá trị cho `P.api()`. Postman dùng `csrf_token` trong JSON và cùng cookie jar.

| Tình huống | Hành vi thấy trong code |
|---|---|
| Khách gọi GET `thong-tin-ca-nhan` | Thường 401 nhưng có `csrf_token` để bootstrap POST. |
| Đăng nhập | Đổi session ID, thay `$_SESSION`, `xac-thuc.php` gọi lại `layCsrfToken()`. |
| Đăng xuất hoặc đổi mật khẩu trong phiên | `ketThucPhienXacThuc()` hủy phiên/cookie, thành công trả `csrf_token: null`. |
| Reset bằng link | Action reset giữ quy trình xác thực token reset và CSRF riêng. Thay hash làm phiên cũ bị từ chối ở lần xác thực tiếp theo. |
| Lỗi API | Nhiều endpoint trả token trong envelope lỗi. `P.api()` hiện ném lỗi trước nhánh cập nhật token cho response thất bại. |

[Auth.php](../app/Core/XacThuc.php#L22) · [Auth endpoint](../public/api/xac-thuc.php) · [Khung cửa hàng](../app/Views/layouts/KhungCuaHang.php#L43) · [Chung.js](../public/js/Chung.js#L67)

### 7.4. Mật khẩu và Gmail SMTP

`password_hash(PASSWORD_DEFAULT)` tạo chuỗi băm một chiều có thông tin thuật toán/salt. `password_verify()` xác minh mật khẩu gửi lên bằng hash. Mã hóa có thể giải ngược khi có khóa, còn code Auth xác minh mà không phục hồi mật khẩu gốc. Tạo nhân viên sinh 16 byte ngẫu nhiên rồi đổi thành 32 ký tự hex. Chế độ `show` trả giá trị một lần trong response tạo. Chế độ `email` dùng link thiết lập mật khẩu, lưu hash ngẫu nhiên lúc tạo và không đưa mật khẩu vào thư.

HMAC-SHA256 ký payload base64url cùng email và hash hiện thời, thêm stamp với nhân viên. Payload mang `sub`, `purpose`, `iat`, `exp` và `nonce`. Chữ ký chứng minh payload và ngữ cảnh account còn nguyên. Tải link dùng fragment `#token=…`, còn POST gửi token trong JSON. TTL 900 giây. Khi hash đổi, chữ ký cũ hết hiệu lực. `UPDATE` kiểm lại trạng thái hiện tại và hạn, nên hai request dùng cùng link chỉ có một lần cập nhật hợp lệ. Database giữ thông tin để kiểm chữ ký, không cần cột token. Quota dùng file có `flock`, mức 5 lần/IP và 1 lần/tài khoản trong cửa sổ 15 phút.

Composer autoload nạp PHPMailer lúc cần. Service đọc `PAWNEST_SMTP_HOST`, `PAWNEST_SMTP_PORT`, `PAWNEST_SMTP_ENCRYPTION`, `PAWNEST_SMTP_USERNAME`, `PAWNEST_SMTP_PASSWORD`, `PAWNEST_MAIL_FROM`. Cấu hình reset gồm `PAWNEST_RESET_SECRET`, `PAWNEST_RESET_URL`, tùy chọn `PAWNEST_RESET_RATE_DIR`. Code cấu hình STARTTLS cho PHPMailer. Thư HTML escape link, có `AltBody` và UTF-8. Forgot-password có thể trả 503 nếu cấu hình/kết nối/gửi lỗi. Luồng tạo nhân viên báo 201 `not_sent` khi hồ sơ đã lưu nhưng thư lỗi. [Controller Auth](../app/Controllers/XacThucController.php#L150) · [Service mail](../app/Services/GuiMailDatLaiMatKhau.php) · [Vận hành](Auth_Operations.md)

### 7.5. JSON và API

API là hợp đồng HTTP. `GET` đọc, `POST` gửi lệnh theo action mà dự án khai báo. `?action=chi-tiet&id=...` là query parameter. Request body là phần nội dung, các action ghi thường giải mã JSON object từ `php://input`. HTTP status diễn đạt kết quả kỹ thuật/nghiệp vụ. DTO là tập trường dữ liệu API trả cho caller. PawNest dùng bốn khóa `success`, `message`, `data`, `csrf_token`, trong đó `data` có thể là object, mảng hoặc null tùy action.

`P.api()` gửi `Accept`, JSON khi có body, cookie cùng origin và CSRF theo method. Khi thành công, helper lưu token mới trong bộ nhớ trang rồi trả envelope. Khi lỗi, helper ném Error có `status` cho FE hiển thị và xử lý. Hiện `XacThuc.js` gọi API Auth cho đăng nhập/đăng ký và logout. Sự có mặt của helper chưa chứng minh màn khác đã nối API. Postman gửi thẳng HTTP, đọc JSON để đối chiếu với DB thử. [Chung.js](../public/js/Chung.js#L67) · [XacThuc.js](../public/js/XacThuc.js)

<a id="chuong-08"></a>

## Chương 8. Luồng theo từng phân hệ

Các path trong bảng bắt đầu từ web root. Mã trong ví dụ là placeholder hoặc fixture. Cột kết quả mô tả `data` trong JSON envelope. Các POST dùng cookie cùng phiên và CSRF. Bảng action chi tiết ở [chương 10](#chuong-10).

| # | Phân hệ, mục tiêu và actor | Request minh họa và kết quả | Thứ tự thực thi và dữ liệu | Biên, lỗi và phần còn lại |
|---|---|---|---|---|
| 1 | Đăng ký tài khoản khách. Người dùng chưa cần đăng nhập. | `POST /api/xac-thuc.php?action=dang-ky`, JSON có `name,email,phone,password,password_confirmation`. 201 với `Ma_TK, Ma_KH, Ma_VT` là VT01. | `dangKyTaiKhoan → xacNhanMatKhau → taoTaiKhoanKhachHang → themTaiKhoan`. INSERT `Tai_Khoan` + `Khach_Hang` cùng giao dịch. | 400 với input/confirm sai, 409 trùng email/SĐT. Form FE hiện chưa gửi xác nhận phù hợp. |
| 2 | Đăng nhập bằng email hoặc SĐT. | `POST /api/xac-thuc.php?action=dang-nhap`, `{"identifier":"0900000109","password":"<mật khẩu thử>"}`. 200 DTO phiên. | `dangNhapTaiKhoan → timThongTinDangNhap → password_verify → timTaiKhoanTheoMa → session_regenerate_id`. Ghi account ID và stamp. | 400 lỗi input, 401 sai credential, 403 nếu tài khoản/nhân viên bị từ chối. Hỗ trợ email legacy khi thiếu identifier. |
| 3 | Đăng xuất. User có phiên. | `POST /api/xac-thuc.php?action=dang-xuat`, body trống. 200 với `data: null`, `csrf_token: null`. | Endpoint gọi `yeuCauDangNhap → ketThucPhienXacThuc`, xóa cookie và phiên hiện tại. | 401 khi phiên đã hết, 403 CSRF, phiên thiết bị khác vẫn có thể tồn tại. |
| 4 | Xác thực và phân quyền. | `GET /api/xac-thuc.php?action=thong-tin-ca-nhan`. 200 DTO phiên hoặc 401 cho khách. | `yeuCauDangNhap → nguoiDungHienTai → timTaiKhoanTheoMa` kiểm trạng thái và stamp rồi JOIN role/hồ sơ. Các Controller dùng `yeuCauVaiTro` và kiểm scope. | Sai role hoặc scope thường là 403, một số nghiệp vụ trả 404 để giới hạn khả năng suy ra bản ghi. |
| 5 | Quên mật khẩu. Nhận email và CSRF phiên khách hoặc đăng nhập. | `POST /api/xac-thuc.php?action=quen-mat-khau`, `{"email":"demo@example.test"}`. 200 thông báo chung, `data: null`. | `yeuCauDatLaiMatKhau → taoMailerDatLaiMatKhau → ghiNhanLuotDatLaiMatKhau → ketNoiSmtpDatLaiMatKhau → timTaiKhoanDuDieuKienDatLaiMatKhau → kyTokenDatLaiMatKhau → guiEmailDatLaiMatKhau`. | 400 email sai, 503 lỗi cấu hình/SMTP. Tài khoản lạ, khóa, vượt quota đều có thể nhận phản hồi 200 chung. FE nhận fragment PENDING. |
| 6 | Reset mật khẩu bằng link. | `POST /api/xac-thuc.php?action=dat-lai-mat-khau`, `{"token":"<token thử>","password":"<mới>","password_confirmation":"<mới>"}`. 200 `data: null`. | `datLaiMatKhauBangToken → docDuLieuTokenDatLaiMatKhau → timTaiKhoanDuDieuKienDatLaiMatKhau → kyTokenDatLaiMatKhau → capNhatMatKhauKhiDatLai`. Một UPDATE có điều kiện. | 400 token hỏng/hết hạn/đã dùng, 503 nếu khóa cấu hình thiếu với token đúng cấu trúc. |
| 7 | Đổi mật khẩu bằng credential hiện tại. | `POST /api/xac-thuc.php?action=doi-mat-khau`, body có `current_password,password,password_confirmation`. 200 `data: null`, token CSRF null. | `doiMatKhauCaNhan → timTaiKhoanDuDieuKienDatLaiMatKhau → password_verify → capNhatMatKhauTaiKhoan`. Script gọi `ketThucPhienXacThuc`. | 400 mật khẩu hiện tại/confirm sai, 401 phiên mất hiệu lực, 403 CSRF. |
| 8 | Xem/sửa liên hệ của mình, sáu role có hồ sơ hợp lệ. | `GET thong-tin-ca-nhan`, `POST cap-nhat-ho-so` trên Auth. Body `{"name":"Khách thử","email":"demo@example.test","phone":"0900000109"}`. 200 DTO user. | `capNhatHoSoCaNhan → capNhatHoSoKhachHang` đồng bộ TK/KH, hoặc `capNhatLienHeCaNhanNhanVien` cập nhật TK rồi sửa stamp phiên hiện tại. | 400 trường ngoài hợp đồng, 409 liên hệ trùng. Vai trò, CN và trạng thái ngoài phạm vi cập nhật. |
| 9 | Quản lý địa chỉ của VT01. | `POST /api/dia-chi.php?action=them` có `recipient_name,phone,address,province,ward`. 201 có `Ma_DC` string và `Mac_Dinh` boolean. | `xuLyYeuCauDiaChi → khoaHoSoChuDiaChi → themDiaChiKhachHang → datDiaChiMacDinh` nếu đây là địa chỉ đầu. GET gọi Model theo Ma_KH. | 404 ID ngoài chủ, 400 ID/field sai. C2 BLOCKED, xóa mặc định có thể còn 0 mặc định. |
| 10 | Quản lý thú cưng của VT01. | `POST /api/thu-cung.php?action=them`, `{"name":"Miu","species":"Mèo","weight_kg":"3.25"}`. 201 DTO. `GET ngung-hoat-dong` lấy danh sách khôi phục, `POST khoi-phuc&id=<Ma_TC>` trả 200 DTO hoạt động. | `xuLyYeuCauThuCung → timThuCungCuaKhachHang(..., true) → layTrangThaiLichDatCuaThuCung` trước xóa/khôi phục. Xóa trả null, xóa cứng nếu chưa có tham chiếu, ẩn nếu chỉ có lịch đóng. | 409 lịch/công việc mở hoặc tranh chấp, 404 ngoài chủ. Upload và lịch sử chi tiết từ Minh còn chờ. |
| 11 | Guard khu vực vận hành. | Request HTML theo `index.php?trang=<route>`. Redirect login với khách nếu route được đăng ký và thuộc phạm vi bảo vệ. Slug vận hành chưa đăng ký trả 404. | `nguoiDungHienTai → yeuCauVaiTro` dùng tập role cho từng route `VanHanh/`, kiểm Ma_NV/CN trước khi dựng layout. | Whitelist thực tế hiện chưa có mục VanHanh. Guard đã thử bằng route fixture, chưa phải route vận hành đầy đủ. API vận hành tự bảo vệ. |
| 12 | Catalog công khai, ai cũng đọc được. | `GET /api/san-pham.php?action=danh-sach&q=bát&page=1`. 200 gồm `items` và `pagination`. `chi-tiet&id=<Ma_SP>` có danh sách SKU bán được. | `xuLyYeuCauDanhMucSanPham → danhSachDanhMucCongKhai/danhSachSanPhamCongKhai/chiTietSanPhamCongKhai`. SELECT danh mục, SP hoạt động bán hàng/cả hai, SKU hoạt động. | 400 query sai, 404 sản phẩm không đủ điều kiện. Dữ liệu tồn theo CN thuộc Minh, nối màn FE còn chờ. |
| 13 | Quản lý tài khoản nhân viên, VT05/VT06. | `GET /api/nhan-vien.php?action=danh-sach`. `POST cap-nhat-tai-khoan&id=<Ma_NV>` gửi `name,email,phone`. 200 roster/DTO. | `xuLyYeuCauNhanVien → docYeuCauDanhSachNhanVien/timNhanVienTrongPhamVi → capNhatLienHeTaiKhoanNhanVien` khi dữ liệu đổi. | VT05 chỉ VT02–VT04 cùng CN. VT06 tra cả VT05. 409 liên hệ trùng, ngoài CN 403. |
| 14 | Cấp mật khẩu nhân viên tự động, VT05/VT06. | `POST /api/nhan-vien.php?action=them`, body `name,email,phone,role,delivery,branch_id` theo quyền. 201 có `delivery_status` và chỉ chế độ `show` có `initial_password`. | `xuLyYeuCauNhanVien → kiemTraLienHeNhanVien/kiemTraDuLieuNhanVien → themTaiKhoan → themHoSoNhanVien → commit → yeuCauDatLaiMatKhau` khi email. | 409 liên hệ/CCCD trùng. SMTP không cấp được vẫn 201 `not_sent`, dùng quên mật khẩu để gửi lại. |
| 15 | Xem và sửa hồ sơ nhân viên, VT05/VT06 theo scope. | `GET /api/nhan-vien.php?action=chi-tiet&id=<Ma_NV>`. `POST cap-nhat-ho-so&id=<Ma_NV>` với `{"address":"Địa chỉ thử","notes":null}`. | `timNhanVienTrongPhamVi → timHoSoNhanVien` hoặc `kiemTraDuLieuNhanVien → capNhatHoSoNhanVien`. | Chi tiết được cấp quyền có CCCD/lương. Sửa CCCD/lương bị từ chối, nghỉ việc BLOCKED. |
| 16 | Đổi role nhân viên. | `POST /api/nhan-vien.php?action=doi-vai-tro&id=<Ma_NV>`, `{"role":"VT03"}`. 200 DTO mới. | `timNhanVienTrongPhamVi → doiVaiTroNhanVien → nhanVienCoViecDangXuLy → capNhatQuyenTaiKhoanNhanVien`. Khi lên VT05, khóa CN và kiểm đã có quản lý. | Chỉ VT06. 409 nếu còn việc hoặc CN đã có VT05. Hạ VT05 chờ quy trình bàn giao. |
| 17 | Khóa/mở tài khoản nhân viên trong phạm vi. | `POST /api/nhan-vien.php?action=cap-nhat-trang-thai&id=<Ma_NV>`, `{"status":"Khóa"}` hoặc `"Hoạt Động"`. | `timNhanVienTrongPhamVi → doiTrangThaiTaiKhoanNhanVien → capNhatQuyenTaiKhoanNhanVien`. Kiểm công việc khi khóa và điều kiện hoạt động khi mở. | Target VT02–VT04, VT05 cùng CN hoặc VT06. Tự sửa bị từ chối. Audit và khóa khách BLOCKED. |
| 18 | Chuyển CN nhân viên. | `POST /api/nhan-vien.php?action=chuyen-chi-nhanh&id=<Ma_NV>`, `{"branch_id":"CN02"}`. 200 DTO có `Ma_CN` mới. | `xuLyYeuCauNhanVien → timNhanVienTrongPhamVi → timChiNhanhDangHoatDong → nhanVienCoViecDangXuLy → chuyenChiNhanhNhanVien → capNhatQuyenTaiKhoanNhanVien`. Ghi cùng giao dịch. | VT06 chuyển VT02–VT04 hoạt động, hai CN khác nhau và hoạt động. Còn việc 409. Chứng từ giữ CN gốc. |
| 19 | Khách hàng tại quầy. | `POST /api/khach-hang.php?action=them`, `{"name":"Khách thử","phone":"0900000109"}`. 201 DTO. `cap-nhat&id=<Ma_KH>` nhận phần trường được cấp. | `xuLyYeuCauKhachHang → kiemTraDuLieuKhachTaiQuay → luuHoSoKhachTaiQuay → timHoSoKhachHang/themHoSoKhachTaiQuay/capNhatHoSoKhachTaiQuay`. | VT02/05/06. VT02/05 cần giao dịch tại CN để xem/sửa hồ sơ có sẵn. Link tài khoản và nhìn thấy hồ sơ mới trước giao dịch PENDING. |
| 20 | Quản trị danh mục. | `POST /api/quan-tri-san-pham.php?action=them-danh-muc`, `{"name":"Đồ chơi"}`. 201 có `Ma_DM_SP`. | `xuLyYeuCauQuanTriSanPham → luuDuLieuQuanTriSanPham → kiemTraDuLieuQuanTriSanPham → luuBanGhiQuanTriSanPham`. Xóa theo FK. | VT06 có hồ sơ. 409 nếu danh mục còn SP. |
| 21 | Quản trị sản phẩm. | `POST /api/quan-tri-san-pham.php?action=them-san-pham`, `{"name":"Bát thử","category_id":"DM01","type":"Bán Hàng","unit":"Cái"}`. 201 DTO. Delete trả `disposition`. | `luuDuLieuQuanTriSanPham → timSanPhamTheoMa/danhSachSkuCuaSanPham → xuLyTrangThaiSanPhamHoacSku` với xóa/ẩn/khôi phục. | VT06. Tồn/hàng giữ/đơn/trả/phiếu mở hoặc định mức tham chiếu chặn 409. Hàng có lịch sử thì ẩn. Đổi loại sản phẩm đã có SKU PENDING. |
| 22 | Quản trị SKU. | `POST /api/quan-tri-san-pham.php?action=cap-nhat-sku&id=<Ma_SKU>`, `{"price":"99999.25","size":"S"}`. 200 SKU. | `luuDuLieuQuanTriSanPham → timSanPhamTheoMa/timSkuSanPham → trungPhanLoaiSku → luuBanGhiQuanTriSanPham`. State dùng `xuLyTrangThaiSanPhamHoacSku`. | VT06, giá chuỗi DECIMAL(15,2). Trùng tổ hợp hoặc cha đang ngừng khi khôi phục SKU trả 409. Giá vốn ở kho. |
| 23 | Khởi tạo tồn cùng SKU. | `POST /api/quan-tri-san-pham.php?action=them-sku`, `{"product_id":"SP01","name":"Mặc định","price":"120000.25"}`. 201 SKU. | `luuDuLieuQuanTriSanPham → luuBanGhiQuanTriSanPham → danhSachKhoKhoiTaoSku → khoiTaoTonKhoSku → commit`. Dùng khóa Ma_Kho/Ma_SKU. | 409 và rollback khi thiếu/khóa chi nhánh hoặc kho, không tạo biến động kho. Kho mới/backfill còn chờ. |

Ví dụ shape của phản hồi (chỉ là phản hồi đăng ký minh họa, mã và token đã thay bằng nhãn).

```json
{
  "success": true,
  "message": "Đăng ký thành công. Vui lòng đăng nhập.",
  "data": {"Ma_TK": "<Ma_TK>", "Ma_KH": "<Ma_KH>", "Ma_VT": "VT01"},
  "csrf_token": "<CSRF của phiên thử>"
}
```

### Sơ đồ chuỗi cho các luồng chính

Tên sau dấu hai chấm là hàm hoặc thao tác có trong source. Biểu đồ tập trung vào nhánh thành công và các điểm quyết định ảnh hưởng dữ liệu.

#### Đăng ký

```mermaid
sequenceDiagram
    participant U as Trình duyệt hoặc Postman
    participant A as public/api/xac-thuc.php
    participant C as XacThucController.php
    participant M as TaiKhoan.php
    participant D as MySQL
    U->>A: POST dang-ky
    A->>A: kiemTraCsrf() và giải mã JSON
    A->>C: dangKyTaiKhoan(body)
    C->>C: xacNhanMatKhau() và password_hash()
    C->>M: taoTaiKhoanKhachHang()
    M->>D: beginTransaction()
    M->>M: themTaiKhoan() với VT01
    M->>D: INSERT Tai_Khoan và Khach_Hang
    alt Thành công
        M->>D: commit()
        A-->>U: 201 với Ma_TK, Ma_KH, Ma_VT
    else INSERT lỗi
        M->>D: rollBack()
        A-->>U: 409 nếu trùng thông tin
    end
```

#### Đăng nhập

```mermaid
sequenceDiagram
    participant U as Trình duyệt hoặc Postman
    participant A as public/api/xac-thuc.php
    participant C as XacThucController.php
    participant M as TaiKhoan.php
    participant H as app/Core/XacThuc.php
    U->>A: POST dang-nhap
    A->>H: kiemTraCsrf()
    A->>C: dangNhapTaiKhoan(body)
    C->>M: timThongTinDangNhap(identifier, isEmail)
    C->>C: password_verify()
    C->>M: timTaiKhoanTheoMa(id, stamp)
    C->>C: session_regenerate_id(true) và lưu stamp
    A->>H: layCsrfToken()
    A-->>U: 200 DTO, cookie và CSRF mới
```

#### Quên và đặt lại mật khẩu

```mermaid
sequenceDiagram
    participant U as Trình duyệt hoặc Postman
    participant A as public/api/xac-thuc.php
    participant C as XacThucController.php
    participant M as TaiKhoan.php
    participant S as GuiMailDatLaiMatKhau.php
    U->>A: POST quen-mat-khau
    A->>C: yeuCauDatLaiMatKhau(body)
    C->>C: layKhoaDatLaiMatKhau() và ghiNhanLuotDatLaiMatKhau() theo IP
    C->>S: taoMailerDatLaiMatKhau() và ketNoiSmtpDatLaiMatKhau()
    C->>M: timTaiKhoanDuDieuKienDatLaiMatKhau(email, true)
    alt Đủ điều kiện và quota
        C->>C: kyTokenDatLaiMatKhau()
        C->>S: guiEmailDatLaiMatKhau() với link 15 phút
    end
    A-->>U: 200 thông báo chung khi dịch vụ sẵn sàng
    U->>A: POST dat-lai-mat-khau với token và mật khẩu mới
    A->>C: datLaiMatKhauBangToken(body)
    C->>C: docDuLieuTokenDatLaiMatKhau() và xác minh HMAC
    C->>M: timTaiKhoanDuDieuKienDatLaiMatKhau(id, false) rồi capNhatMatKhauKhiDatLai()
    A-->>U: 200 hoặc 400 nếu link không hợp lệ
```

#### Đổi mật khẩu

```mermaid
sequenceDiagram
    participant U as Người dùng có phiên
    participant A as public/api/xac-thuc.php
    participant C as XacThucController.php
    participant M as TaiKhoan.php
    participant H as app/Core/XacThuc.php
    U->>A: POST doi-mat-khau
    A->>H: kiemTraCsrf()
    A->>C: doiMatKhauCaNhan(body)
    C->>H: yeuCauDangNhap()
    C->>M: timTaiKhoanDuDieuKienDatLaiMatKhau(id, false)
    C->>C: So stamp, password_verify() và password_hash()
    C->>M: capNhatMatKhauTaiKhoan()
    A->>H: ketThucPhienXacThuc()
    A-->>U: 200 và csrf_token null
```

#### Tạo tài khoản nhân viên

```mermaid
sequenceDiagram
    participant U as Quản lý VT05 hoặc VT06
    participant A as public/api/nhan-vien.php
    participant C as NhanVienController.php
    participant T as TaiKhoan.php
    participant N as NhanVien.php
    participant R as XacThucController.php
    participant S as GuiMailDatLaiMatKhau.php
    U->>A: POST them với delivery
    A->>C: xuLyYeuCauNhanVien()
    C->>C: kiemTraLienHeNhanVien() và kiemTraDuLieuNhanVien()
    C->>C: Sinh mật khẩu và password_hash()
    C->>T: timTaiKhoanTheoMa() dưới khóa
    C->>N: timChiNhanhDangHoatDong()
    C->>T: themTaiKhoan()
    C->>N: themHoSoNhanVien() và timHoSoNhanVien()
    C->>C: commit()
    alt delivery show
        A-->>U: 201 shown và initial_password
    else delivery email
        C->>R: yeuCauDatLaiMatKhau(email, expectedAccountId)
        R->>S: guiEmailDatLaiMatKhau() khi đủ điều kiện
        A-->>U: 201 sent hoặc not_sent
    end
```

#### Đặt địa chỉ mặc định

```mermaid
sequenceDiagram
    participant U as Khách VT01
    participant A as public/api/dia-chi.php
    participant C as DiaChiKhachHangController.php
    participant M as DiaChiKhachHang.php
    participant D as MySQL
    U->>A: POST dat-mac-dinh
    A->>C: xuLyYeuCauDiaChi()
    C->>D: beginTransaction()
    C->>M: khoaHoSoChuDiaChi() rồi timDiaChiCuaKhachHang()
    M->>D: SELECT FOR UPDATE theo khách và địa chỉ
    opt Địa chỉ đích chưa là mặc định
        C->>M: datDiaChiMacDinh()
        M->>D: UPDATE cờ cũ rồi cờ mới
    end
    C->>D: commit()
    A-->>U: 200 DTO với Mac_Dinh true
```

#### Xóa hoặc khôi phục thú cưng

```mermaid
sequenceDiagram
    participant U as Khách VT01
    participant A as public/api/thu-cung.php
    participant C as ThuCungController.php
    participant M as ThuCung.php
    U->>A: POST xoa hoặc restore
    A->>C: xuLyYeuCauThuCung()
    C->>M: timThuCungCuaKhachHang(customerId, petId, true)
    C->>M: layTrangThaiLichDatCuaThuCung(petId)
    alt Còn lịch hoặc công việc mở
        C->>C: rollBack()
        A-->>U: 409
    else Xóa và chưa có tham chiếu
        C->>M: xoaThuCungCuaKhachHang()
        C->>C: commit()
        A-->>U: 200 data null
    else Xóa có lịch đóng hoặc khôi phục
        C->>M: capNhatTrangThaiThuCung() theo action
        C->>C: commit()
        A-->>U: 200 data null hoặc DTO khôi phục
    end
```

#### Chuyển chi nhánh nhân viên

```mermaid
sequenceDiagram
    participant U as Tổng quản lý VT06
    participant A as public/api/nhan-vien.php
    participant C as NhanVienController.php
    participant N as NhanVien.php
    participant T as TaiKhoan.php
    U->>A: POST chuyen-chi-nhanh và branch_id
    A->>C: xuLyYeuCauNhanVien()
    C->>T: timTaiKhoanTheoMa() dưới khóa actor
    C->>C: timNhanVienTrongPhamVi() dưới khóa mục tiêu
    C->>N: timChiNhanhDangHoatDong() cho hai chi nhánh
    C->>N: nhanVienCoViecDangXuLy()
    C->>N: chuyenChiNhanhNhanVien()
    C->>T: capNhatQuyenTaiKhoanNhanVien() tăng revision
    C->>C: commit()
    A-->>U: 200 với Ma_CN mới
```

#### Tạo SKU và khởi tạo tồn

```mermaid
sequenceDiagram
    participant U as Tổng quản lý VT06
    participant A as public/api/quan-tri-san-pham.php
    participant C as QuanTriSanPhamController.php
    participant M as SanPham.php
    participant D as MySQL
    U->>A: POST them-sku
    A->>C: xuLyYeuCauQuanTriSanPham() rồi luuDuLieuQuanTriSanPham()
    C->>M: timSanPhamTheoMa() và trungPhanLoaiSku()
    C->>M: luuBanGhiQuanTriSanPham() tạo SKU
    C->>M: danhSachKhoKhoiTaoSku()
    M->>D: Khóa Chi_Nhanh và Kho
    alt Mọi CN và kho đủ điều kiện
        C->>M: khoiTaoTonKhoSku()
        M->>D: INSERT Ton_Kho theo Ma_Kho, Ma_SKU
        C->>D: commit()
        A-->>U: 201 SKU
    else Thiếu kho hoặc có nơi ngừng hoạt động
        C->>D: rollBack()
        A-->>U: 409
    end
```

#### Xóa hoặc ngừng sản phẩm

```mermaid
sequenceDiagram
    participant U as Tổng quản lý VT06
    participant A as public/api/quan-tri-san-pham.php
    participant C as QuanTriSanPhamController.php
    participant M as SanPham.php
    U->>A: POST xoa-san-pham hoặc deactivate-product
    A->>C: luuDuLieuQuanTriSanPham() qua xuLyYeuCauQuanTriSanPham()
    C->>M: timSanPhamTheoMa() và danhSachSkuCuaSanPham() dưới khóa
    C->>C: xuLyTrangThaiSanPhamHoacSku()
    C->>M: coRangBuocNgungBan()
    alt Tồn hoặc tham chiếu chặn
        C->>C: rollBack()
        A-->>U: 409
    else Delete và không có lịch sử
        C->>M: skuCoLichSuGiaoDich() rồi xoaSkuChuaSuDung()
        C->>C: DELETE San_Pham và commit()
        A-->>U: 200 disposition deleted
    else Ngừng, hoặc delete cần giữ lịch sử
        C->>M: luuBanGhiQuanTriSanPham() đổi trạng thái
        C->>C: commit()
        A-->>U: 200 DTO
    end
```

<a id="chuong-09"></a>

## Chương 9. Database được Backend sử dụng

Tài liệu bàn giao gọi bộ SQL là V3 theo `08_Sample_Data_v3.sql` và các báo cáo nghiệm thu. Dòng đầu `01_Tables.sql` hiện ghi `PAWNEST v4 - TABLES`. Các tên bảng/cột dưới đây theo DDL thực tế tại mốc đọc. Metadata kiểm chỉ đọc trong đợt quyết định 11–12/12 xác nhận địa chỉ thiếu timestamp và chưa thấy audit trạng thái. [DDL](../database/01_Tables.sql) · [Nghiệm thu quyết định](integration/decisions-11-12.md)

| Bảng | Mục đích | Khóa chính | Khóa ngoại | Cột quan trọng | Ràng buộc cần hiểu | Model/Controller và API |
|---|---|---|---|---|---|---|
| [Vai_Tro](../database/01_Tables.sql#L61) | Sáu mã quyền | `Ma_VT` | — | Ten_VT | Ma_VT là khóa, sáu vai trò seed ở 01 | TaiKhoan và NhanVien · Auth/Staff đọc |
| [Tai_Khoan](../database/01_Tables.sql#L72) | Credential và thông tin liên hệ | `Ma_TK` | `Ma_VT → Vai_Tro.Ma_VT` | Email, SDT, Mat_Khau_Bam, Trang_Thai, Ngay_Cap_Nhat | Email và SDT UNIQUE, trạng thái Hoạt Động/Khóa | TaiKhoan, XacThucController và NhanVienController đọc/ghi. KhachHangController đọc liên kết. |
| [Chi_Nhanh](../database/01_Tables.sql#L89) | Chi nhánh hoạt động | `Ma_CN` | — | Ten_CN, Trang_Thai, Dia_Chi | Là phạm vi CN, V3 hiện thiếu tọa độ | TaiKhoan/NhanVien/SanPham · Auth/Staff đọc, Product Admin đọc và khóa |
| [Nhan_Vien](../database/01_Tables.sql#L135) | Hồ sơ và công việc nhân viên | `Ma_NV` | `Ma_TK → Tai_Khoan.Ma_TK`, `Ma_CN → Chi_Nhanh.Ma_CN` | Ma_TK, Ma_CN, CCCD, Luong_Co_Ban, Ngay_Nghi_Viec, Trang_Thai | Tài khoản và CCCD UNIQUE, lương không âm, CN nullable | NhanVien/TaiKhoan · Staff đọc ghi, Auth liên kết |
| [Khach_Hang](../database/01_Tables.sql#L118) | Khách online hoặc tại quầy | `Ma_KH` | `Ma_TK → Tai_Khoan.Ma_TK` | Ma_TK, Ho_Ten, SDT, Email, Dia_Chi, Ghi_Chu | Ma_TK UNIQUE nullable, email/SĐT hồ sơ không UNIQUE | TaiKhoan, KhachHang, DiaChiKhachHang · Auth/Customers ghi, Addresses khóa chủ |
| [Dia_Chi_KH](../database/01_Tables.sql#L158) | Địa chỉ giao và mặc định | `Ma_DC` | `Ma_KH → Khach_Hang.Ma_KH` | Ma_DC, Ma_KH, Mac_Dinh, Ma_KH_Mac_Dinh, Loai_Dia_Chi | BIGINT UNSIGNED, UNIQUE trên cột sinh giữ tối đa một mặc định/khách | DiaChiKhachHang Controller/Model · Addresses đọc ghi |
| [Thu_Cung](../database/01_Tables.sql#L177) | Hồ sơ thú của khách | `Ma_TC` | `Ma_KH → Khach_Hang.Ma_KH` | Ma_KH, Ten_TC, Loai, Can_Nang_Kg, Dang_Hoat_Dong, Duong_Dan_Anh | Chủ bắt buộc, FK từ chi tiết Grooming và thú trong phòng | ThuCung Controller/Model · Pets đọc ghi |
| [Dat_Lich](../database/01_Tables.sql#L316) | Lịch nhóm theo khách/CN | `Ma_DL` | `Ma_KH → Khach_Hang.Ma_KH`, `Ma_CN → Chi_Nhanh.Ma_CN`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV`, `Ma_Voucher → Voucher.Ma_Voucher` | Ma_KH, Ma_CN, Ma_NV_Duyet, Trang_Thai | Trạng thái tiến trình, liên kết chi nhánh và khách | KhachHang, ThuCung, NhanVien · đọc phạm vi/điều kiện |
| [CT_Dat_DV](../database/01_Tables.sql#L391) | Chi tiết Grooming | `Ma_CT_DV` | `Ma_DL → Dat_Lich.Ma_DL`, `Ma_DV → Dich_Vu.Ma_DV`, `Ma_TC → Thu_Cung.Ma_TC` | Ma_TC, Ma_DL, Ma_DV, Trang_Thai | Gắn một thú và khoảng thời gian, có giá chốt | ThuCung · đọc lịch sử và trạng thái |
| [PC_DV](../database/01_Tables.sql#L439) | Phân công chăm sóc | `Ma_PC_DV` | `Ma_CT_DV → CT_Dat_DV.Ma_CT_DV`, `Ma_NV_Giao → Nhan_Vien.Ma_NV`, `Ma_NV_Thuc_Hien → Nhan_Vien.Ma_NV` | Ma_CT_DV, Ma_NV_Giao, Ma_NV_Thuc_Hien, Trang_Thai | Một phân công cho mỗi Ma_CT_DV theo UNIQUE | ThuCung, NhanVien · đọc việc mở |
| [CT_Dat_Phong](../database/01_Tables.sql#L345) | Chi tiết phòng/lưu trú | `Ma_CT_DP` | `Ma_BG → Bang_Gia_Luu_Tru.Ma_BG`, `Ma_DL → Dat_Lich.Ma_DL`, `Ma_Phong → Phong.Ma_Phong` | Ma_DL, Ma_Phong, Ma_BG, Trang_Thai, Nhan_Phong_Du_Kien, Tra_Phong_Du_Kien | Có giờ nhận/trả dự kiến, cột tính tiền từ gói | ThuCung, NhanVien · đọc trạng thái |
| [CT_TC_Dat_Phong](../database/01_Tables.sql#L378) | Thú nào ở chi tiết phòng | `Ma_CT_DP,Ma_TC` | `Ma_CT_DP → CT_Dat_Phong.Ma_CT_DP`, `Ma_TC → Thu_Cung.Ma_TC` | Ma_CT_DP, Ma_TC | FK phòng và thú, khóa ghép | ThuCung · đọc lịch sử và trạng thái |
| [Nhat_Ky_Luu_Tru](../database/01_Tables.sql#L458) | Nhật ký nhân viên ghi cho thú trong phòng | `Ma_NK` | `Ma_CT_DP,Ma_TC → CT_TC_Dat_Phong.Ma_CT_DP,Ma_TC`, `Ma_NV → Nhan_Vien.Ma_NV` | Ma_CT_DP, Ma_TC, Ma_NV, Thoi_Diem | FK ghép tới thú trong chi tiết phòng | NhanVien · đọc khi kiểm lưu trú đang mở |
| [Phu_Thu_Dat_Lich](../database/01_Tables.sql#L414) | Phụ thu chờ xử lý của booking | `Ma_PT` | `Ma_DL → Dat_Lich.Ma_DL`, `Ma_NV_De_Xuat → Nhan_Vien.Ma_NV`, `Ma_DL,Ma_CT_DP → CT_Dat_Phong.Ma_DL,Ma_CT_DP`, `Ma_DL,Ma_CT_DV → CT_Dat_DV.Ma_DL,Ma_CT_DV` | Ma_DL, Ma_CT_DP, Ma_CT_DV, Ma_NV_De_Xuat, Trang_Thai | Ràng buộc cùng lịch với chi tiết | NhanVien · đọc công việc chưa xong |
| [Danh_Muc_San_Pham](../database/01_Tables.sql#L475) | Danh mục quản trị và công khai | `Ma_DM_SP` | — | Ten_DM_SP, Mo_Ta, Bien_Loi_Nhuan_Muc_Tieu | Danh mục phẳng, biên lợi nhuận trong giới hạn schema | SanPham · Products đọc, Product Admin đọc ghi |
| [San_Pham](../database/01_Tables.sql#L489) | Sản phẩm cha | `Ma_SP` | `Ma_DM_SP → Danh_Muc_San_Pham.Ma_DM_SP` | Ma_DM_SP, Ten_SP, Loai_SP, Don_Vi_Tinh, Trang_Thai, Duong_Dan_Anh | FK danh mục, ba loại SP và hai trạng thái | SanPham · Products đọc, Product Admin đọc ghi |
| [Phien_Ban_SP](../database/01_Tables.sql#L507) | Mặt hàng cụ thể, gọi là SKU | `Ma_SKU` | `Ma_SP → San_Pham.Ma_SP` | Ma_SP, Ten_Phan_Loai, Kich_Thuoc, Mau_Sac, Gia_Ban, Gia_Von_Tham_Chieu, Duong_Dan_Anh | Giá DECIMAL(15,2), kiểm trùng biến thể ở code | SanPham · Products đọc, Product Admin đọc ghi giá bán |
| [Kho](../database/01_Tables.sql#L106) | Kho của một CN | `Ma_Kho` | `Ma_CN → Chi_Nhanh.Ma_CN` | Ma_CN, Ten_Kho, Trang_Thai | Ma_CN UNIQUE, tối đa một kho/CN | SanPham · Product Admin đọc và khóa khi tạo SKU |
| [Ton_Kho](../database/01_Tables.sql#L525) | Tồn theo kho và SKU | `Ma_Kho,Ma_SKU` | `Ma_Kho → Kho.Ma_Kho`, `Ma_SKU → Phien_Ban_SP.Ma_SKU` | SL_Ton_Thuc_Te, SL_Giu_Cho, SL_Kha_Dung, Dinh_Muc_Ton_Toi_Thieu, Gia_Von_Binh_Quan | Khóa ghép, tồn khả dụng sinh từ thực tế trừ giữ, CHECK không âm | SanPham · Product Admin đọc/khóa, INSERT tồn 0 hoặc dọn dòng chưa dùng |
| [Bien_Dong_TK](../database/01_Tables.sql#L544) | Lịch sử biến động kho | `Ma_BD_TK` | `Ma_Kho,Ma_SKU → Ton_Kho.Ma_Kho,Ma_SKU`, `Ma_NV_Ghi_Nhan → Nhan_Vien.Ma_NV` | Ma_Kho, Ma_SKU, Loai_Bien_Dong, Ma_Chung_Tu_Tham_Chieu | FK ghép tới Ton_Kho, trigger chặn sửa/xóa, kiểm biến động khác 0 | SanPham · Product Admin đọc lịch sử |
| [Phieu_NH](../database/01_Tables.sql#L565) | Phiếu nhập kho | `Ma_PNH` | `Ma_Kho → Kho.Ma_Kho`, `Ma_NV_Lap → Nhan_Vien.Ma_NV`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV` | Ma_Kho, Ma_NV_Lap, Ma_NV_Duyet, Trang_Thai | Trạng thái Nháp chặn nghiệp vụ liên quan | SanPham, NhanVien · đọc, Product Admin có khóa |
| [CT_PNH](../database/01_Tables.sql#L585) | Chi tiết nhập theo SKU | `Ma_CT_PNH` | `Ma_PNH → Phieu_NH.Ma_PNH`, `Ma_SKU → Phien_Ban_SP.Ma_SKU` | Ma_PNH, Ma_SKU, So_Luong, Don_Gia_Nhap | UNIQUE phiếu/SKU, số lượng dương | SanPham · Product Admin đọc/khóa |
| [Phieu_Kiem_Ke](../database/01_Tables.sql#L601) | Kiểm kê ở kho | `Ma_PKK` | `Ma_Kho → Kho.Ma_Kho`, `Ma_NV_Lap → Nhan_Vien.Ma_NV`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV` | Ma_Kho, Ma_NV_Lap, Ma_NV_Duyet, Trang_Thai | Trạng thái Nháp chặn nghiệp vụ liên quan | SanPham, NhanVien · đọc, Product Admin có khóa |
| [CT_Kiem_Ke](../database/01_Tables.sql#L619) | SKU trong phiếu kiểm kê | `Ma_PKK,Ma_SKU` | `Ma_PKK → Phieu_Kiem_Ke.Ma_PKK`, `Ma_SKU → Phien_Ban_SP.Ma_SKU` | Ma_PKK, Ma_SKU, SL_He_Thong, SL_Thuc_Te | Khóa ghép phiếu/SKU, số lượng không âm | SanPham · Product Admin đọc/khóa |
| [Hao_Hut_Vat_Tu](../database/01_Tables.sql#L636) | Đề nghị điều chỉnh hao hụt theo kho/SKU | `Ma_HH` | `Ma_Kho,Ma_SKU → Ton_Kho.Ma_Kho,Ma_SKU`, `Ma_NV → Nhan_Vien.Ma_NV`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV` | Ma_Kho, Ma_SKU, Ma_NV, Ma_NV_Duyet, Trang_Thai | FK ghép tới tồn, Chờ Duyệt được xem là mở | SanPham, NhanVien · đọc, Product Admin có khóa |
| [Dinh_Muc_Vat_Tu_DV](../database/01_Tables.sql#L658) | SKU vật tư được nghiệp vụ dịch vụ sử dụng | `Ma_Dinh_Muc` | `Ma_DV → Dich_Vu.Ma_DV`, `Ma_SKU → Phien_Ban_SP.Ma_SKU` | Ma_DV, Ma_SKU, Loai_TC, Luong_Tieu_Hao | UNIQUE theo dịch vụ, SKU, loài và khoảng cân nặng | SanPham · Product Admin đọc và chặn ngừng/xóa khi còn tham chiếu |
| [Gio_Hang](../database/01_Tables.sql#L677) | Giỏ theo khách | `Ma_GH` | `Ma_KH → Khach_Hang.Ma_KH` | Ma_KH, Trang_Thai | Ma_KH UNIQUE, gốc của dòng giỏ | Ảnh hưởng gián tiếp qua CT_Gio_Hang, API giỏ PENDING |
| [CT_Gio_Hang](../database/01_Tables.sql#L690) | Dòng SKU theo giỏ và CN | `Ma_GH,Ma_SKU,Ma_CN` | `Ma_GH → Gio_Hang.Ma_GH`, `Ma_SKU → Phien_Ban_SP.Ma_SKU`, `Ma_CN → Chi_Nhanh.Ma_CN` | Ma_GH, Ma_SKU, Ma_CN, So_Luong, Lan_Cap_Nhat, Han_Luu | Khóa ghép theo schema, có event dọn hết hạn | SanPham · chỉ dọn phụ thuộc khi xóa cứng SKU/SP |
| [Don_Hang](../database/01_Tables.sql#L727) | Đơn ở một chi nhánh | `Ma_DH` | `Ma_KH → Khach_Hang.Ma_KH`, `Ma_CN → Chi_Nhanh.Ma_CN`, `Ma_NV_Ho_Tro → Nhan_Vien.Ma_NV`, `Ma_Voucher → Voucher.Ma_Voucher`, `Ma_PTG → Phuong_Thuc_Giao.Ma_PTG` | Ma_KH, Ma_CN, Ma_NV_Ho_Tro, Trang_Thai, Request_Key | Một CN mỗi đơn, có trạng thái terminal | KhachHang/NhanVien/SanPham · đọc scope, công việc và lịch sử |
| [CT_Don_Hang](../database/01_Tables.sql#L767) | Dòng hàng đã đặt và giá chốt | `Ma_CT_DH` | `Ma_DH → Don_Hang.Ma_DH`, `Ma_SKU → Phien_Ban_SP.Ma_SKU` | Ma_DH, Ma_SKU, Don_Gia_Khi_Dat, Gia_Von_Khi_Ban | Không có Ma_CN riêng, FK tới SKU | SanPham · Product Admin đọc/khóa lịch sử |
| [Tra_Hang](../database/01_Tables.sql#L789) | Đề nghị và xử lý trả hàng | `Ma_TH` | `Ma_DH → Don_Hang.Ma_DH`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV`, `Ma_NV_Nhan → Nhan_Vien.Ma_NV` | Ma_DH, Ma_NV_Duyet, Ma_NV_Nhan, Trang_Thai | Liên kết đơn, trạng thái mở được dùng khi kiểm | NhanVien, SanPham · đọc điều kiện |
| [CT_Tra_Hang](../database/01_Tables.sql#L814) | Chi tiết hàng trả gắn dòng đơn | `Ma_TH,Ma_CT_DH` | `Ma_TH,Ma_DH → Tra_Hang.Ma_TH,Ma_DH`, `Ma_DH,Ma_CT_DH → CT_Don_Hang.Ma_DH,Ma_CT_DH` | Ma_TH, Ma_DH, Ma_CT_DH, SL_Yeu_Cau, SL_Nhap_Lai | FK ghép đến phiếu trả và chi tiết đơn | SanPham · đọc/khóa trả hàng đang mở |
| [Thanh_Toan](../database/01_Tables.sql#L942) | Giao dịch tài chính liên quan | `Ma_TT` | `Ma_DH → Don_Hang.Ma_DH`, `Ma_DL → Dat_Lich.Ma_DL`, `Ma_QG → Quyen_Gop.Ma_QG`, `Ma_TT_Goc → Thanh_Toan.Ma_TT`, `Ma_TH → Tra_Hang.Ma_TH`, `Ma_NV_Duyet → Nhan_Vien.Ma_NV` | Ma_DH, Ma_DL, Ma_QG, Ma_NV_Duyet, Trang_Thai, So_Tien | FK tài khoản nghiệp vụ qua nhân viên, nguồn đơn/lịch/quyên góp | NhanVien · chỉ đọc công việc chưa đóng |

Tên Model dùng tương ứng với Controller ở chương 6. Ví dụ `SanPham.php` được gọi qua `SanPhamController.php` và `QuanTriSanPhamController.php`. Nhóm bảng lịch/đơn/tài chính ở trên chủ yếu được đọc để tính phạm vi hoặc chặn thao tác. CSDL còn các bảng nghiệp vụ khác như `Dich_Vu`, `Phong`, `Bang_Gia_Luu_Tru`, `Voucher` và hóa đơn được tham chiếu FK.

### ERD rút gọn

```mermaid
erDiagram
    Vai_Tro ||--o{ Tai_Khoan : phan_quyen
    Tai_Khoan o|--o| Khach_Hang : lien_ket
    Tai_Khoan ||--o| Nhan_Vien : lien_ket
    Chi_Nhanh o|--o{ Nhan_Vien : pham_vi
    Khach_Hang ||--o{ Dia_Chi_KH : nhan_hang
    Khach_Hang ||--o{ Thu_Cung : so_huu
    Khach_Hang ||--o{ Dat_Lich : dat_dich_vu
    Dat_Lich ||--o{ CT_Dat_DV : chi_tiet
    Thu_Cung ||--o{ CT_Dat_DV : grooming
    CT_Dat_DV ||--o| PC_DV : phan_cong
    Dat_Lich ||--o{ CT_Dat_Phong : chi_tiet
    CT_Dat_Phong ||--o{ CT_TC_Dat_Phong : danh_sach_thu
    Thu_Cung ||--o{ CT_TC_Dat_Phong : luu_tru
```

```mermaid
erDiagram
    Danh_Muc_San_Pham ||--o{ San_Pham : phan_loai
    San_Pham ||--o{ Phien_Ban_SP : bien_the
    Chi_Nhanh ||--o| Kho : quan_ly
    Kho ||--o{ Ton_Kho : theo_kho
    Phien_Ban_SP ||--o{ Ton_Kho : theo_sku
    Ton_Kho ||--o{ Bien_Dong_TK : lich_su
    Phien_Ban_SP ||--o{ CT_Gio_Hang : dong_gio
    Chi_Nhanh ||--o{ Don_Hang : xu_ly
    Don_Hang ||--o{ CT_Don_Hang : chi_tiet
    Phien_Ban_SP ||--o{ CT_Don_Hang : da_dat
    Phien_Ban_SP ||--o{ Dinh_Muc_Vat_Tu_DV : dinh_muc
```

### Trigger, procedure, function và event

| Đối tượng SQL | Vai trò và quan hệ với PHP hiện tại |
|---|---|
| `trg_ct_dat_dv_bi`, `trg_ct_dat_dv_bu`, `trg_ct_tc_dat_phong_bi`, `trg_ct_tc_dat_phong_bu` | Ràng buộc khi ghi chi tiết Grooming và thú trong phòng. PHP thú cưng chỉ đọc bảng lịch khi xóa/khôi phục. Consumer của Minh cần khóa hồ sơ và tuân các điều kiện của trigger. |
| `trg_nhat_ky_luu_tru_bi` | Kiểm điều kiện nhật ký lưu trú dựa trên nghiệp vụ liên quan. Model nhân viên chỉ đọc nhật ký/chi tiết phòng khi xét công việc mở. |
| `trg_bien_dong_tk_update`, `trg_bien_dong_tk_delete` | Giữ bất biến nhật ký biến động khi DB đã cài trigger. Quản trị Catalog kiểm lịch sử rồi xử lý SKU, không sửa nhật ký. |
| `sp_bien_dong_ton` | Procedure dùng trong nghiệp vụ kho, yêu cầu dòng `Ton_Kho` đã có. Tạo SKU hiện dùng INSERT mặc định 0 trong transaction bằng PDO. |
| `sp_giu_cho_don_hang`, `sp_xuat_kho_don_hang`, `sp_huy_don_hang`, `sp_xac_nhan_tra_hang` | Procedure có trong DB cho công việc sau. Các script API hiện tại của Lương không gọi `CALL` các procedure này. |
| `fn_tinh_gia_von_binh_quan`, `fn_tinh_phi_giao_hang`, `fn_tinh_so_gio_luu_tru` | Hàm tính toán của SQL. Chữ ký/kết quả đọc trong file Functions để consumer kho, checkout hoặc booking tích hợp. Controller hiện tại không gọi trực tiếp. |
| `evt_don_dep_gio_hang`, `evt_ket_thuc_chien_dich_qg` | Tác vụ SQL chạy theo lịch khi event scheduler và schema được triển khai. Dọn dòng giỏ hết hạn, cập nhật chiến dịch quyên góp. API Catalog chỉ xóa dòng phụ thuộc trong một thao tác xóa cứng. |
| `vw_ton_kho_chi_nhanh` và các view khác | Truy vấn tham chiếu cho báo cáo và tích hợp tương lai. Lookup tồn khởi tạo SKU dùng bảng `Kho`, `Chi_Nhanh`, `Ton_Kho` trực tiếp. |

[Functions](../database/02_Functions.sql) · [Triggers](../database/03_Triggers.sql) · [Procedures](../database/04_Procedures.sql) · [Views](../database/05_Views.sql) · [Events](../database/06_Events.sql)

<a id="chuong-10"></a>

## Chương 10. Danh sách API đã triển khai

Tổng cộng **54 action ở bảy script**. `POST` dùng CSRF của phiên kể cả luồng công khai. Nhãn **Mới** là action bổ sung trong đợt A1–F12. Nhãn **Mở rộng** là action cũ có thay đổi hành vi. Mỗi ô Output mô tả HTTP status và nội dung `data` trong envelope. Trang HTML `index.php` có đường dẫn riêng và đứng ngoài bảng JSON này.

### auth · [script](../public/api/xac-thuc.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| auth | GET | `/api/xac-thuc.php?action=thong-tin-ca-nhan` | Phiên hợp lệ | — | 200 DTO danh tính | [XacThucController.php](../app/Controllers/XacThucController.php) | Auth Core/TaiKhoan | Tai_Khoan và hồ sơ | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=dang-ky` | Công khai + CSRF | name, email, phone, password, password_confirmation | 201 Ma_TK, Ma_KH, Ma_VT | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan | Tai_Khoan, Khach_Hang | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=dang-nhap` | Công khai + CSRF | identifier hoặc email legacy, password | 200 DTO danh tính, CSRF/cookie mới | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan | Tai_Khoan và hồ sơ | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=dang-xuat` | Phiên hợp lệ | Body trống | 200 null, xóa cookie | [XacThucController.php](../app/Controllers/XacThucController.php) | Auth Core | Đọc tài khoản qua kiểm phiên | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=quen-mat-khau` | Công khai + CSRF | email | 200 null, thông báo chung | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan/GuiMailDatLaiMatKhau | Tai_Khoan và Nhan_Vien | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=dat-lai-mat-khau` | Công khai + CSRF và link hợp lệ | token, password, password_confirmation | 200 null | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan | Tai_Khoan và Nhan_Vien | IMPLEMENTED |
| auth | POST | `/api/xac-thuc.php?action=cap-nhat-ho-so` | VT01–VT06 có hồ sơ phù hợp | name, email, phone | 200 DTO danh tính | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan | Tai_Khoan, Khach_Hang, Nhan_Vien | Mở rộng A4 |
| auth | POST | `/api/xac-thuc.php?action=doi-mat-khau` | Phiên hợp lệ | current_password, password, password_confirmation | 200 null, xóa cookie | [XacThucController.php](../app/Controllers/XacThucController.php) | TaiKhoan/Auth Core | Tai_Khoan và Nhan_Vien | IMPLEMENTED |

### addresses · [script](../public/api/dia-chi.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| addresses | GET | `/api/dia-chi.php?action=danh-sach` | VT01 chủ | — | 200 mảng địa chỉ | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | IMPLEMENTED |
| addresses | GET | `/api/dia-chi.php?action=chi-tiet` | VT01 chủ | id = Ma_DC dạng chuỗi | 200 DTO địa chỉ | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | IMPLEMENTED |
| addresses | POST | `/api/dia-chi.php?action=them` | VT01 chủ | recipient_name, phone, address, province, ward, address_type tùy chọn | 201 DTO địa chỉ | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | Mở rộng C1 |
| addresses | POST | `/api/dia-chi.php?action=cap-nhat` | VT01 chủ | id và cùng body như create | 200 DTO địa chỉ | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | IMPLEMENTED |
| addresses | POST | `/api/dia-chi.php?action=xoa` | VT01 chủ | id, body trống hoặc {} | 200 null | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | C2 BLOCKED, xóa hiện hành |
| addresses | POST | `/api/dia-chi.php?action=dat-mac-dinh` | VT01 chủ | id, body trống hoặc {} | 200 DTO địa chỉ | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php) | DiaChiKhachHang | Dia_Chi_KH, Khach_Hang | IMPLEMENTED |

### pets · [script](../public/api/thu-cung.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| pets | GET | `/api/thu-cung.php?action=danh-sach` | VT01 chủ | — | 200 mảng hoạt động | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | IMPLEMENTED |
| pets | GET | `/api/thu-cung.php?action=chi-tiet` | VT01 chủ | id = Ma_TC | 200 DTO thú cưng | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | IMPLEMENTED |
| pets | GET | `/api/thu-cung.php?action=ngung-hoat-dong` | VT01 chủ | — | 200 mảng ẩn đủ điều kiện khôi phục | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | Mới C6 |
| pets | POST | `/api/thu-cung.php?action=them` | VT01 chủ | name, species bắt buộc. breed, sex, birth_date, weight_kg, health_notes tùy chọn | 201 DTO thú cưng | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | IMPLEMENTED |
| pets | POST | `/api/thu-cung.php?action=cap-nhat` | VT01 chủ | id và tập con khác rỗng của trường create | 200 DTO thú cưng | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | IMPLEMENTED |
| pets | POST | `/api/thu-cung.php?action=xoa` | VT01 chủ | id, body trống hoặc {} | 200 null | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | Mở rộng C3–C5 |
| pets | POST | `/api/thu-cung.php?action=khoi-phuc` | VT01 chủ | id, body trống hoặc {} | 200 DTO thú cưng | [ThuCungController.php](../app/Controllers/ThuCungController.php) | ThuCung | Thu_Cung, các bảng đặt lịch | Mới C6 |

### products · [script](../public/api/san-pham.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| products | GET | `/api/san-pham.php?action=danh-muc` | Công khai | — | 200 mảng danh mục | [SanPhamController.php](../app/Controllers/SanPhamController.php) | SanPham | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | IMPLEMENTED |
| products | GET | `/api/san-pham.php?action=danh-sach` | Công khai | category_id, q, price, sort, page, page_size tùy chọn | 200 items và pagination | [SanPhamController.php](../app/Controllers/SanPhamController.php) | SanPham | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | IMPLEMENTED |
| products | GET | `/api/san-pham.php?action=chi-tiet` | Công khai | id = Ma_SP | 200 SP và skus | [SanPhamController.php](../app/Controllers/SanPhamController.php) | SanPham | Danh_Muc_San_Pham, San_Pham, Phien_Ban_SP | IMPLEMENTED |

### staff · [script](../public/api/nhan-vien.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| staff | GET | `/api/nhan-vien.php?action=danh-sach` | VT05 cùng CN, VT06 hệ thống | q, branch_id, role, status, work_status, page, page_size tùy chọn | 200 roster và pagination | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | IMPLEMENTED |
| staff | GET | `/api/nhan-vien.php?action=chi-tiet` | VT05 cùng CN, VT06 hệ thống | id = Ma_NV | 200 DTO đủ phạm vi, thêm CCCD/lương | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | Mở rộng B3 |
| staff | POST | `/api/nhan-vien.php?action=them` | VT05 cùng CN, VT06 hệ thống | name, email, phone, role, delivery. branch_id bắt buộc với VT06. hire_date, birth_date, address, notes, national_id tùy chọn | 201 DTO thêm delivery và delivery_status | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | Mở rộng A1–A3 |
| staff | POST | `/api/nhan-vien.php?action=cap-nhat-tai-khoan` | VT05 cùng CN, VT06 hệ thống | id và name, email, phone | 200 DTO nhân viên | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | IMPLEMENTED |
| staff | POST | `/api/nhan-vien.php?action=cap-nhat-ho-so` | VT05 cùng CN, VT06 hệ thống | id và tập con hire_date, birth_date, address, notes | 200 DTO nhân viên | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | IMPLEMENTED |
| staff | POST | `/api/nhan-vien.php?action=doi-vai-tro` | VT06 | id và role | 200 DTO nhân viên | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | IMPLEMENTED |
| staff | POST | `/api/nhan-vien.php?action=cap-nhat-trang-thai` | VT05 cùng CN, VT06 hệ thống | id và status | 200 DTO nhân viên | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | Hiện hành, audit BLOCKED |
| staff | POST | `/api/nhan-vien.php?action=chuyen-chi-nhanh` | VT06 | id và branch_id | 200 DTO chi nhánh mới | [NhanVienController.php](../app/Controllers/NhanVienController.php) | NhanVien/TaiKhoan | Tai_Khoan, Nhan_Vien, Chi_Nhanh và bảng công việc | Mới B1 |

### customers · [script](../public/api/khach-hang.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| customers | GET | `/api/khach-hang.php?action=danh-sach` | VT02/05 theo CN, VT06 hệ thống | q, branch_id, account (VT05/06), sort, page, page_size tùy chọn | 200 items theo role, pagination | [KhachHangController.php](../app/Controllers/KhachHangController.php) | KhachHang | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | IMPLEMENTED |
| customers | GET | `/api/khach-hang.php?action=chi-tiet` | VT02/05 theo CN, VT06 hệ thống | id = Ma_KH | 200 DTO theo role | [KhachHangController.php](../app/Controllers/KhachHangController.php) | KhachHang | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | IMPLEMENTED |
| customers | POST | `/api/khach-hang.php?action=them` | VT02, VT05, VT06 | name bắt buộc, phone, email, address, notes tùy chọn | 201 DTO theo role | [KhachHangController.php](../app/Controllers/KhachHangController.php) | KhachHang | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Mới B4 |
| customers | POST | `/api/khach-hang.php?action=cap-nhat` | VT02/05 theo CN, VT06 hệ thống | id và tập con trường create. Khách online chỉ address, notes | 200 DTO theo role | [KhachHangController.php](../app/Controllers/KhachHangController.php) | KhachHang | Khach_Hang, Tai_Khoan, Don_Hang, Dat_Lich | Mới B5 |

### product-admin · [script](../public/api/quan-tri-san-pham.php)

| Phân hệ | Method | Endpoint | Quyền | Input | Output | Controller | Model/Service | Database | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| product-admin | GET | `/api/quan-tri-san-pham.php?action=danh-muc` | VT06 có Ma_NV | — | 200 mọi danh mục | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | IMPLEMENTED |
| product-admin | GET | `/api/quan-tri-san-pham.php?action=chi-tiet-danh-muc` | VT06 có Ma_NV | id = Ma_DM_SP | 200 DTO danh mục | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | IMPLEMENTED |
| product-admin | GET | `/api/quan-tri-san-pham.php?action=danh-sach` | VT06 có Ma_NV | q, category_id, type, status, sort, page, page_size tùy chọn | 200 items, pagination | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | IMPLEMENTED |
| product-admin | GET | `/api/quan-tri-san-pham.php?action=chi-tiet` | VT06 có Ma_NV | id = Ma_SP | 200 SP và mọi SKU | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | IMPLEMENTED |
| product-admin | GET | `/api/quan-tri-san-pham.php?action=chi-tiet-sku` | VT06 có Ma_NV | id = Ma_SKU | 200 SKU và trạng thái SP cha | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | IMPLEMENTED |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=them-danh-muc` | VT06 có Ma_NV | name, description tùy chọn, target_margin tùy chọn | 201 danh mục | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=cap-nhat-danh-muc` | VT06 có Ma_NV | id = Ma_DM_SP và tập con name, description, target_margin | 200 danh mục | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=xoa-danh-muc` | VT06 có Ma_NV | id = Ma_DM_SP, {} | 200 Ma_DM_SP và disposition deleted | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=them-san-pham` | VT06 có Ma_NV | name, category_id, type, unit, description tùy chọn | 201 DTO sản phẩm | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=cap-nhat-san-pham` | VT06 có Ma_NV | id = Ma_SP và tập con các trường tạo | 200 DTO sản phẩm | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=xoa-san-pham` | VT06 có Ma_NV | id = Ma_SP, {} | 200 DTO hoặc mã và disposition | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=ngung-hoat-dong-san-pham` | VT06 có Ma_NV | id = Ma_SP, {} | 200 DTO ngừng hoạt động | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mở rộng D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=khoi-phuc-san-pham` | VT06 có Ma_NV | id = Ma_SP, {} | 200 DTO và disposition restored | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=them-sku` | VT06 có Ma_NV | product_id, name, price, size và color tùy chọn | 201 DTO SKU | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D, phụ thuộc cấu hình kho |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=cap-nhat-sku` | VT06 có Ma_NV | id = Ma_SKU và tập con name, price, size, color | 200 DTO SKU | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=xoa-sku` | VT06 có Ma_NV | id = Ma_SKU, {} | 200 DTO hoặc mã và disposition | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=ngung-hoat-dong-sku` | VT06 có Ma_NV | id = Ma_SKU, {} | 200 DTO SKU ngừng hoạt động | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |
| product-admin | POST | `/api/quan-tri-san-pham.php?action=khoi-phuc-sku` | VT06 có Ma_NV | id = Ma_SKU, {} | 200 DTO và disposition restored | [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php) | SanPham | Danh mục, sản phẩm, SKU, kho và chứng từ | Mới D |

Chương 14 tách kiểm thử HTTP, Postman thủ công, tích hợp UI và dependency. Nếu cần copy body thực hành, dùng [API Auth](API_Auth.md) hoặc [API theo phân hệ](API.md).

<a id="chuong-11"></a>

## Chương 11. Phụ thuộc giữa các file

| File nguồn | File được gọi | Function hoặc method | Mục đích |
|---|---|---|---|
| `public/index.php` | `app/Core/XacThuc.php` | `nguoiDungHienTai`, `yeuCauVaiTro` | Xác thực trước khi render HTML |
| `public/index.php` | `app/Views/layouts/KhungTaiKhoan.php`, `KhungCuaHang.php` | `require $fileKhung` | Chạy layout theo nhóm trang, tiếp tục nạp nội dung |
| `public/api/xac-thuc.php` | `XacThucController.php`, qua đó nạp `Auth.php` | `dangNhapTaiKhoan`, `dangKyTaiKhoan`, `capNhatHoSoCaNhan`, `doiMatKhauCaNhan`, `yeuCauDatLaiMatKhau`, `datLaiMatKhauBangToken` | Nghiệp vụ Auth và tài khoản cá nhân |
| `XacThucController.php`, `Core/XacThuc.php` | `Models/TaiKhoan.php` | `timTaiKhoanTheoMa`, `timTaiKhoanDuDieuKienDatLaiMatKhau`, `capNhatMatKhauTaiKhoan` và các hàm tài khoản | Đối chiếu trạng thái, truy vấn credential hoặc ghi có điều kiện |
| `XacThucController.php` | `GuiMailDatLaiMatKhau.php` | `taoMailerDatLaiMatKhau`, `ketNoiSmtpDatLaiMatKhau`, `guiEmailDatLaiMatKhau` | Gửi thư qua PHPMailer |
| `GuiMailDatLaiMatKhau.php` | `vendor/autoload.php` | `PHPMailer::smtpConnect`, `send` | Khởi tạo thư viện lúc cần gửi |
| `DiaChiKhachHangController.php` | `Core/XacThuc.php`, `Models/DiaChiKhachHang.php` | `yeuCauVaiTro`, `khoaHoSoChuDiaChi`, `datDiaChiMacDinh` | Quyền chủ, khóa và cờ mặc định |
| `ThuCungController.php` | `Core/XacThuc.php`, `Models/ThuCung.php` | `yeuCauVaiTro`, `timThuCungCuaKhachHang`, `layTrangThaiLichDatCuaThuCung` | Quyền chủ và trạng thái lịch |
| `NhanVienController.php` | `XacThucController.php`, `Models/NhanVien.php`, `Models/TaiKhoan.php` qua Auth | `xuLyYeuCauNhanVien`, `timHoSoNhanVien`, `themTaiKhoan`, `yeuCauDatLaiMatKhau` | Tài khoản và hồ sơ cùng giao dịch, gửi mail sau đó |
| `KhachHangController.php` | `XacThucController.php`, `Models/KhachHang.php`, `Models/TaiKhoan.php` qua Auth | `soDienThoaiHopLe`, `timHoSoKhachHang`, `timTaiKhoanTheoMa`, `luuHoSoKhachTaiQuay` | Validate và scope chi nhánh trên dữ liệu thật |
| `SanPhamController.php` | `Core/XacThuc.php`, `Models/SanPham.php` | `xuLyYeuCauDanhMucSanPham`, `chiTietSanPhamCongKhai` | Catalog công khai dùng LoiXacThuc, GET lấy CSRF từ API |
| `QuanTriSanPhamController.php` | `SanPhamController.php`, `Models/SanPham.php` và Auth qua dependency | `docMaDanhMucHoacSanPham`, `timSanPhamTheoMa`, `timSkuSanPham`, `timTaiKhoanTheoMa` | Tái dùng kiểm ID, trạng thái SKU và credential |
| Các Model | `Config/database.php` | `database`, hoặc dùng PDO đã truyền từ caller | Cùng kết nối DB trong phạm vi request |
| `XacThuc.js` | `Chung.js`, URL `/api/xac-thuc.php` | `P.api()` | Form gọi trực tiếp adapter xác thực. FE cập nhật CSRF qua `P.api()`. |
| Consumer nghiệp vụ Minh khi tích hợp | `Models/ThuCung.php`, `NhanVien.php`, `KhachHang.php`, `SanPham.php` | `timThuCungCuaKhachHang`, `timHoSoNhanVien`, `timHoSoKhachHang`, `timSanPhamTheoMa`, `timSkuSanPham` | Lookup chủ, CN, trạng thái và hỗ trợ khóa. Các chữ ký này có trong source, consumer liên phân hệ cần nghiệm thu |

```mermaid
flowchart LR
    J["XacThuc.js"] --> P["Chung.js · P.api()"]
    P --> A["public/api/xac-thuc.php"]
    A --> C["XacThucController.php"]
    A --> H["app/Core/XacThuc.php"]
    C --> H
    H --> M["TaiKhoan.php"]
    C --> S["GuiMailDatLaiMatKhau.php"]
    S --> V["vendor/autoload.php"]
```

```mermaid
flowchart LR
    A["dia-chi.php"] --> B["DiaChiKhachHangController.php"]
    B --> C["DiaChiKhachHang.php"]
    P["thu-cung.php"] --> Q["ThuCungController.php"]
    Q --> R["ThuCung.php"]
    B --> H["Core/XacThuc.php"]
    Q --> H
    C --> D["Config/database.php"]
    R --> D
```

```mermaid
flowchart LR
    A["san-pham.php"] --> B["SanPhamController.php"]
    C["quan-tri-san-pham.php"] --> E["QuanTriSanPhamController.php"]
    E --> B
    B --> M["SanPham.php"]
    E --> M
    M --> D["Config/database.php"]
```

Thay `database()` tác động mọi Model. Đổi DTO `timTaiKhoanTheoMa()` hoặc logic stamp tác động login, reset, router, phân quyền và mọi endpoint nội bộ. Đổi quy tắc `timThuCungCuaKhachHang(..., true)` có thể tác động giao dịch booking sau khi nối consumer. Đổi SKU/giá phải giữ contract đọc tồn và giá với Minh. Reference Service Contract đã ghi các class dưới dạng đề xuất. Trong checkout hiện thấy một Service PHP cho email. [Service Contract](../.agents/skills/pawnest-development/references/service-contract.md) · [Dependency](../.agents/skills/pawnest-development/references/dependency-matrix.md)

<a id="chuong-12"></a>

## Chương 12. Bảo mật, validation và xử lý lỗi

| Cơ chế hiện có | Minh chứng và giới hạn |
|---|---|
| Authentication và Session | `dangNhapTaiKhoan` gọi `password_verify`, đổi ID phiên rồi lưu mã tài khoản/stamp. Cookie bảo vệ phía trình duyệt. Triển khai HTTPS còn phụ thuộc môi trường server. |
| Authorization | `yeuCauVaiTro` kiểm quyền chức năng. `kiemTraPhamViDuLieu` hoặc SQL scope kiểm quyền trên bản ghi. UI ẩn nút chỉ hỗ trợ trải nghiệm. |
| CSRF | `kiemTraCsrf` đối chiếu token trong Session. POST nội bộ kiểm cookie và token. Một số endpoint check CSRF trước route/action nên lỗi có thể là 403 trước 404. |
| Credential Stamp | `SQL_DAU_XAC_THUC_TAI_KHOAN` và `SQL_PHIEN_BAN_TAI_KHOAN_KE_TIEP` thu hồi phiên nội bộ theo quyền, trạng thái và phiên bản. Khóa khách và audit chờ schema. |
| HMAC và mật khẩu | `kyTokenDatLaiMatKhau` ký token có TTL, `capNhatMatKhauKhiDatLai` ghi có điều kiện. `password_hash`/verify dùng hash hiện tại. Secret, token và thông tin đăng nhập thử nên giữ ở nơi riêng. |
| Prepared statement | Giá trị user được bind, các fragment cột/sort lấy từ map cố định. Ví dụ `SAP_XEP_DANH_SACH_KHACH_HANG` và `SAP_XEP_SAN_PHAM_CONG_KHAI`. |
| Chủ sở hữu, CN | `timDiaChiCuaKhachHang` và `timThuCungCuaKhachHang` lọc cả ID và Ma_KH. VT02/05 ở danh bạ chỉ thấy khách có giao dịch thật ở CN. |
| Validation | Các Controller kiểm type, giới hạn, enum, ngày và DECIMAL. Nhiều route whitelist trường. `dangKyTaiKhoan` và `dangNhapTaiKhoan` đọc trường cần dùng, behavior từ chối field thừa tùy action. |
| Race condition | Khóa Khach_Hang khi đổi cờ địa chỉ, khóa thú khi sửa vòng đời, khóa account/chi nhánh khi điều chuyển, khóa SP/SKU/tồn khi quản trị. UNIQUE/FK ở SQL là lớp bảo vệ tiếp theo. Tranh chấp với consumer booking/kho cần test tích hợp. |
| Rollback và lỗi DB | Các transaction dùng try/catch rollback khi còn mở. Một số thao tác chuyển lỗi 1062, 1205, 1213 hoặc FK sang 409 tùy Controller. Endpoint trả 500 chung với lỗi khác. |
| Dữ liệu nhạy cảm | DTO Auth chỉ trả danh tính. Trường nội bộ hash/stamp không được trả qua API đọc. Mật khẩu sinh chỉ trả ở create nhân viên chế độ show, cần quản lý như dữ liệu bí mật. CCCD/lương chỉ xuất từ chi tiết nhân viên đã kiểm quyền. |
| DECIMAL và BIGINT | Giá và cân nặng dùng chuỗi DECIMAL. Ma_DC được giữ string và ép kiểu có chủ đích ở SQL. JS cần giữ chuỗi nếu dùng lại ID và tiền qua API. |
| Lịch sử | `layTrangThaiLichDatCuaThuCung` và `skuCoLichSuGiaoDich` phân biệt xóa với ẩn. Giữ lịch, chứng từ kho, đơn hàng, trả hàng và biến động tồn. |

Giới hạn đã biết gồm audit khóa chưa có, quota cần chia sẻ đúng thư mục giữa các worker nếu triển khai nhiều worker, chưa chốt upload ảnh, UI vận hành còn cần đăng ký route/menu, tích hợp kho và booking còn phải kiểm đồng thời. Các ca PASS dùng đúng fixture và môi trường ghi trong báo cáo. [Phân quyền](PhanQuyen.md) · [Quyết định và nghiệm thu](integration/decisions-11-12.md)

<a id="chuong-13"></a>

## Chương 13. Quá trình phát triển của Lương

Git nhận diện mốc nền `7a722ed` là merge base với `efeff01`, commit Auth đầu tiên nhìn thấy trong lịch sử cục bộ của Lương. `ac34cb7` đưa bộ SQL từ phần Minh. Sau đó có `839d2ca`, `22d2254`, `4e0d6c5` và `7b16000`. Những lượt nghiệp vụ gần đây nằm trong working tree cùng tài liệu nghiệm thu, nên bảng dùng căn cứ theo phân hệ thay cho ngày commit tự suy diễn.

| Giai đoạn | File thêm hoặc đổi tiêu biểu | Vấn đề, cách xử lý và căn cứ |
|---|---|---|
| Môi trường/PDO | `app/Config/database.php`, `database.example.php` ở efeff01, đổi tên đường dẫn sang `Config/` ở 839d2ca. README và ignore cập nhật. | Dùng PDO MySQL và mẫu local, giữ cấu hình riêng. Các báo cáo HTTP xác nhận DB chạy trên môi trường thử. |
| Auth nền | Thêm Core/Auth, Auth Controller, Model TK và API Auth trong efeff01. Sửa router, KhungCuaHang và JS Auth/common. | Phiên, phân quyền, POST có CSRF. Auth cơ bản được Lương xác nhận qua Postman. |
| HMAC, Gmail SMTP | HMAC/reset đã thấy ở HEAD. Working tree bổ sung `PasswordResetMail.php`, Composer và `Auth_Operations.md`, cập nhật Controller/Model Auth. | SMTP thử và Gmail/Postman có hai phạm vi nghiệm thu riêng. Thư có HTML và văn bản thuần, reset dùng chữ ký thay cho bảng token. |
| Tài khoản cá nhân | Sửa Auth Controller, Model TK và điểm vào Auth. | Đồng bộ hai bảng của khách, đổi mật khẩu xác minh mật khẩu cũ. Auth Operations ghi kết quả cá nhân qua HTTP và Postman trước A4. |
| Địa chỉ | Thêm `addresses.php`, Controller và Model địa chỉ. | Khóa chủ, UNIQUE mặc định. Kiểm hai request đặt mặc định và rollback trên DB riêng. |
| Thú cưng | Thêm `pets.php`, Controller và Model thú. | Validation theo schema, cờ hoạt động và khoá hồ sơ. Đợt đầu kiểm hành vi cũ. Đợt A–D kiểm phân nhánh xóa/ẩn/khôi phục. |
| Guard vận hành | Sửa `public/index.php`, `PhanQuyen.md`. | Scope và route fixture có ca HTTP riêng. Chờ tuyến vận hành thật. |
| Catalog | Thêm `products.php`, `SanPhamController.php`, `SanPham.php`. | API công khai lọc trạng thái, không phụ thuộc quyền SELECT tồn kho trong bộ thử ban đầu. |
| Nhân viên | Thêm `staff.php`, Controller và Model nhân viên. Sửa Auth/Model tài khoản và tài liệu quyền. | Kiểm actor, chi nhánh, hồ sơ, trùng và concurrency. Sau đó cấp mật khẩu ngẫu nhiên, điều chuyển và TTL qua HMAC. |
| Quản lý khách | Thêm `customers.php`, Controller/Model khách. | Scope qua tồn tại đơn/lịch, phân trang và DTO riêng cho VT02. Mở ghi tại quầy sau quyết định B4/B5. |
| Quản trị sản phẩm/SKU | Thêm `product-admin.php`, Controller quản trị. Mở rộng Model SanPham. | Đợt đầu có đọc và ngừng SP. Quyết định D bổ sung CRUD, DECIMAL, giữ lịch sử, tạo SKU kèm tồn 0 và rollback. |
| Rà soát Use Case và A1–F12 | Cập nhật `API.md`, `API_Auth.md`, `PhanQuyen.md`, `Auth_Operations.md`, thêm `decisions-11-12.md`. | Mở phần có căn cứ, ghi dependency schema/FE/Minh. Ca mới chạy HTTP MySQL biệt lập và STARTTLS giả lập. E/F được ghi nhận cho công việc sau. |

[Bằng chứng Auth](Auth_Operations.md) · [Kết quả theo phân hệ](API.md) · [Kết quả 13/12 và quyết định](integration/decisions-11-12.md)

<a id="chuong-14"></a>

## Chương 14. Hoàn thành, nghiệm thu và phần còn lại

**IMPLEMENTED** là quan sát thấy có code hoạt động qua entry point. **TESTED** là có kết quả được ghi. **PARTIAL** là có một phần luồng. **NOT TESTED** là chưa có ca tương ứng. **PENDING** là cần thêm hợp đồng hoặc triển khai. **BLOCKED** là có dependency cụ thể. **UNVERIFIED** là bằng chứng chưa đủ.

| Chức năng | Implementation | Kiểm thử tự động/HTTP | Postman thủ công | Tích hợp FE | Dependency | Công việc còn lại |
|---|---|---|---|---|---|---|
| Đăng ký, login, logout, Session | IMPLEMENTED | TESTED | TESTED theo Lương | PARTIAL | Form xác nhận và chế độ SĐT | Kiểm end-to-end form khớp API. |
| Forgot/reset | IMPLEMENTED | TESTED qua SMTP thử/HMAC | TESTED Gmail thật ở đợt trước | PENDING | Form gửi và trang nhận fragment | Nối UI, kiểm thực tế sau khi nối. |
| Hồ sơ cá nhân/đổi mật khẩu | IMPLEMENTED, A4 mở sáu role | TESTED | TESTED trước A4, mở rộng nội bộ NOT TESTED | PENDING | Màn Mỹ/Định | Kiểm UI sáu vai trò. |
| Địa chỉ | IMPLEMENTED C1, C2 BLOCKED | TESTED | NOT TESTED | PENDING | Timestamp địa chỉ | Chốt chọn mặc định khi xóa và xử lý dữ liệu cũ. |
| Thú cưng | IMPLEMENTED C3–C6, C7 PENDING | TESTED các nhánh lifecycle | NOT TESTED | PENDING | Booking của Minh, upload INT-09 | Đồng bộ khóa với booking, chốt ảnh và lịch sử chi tiết. |
| Guard HTML vận hành | PARTIAL | TESTED bằng route fixture và request thật tới các route đang có | NOT TESTED | PENDING | Quyền từng route | Chốt danh sách route và menu thực tế. |
| Catalog công khai | IMPLEMENTED | TESTED | NOT TESTED | PENDING | Tồn theo CN từ Minh | Nối trang chủ/cửa hàng và DTO tồn. |
| Tài khoản nhân viên, role/status, chuyển CN | IMPLEMENTED cho quyền đã mở | TESTED | NOT TESTED | PENDING | A5/A8/B2 | Audit, bàn giao VT05, nghỉ/quay lại. |
| Cấp thông tin đăng nhập | IMPLEMENTED | TESTED `show`, SMTP thử và `not_sent` | NOT TESTED với luồng mới trên Gmail thật | PENDING | Cấu hình relay và form | Form chọn delivery và nhánh phục hồi khi gửi thất bại. |
| Khách tại quầy | IMPLEMENTED B4/B5 | TESTED | NOT TESTED | PENDING | A5/B6 và scope khi chưa có giao dịch | Khóa khách, xác minh liên kết và quyền đọc dữ liệu liên quan. |
| Danh mục/SP/SKU | IMPLEMENTED, ảnh và đổi loại khi có SKU PENDING | TESTED giá, lịch sử, đồng thời và rollback | NOT TESTED | PENDING | INT-09, kho/dịch vụ | Ảnh dùng chung và điều kiện đổi loại. |
| Khởi tạo tồn | PARTIAL | TESTED cấu hình đầy đủ và rollback khi kho thiếu điều kiện | NOT TESTED | PENDING | Minh xác nhận chính sách kho thiếu/ngừng/kho mới | Chốt backfill và tích hợp nghiệp vụ kho. |
| Giỏ, checkout và đơn theo E/F | PENDING | NOT TESTED cho API chưa triển khai | NOT TESTED | Có sườn/demo, nối thật PENDING | Tọa độ, tồn, payment, voucher, phí và idempotency | Thống nhất contract và transaction viết nhiều đơn. |

Ba đề xuất schema gồm audit trạng thái tài khoản, timestamp địa chỉ và tọa độ. Các Service Contract còn mở gồm lookup/tồn kho, lịch sử dịch vụ của thú, transaction cho booking, voucher và thanh toán. Source có các lookup dùng chung đã nêu ở chương 11. Chữ ký class đề xuất chưa có bằng chứng nghiệm thu runtime. [Đề xuất schema và E/F](integration/decisions-11-12.md) · [Rà soát hợp đồng Minh](integration/minh-contract-review.md)

<a id="chuong-15"></a>

## Chương 15. Chạy và kiểm thử dự án

1. **Kiểm tra PHP và Composer.** Mở terminal tại thư mục gốc. Dùng PHP 8.2 trở lên theo `composer.json` và kiểm `pdo_mysql`, `mbstring`, `session`, `openssl`. PHPMailer còn có yêu cầu thư viện nằm trong lockfile. `composer install` dùng bản chốt, hiện PHPMailer v7.5.0. [Manifest](../composer.json) · [Lockfile](../composer.lock)

   ```powershell
   php -v
   php -m
   composer install
   ```

2. **Chuẩn bị MySQL thử.** Đối chiếu host/port và tên schema `paw_nest` trong Workbench. Với một schema thử trống, làm theo hướng dẫn bộ SQL và chạy lần lượt file 01 đến 06. File 01 tạo bảng và dữ liệu Vai_Tro. File 08 là dữ liệu mẫu, chỉ nạp nếu cần và phù hợp schema thử. File 00 dành cho môi trường có thể xóa toàn bộ schema. File 09 có kịch bản kiểm thử SQL, đọc mô tả và kiểm đúng instance trước khi chạy. [Hướng dẫn SQL](../database/README.txt)

3. **Cấu hình DB cục bộ.** Sao chép mẫu khi chưa có file local, sau đó điền dữ liệu thử trên máy. `PAWNEST_DB_HOST`, `PAWNEST_DB_PORT`, `PAWNEST_DB_USER`, `PAWNEST_DB_PASSWORD` có thể ghi đè. Dùng instance thử riêng khi thử thao tác ghi vì DSN cố định `paw_nest`.

   ```powershell
   if (-not (Test-Path Config/database.local.php)) {
       Copy-Item Config/database.example.php Config/database.local.php
   }
   ```

4. **Cấu hình SMTP nếu kiểm mail.** Dùng cấu hình Gmail STARTTLS cổng 587 theo tài liệu vận hành. Nhập App Password ở terminal của chính mình bằng prompt bảo mật như hướng dẫn hiện có. Đặt khóa reset được tạo ngẫu nhiên và URL nhận fragment. Khi thử các API tài khoản, địa chỉ hoặc Catalog thông thường, SMTP chỉ xuất hiện ở nhánh quên mật khẩu và cấp nhân viên qua email. [Vận hành SMTP và Auth](Auth_Operations.md#cấu-hình-gmail-smtp-và-chạy-php)
5. **Chạy ứng dụng.** Từ gốc repo, phục vụ `public` để truy cập `http://localhost:8000/` và `/api/*`. PHP phải ghi được thư mục Session. Khi dùng env SMTP thử, chạy PHP từ cùng cửa sổ đặt env.

   ```powershell
   php -d display_errors=0 -S localhost:8000 -t public
   ```

6. **Gọi API bằng Postman.** Tạo `base_url = http://localhost:8000`, dùng đúng một hostname trong cookie jar. Đặt `Accept: application/json`. Gọi GET `{{base_url}}/api/xac-thuc.php?action=thong-tin-ca-nhan`, dùng token CSRF từ 401 cho POST dang-nhap. Trong POST có JSON, chọn Body → raw → JSON. Đặt `X-CSRF-Token: {{csrf_token}}`. Sau login, lưu token mới rồi gọi `thong-tin-ca-nhan` để xem `Ma_KH`/role. Dùng `Ma_DC` hoặc `Ma_TC` từ response tạo để thử lấy chi tiết. Kết thúc bằng logout. [Ví dụ request](API.md) · [Hợp đồng Auth](API_Auth.md)
7. **Đọc lại dữ liệu trong Workbench.** Dùng SELECT cột tối thiểu. Ví dụ `SELECT Ma_VT, Ten_VT FROM paw_nest.Vai_Tro ORDER BY Ma_VT` hoặc `SELECT Ma_KH, COUNT(*) FROM paw_nest.Dia_Chi_KH WHERE Mac_Dinh = 1 GROUP BY Ma_KH`. Đối chiếu kho tạo SKU bằng `SELECT Ma_Kho, Ma_SKU, SL_Ton_Thuc_Te, SL_Giu_Cho FROM paw_nest.Ton_Kho` trên DB thử.
8. **Đọc lỗi.** So method/action, cookie và CSRF của từng request. Xem terminal PHP để lấy loại exception và status. Nếu có 500, kiểm PDO/SQL/schema, PHP extension và lượt code vừa sửa. Nếu có 503 trên reset/email, đối chiếu biến cấu hình và kết nối SMTP, tránh in credential. Dùng `php -l đường-dẫn.php` để kiểm cú pháp trước khi mở lại server.

| HTTP | Kiểm tra ở đâu trước |
|---|---|
| 400 | Field thiếu/sai loại, body không phải object, ID ngoài dạng, enum sai, token reset đã hết hạn hoặc bị dùng. |
| 401 | Cookie jar và hostname, phiên còn hạn, mật khẩu login, stamp hiện tại. |
| 403 | `X-CSRF-Token`, role, chi nhánh và target được cấp. |
| 404 | Script/action/slug có tồn tại không, bản ghi có nằm trong phạm vi người gọi không. |
| 405 | Method và header `Allow`. |
| 409 | Dữ liệu UNIQUE trùng, tồn/lịch/công việc mở, FK hoặc xung đột khóa. Đọc `message` rồi kiểm dữ liệu. |
| 500 | Lỗi ngoài dự kiến, kiểm PHP terminal và kết nối/DDL. |
| 503 | Khóa reset hoặc cấu hình relay, chứng chỉ, kết nối, xác thực và gửi thư. |

<a id="chuong-16"></a>

## Chương 16. Thứ tự đọc code

| Bước | Mở file và đọc trước | Kiến thức cần hiểu | Theo dấu tiếp | Câu tự kiểm tra |
|---|---|---|---|---|
| 1 | [Config/database.php](../Config/database.php), `database()` | DSN, env, PDO, static và error mode | Mẫu local và Model | Hàm nào bảo đảm các tầng dùng cùng PDO? |
| 2 | [public/index.php](../public/index.php), `$danhSachTrang`, `thamSo` | Query, whitelist và layout | [routes/web.php](../routes/web.php), View | Tệp nào thực sự quyết định route HTML hôm nay? |
| 3 | [TaiKhoan.php](../app/Models/TaiKhoan.php), `timTaiKhoanTheoMa`, `timThongTinDangNhap` | JOIN role/hồ sơ, DTO và stamp | Bảng Tai_Khoan, Nhan_Vien, Khach_Hang | DTO nào chứa hash nội bộ, DTO nào đi ra HTTP? |
| 4 | [Auth.php](../app/Core/XacThuc.php), `nguoiDungHienTai`, `kiemTraCsrf` | Authentication, authorization, Session | TaiKhoan Model và auth endpoint | Cookie có giữ toàn bộ thông tin user không? |
| 5 | [XacThucController.php](../app/Controllers/XacThucController.php), `dangKyTaiKhoan`, `dangNhapTaiKhoan` | Validation, hash, LoiXacThuc | Model TK và Service mail | Trùng email được phát hiện ở đâu và đưa ra status nào? |
| 6 | [public/api/xac-thuc.php](../public/api/xac-thuc.php), `$methods`, `switch` | HTTP, query parameter, JSON và cookie | [Chung.js](../public/js/Chung.js), `P.api` | Sau login FE dùng token CSRF nào? |
| 7 | [SanPhamController.php](../app/Controllers/SanPhamController.php), `xuLyYeuCauDanhMucSanPham` | Query allowlist và DTO đọc | SanPham Model, san-pham.php | Vì sao một sản phẩm ngừng không đọc công khai được? |
| 8 | [DiaChiKhachHangController.php](../app/Controllers/DiaChiKhachHangController.php), `xuLyYeuCauDiaChi` rồi [ThuCungController.php](../app/Controllers/ThuCungController.php), `xuLyYeuCauThuCung` | Transaction, khóa chủ/hàng, xóa/ẩn | Hai Model tương ứng | Hai request đồng thời tranh quyền đổi cờ ở dòng nào? |
| 9 | [NhanVienController.php](../app/Controllers/NhanVienController.php), `xuLyYeuCauNhanVien` và [QuanTriSanPhamController.php](../app/Controllers/QuanTriSanPhamController.php), `luuDuLieuQuanTriSanPham` | Phạm vi chi nhánh, kiểm công việc, vòng đời và kho | NhanVien/TaiKhoan/SanPham Model | Vì sao gửi email phải đứng sau commit và tạo tồn đứng trong transaction? |
| 10 | [Service Contract](../.agents/skills/pawnest-development/references/service-contract.md), phần Lương cung cấp | Cùng PDO, ownership transaction và hợp đồng đề xuất | Cập nhật nghiệp vụ A–F | Hàm lookup nào có code, method nào mới là đề xuất? |

<a id="chuong-17"></a>

## Chương 17. Câu hỏi bảo vệ đồ án

| Câu hỏi | Trả lời dựa trên code hiện tại |
|---|---|
| Vì sao sử dụng MVC? | PHP cần vừa render HTML vừa xử lý nghiệp vụ. Chia View để hiển thị, Controller để kiểm/điều phối và Model để truy vấn giúp đọc luồng rồi thử API độc lập. Ví dụ địa chỉ đi từ script HTTP đến Controller rồi Model. [Controller địa chỉ](../app/Controllers/DiaChiKhachHangController.php) |
| Vì sao tách Model, Controller và API? | API nắm HTTP và JSON, Controller nắm quyền/validation/transaction, Model nắm câu SQL. Thao tác đặt mặc định gọi các hàm Model chuyên về dữ liệu địa chỉ. [dia-chi.php](../public/api/dia-chi.php) · [Model địa chỉ](../app/Models/DiaChiKhachHang.php) |
| Vì sao dùng PDO? | PDO cho prepared statement, fetch kiểu mảng và transaction trên một connection. `database()` bảo đảm các tầng chia sẻ cùng PDO. [Config](../Config/database.php#L4) |
| Vì sao Session thay vì JWT? | Dự án web cùng origin dùng cookie và PHP Session sẵn có. `nguoiDungHienTai()` đối chiếu DB mỗi lần cần xác thực, thuận tiện kiểm trạng thái và thu hồi phiên theo stamp. [Auth Core](../app/Core/XacThuc.php#L45) |
| Mật khẩu lưu thế nào? | `dangKyTaiKhoan()` băm trước khi gọi Model, `dangNhapTaiKhoan()` xác minh bằng `password_verify()`. DB lưu `Mat_Khau_Bam`. Tạo nhân viên sinh mật khẩu riêng rồi dùng cùng cơ chế băm. [Auth Controller](../app/Controllers/XacThucController.php) · [Staff Controller](../app/Controllers/NhanVienController.php) |
| Vì sao cần CSRF? | Trình duyệt tự mang cookie. Header `X-CSRF-Token` phải khớp phiên để lệnh POST kèm giá trị mà trang PawNest cấp. [kiemTraCsrf](../app/Core/XacThuc.php#L28) |
| Credential Stamp có tác dụng gì? | So phiên đang dùng với trạng thái credential hiện tại. Revision nội bộ đổi theo access/CN để cookie cũ vẫn bị từ chối khi thay đổi rồi quay về. [Model tài khoản](../app/Models/TaiKhoan.php#L6) |
| Sáu vai trò được thực thi thế nào? | `yeuCauVaiTro()` kiểm danh sách role ở từng Router/Controller. Sau đó `kiemTraPhamViDuLieu()` hoặc SQL kiểm bản ghi được phép. [Auth Core](../app/Core/XacThuc.php#L64) · [Phân quyền](PhanQuyen.md) |
| Kiểm CN ở đâu? | `timNhanVienTrongPhamVi()` dùng CN từ DB. `timHoSoKhachHang()` dùng `EXISTS` với đơn hoặc lịch của CN. Ma_CN của actor lấy từ phiên đã đối chiếu DB. [Staff Controller](../app/Controllers/NhanVienController.php#L81) · [KhachHang Model](../app/Models/KhachHang.php#L18) |
| Vì sao cần transaction? | Tạo tài khoản/khách cần hai INSERT thống nhất. Đổi cờ địa chỉ cần hai UPDATE. Nếu thao tác sau thất bại, rollback đưa các bảng về trạng thái trước request. [taoTaiKhoanKhachHang](../app/Models/TaiKhoan.php#L154) · [datDiaChiMacDinh](../app/Models/DiaChiKhachHang.php#L75) |
| Làm sao tránh nhiều địa chỉ mặc định? | Khóa `Khach_Hang` trước, hạ cờ cũ/nâng cờ mới và commit cùng nhau. Cột sinh `Ma_KH_Mac_Dinh` có UNIQUE. [Controller](../app/Controllers/DiaChiKhachHangController.php#L42) · [DDL](../database/01_Tables.sql#L158) |
| Vì sao có xóa cứng và ngừng hoạt động? | Xóa cứng thú chưa từng được tham chiếu. Thú có lịch đóng và SKU có lịch sử cần giữ bản ghi để chứng từ vẫn tra được. [ThuCung Controller](../app/Controllers/ThuCungController.php#L74) · [Catalog Controller](../app/Controllers/QuanTriSanPhamController.php#L75) |
| Bảo vệ lịch sử thế nào? | Kiểm tồn, việc mở, các bảng lịch sử và FK. Xóa cứng SKU chỉ dọn phụ thuộc được phép. SQL giữ nhật ký biến động bằng trigger. [SanPham Model](../app/Models/SanPham.php#L205) · [Triggers](../database/03_Triggers.sql#L266) |
| Tại sao khởi tạo tồn ngay khi tạo SKU? | Nghiệp vụ biến động cần hàng `Ton_Kho` với khóa Ma_Kho/Ma_SKU. Tồn 0 là trạng thái ban đầu. Ghi cùng transaction bảo đảm SKU mới có hàng tồn ở mọi kho đủ điều kiện. [khoiTaoTonKhoSku](../app/Models/SanPham.php#L273) · [Procedure](../database/04_Procedures.sql#L57) |
| Backend giao tiếp Frontend thế nào? | PHP endpoint nhận method/action và trả envelope. JS gọi qua `P.api()` để gửi cookie/CSRF, xử lý status, lấy DTO và cập nhật UI. [Chung.js](../public/js/Chung.js#L67) |
| Trigger và procedure dùng ở đâu? | DB tự chạy trigger khi thao tác đúng bảng. Các API hiện tại dùng PDO và constraint, tạo SKU bằng INSERT. Các procedure giữ/xuất/trả hàng là phần SQL cho luồng tích hợp sau. [Triggers](../database/03_Triggers.sql) · [Procedures](../database/04_Procedures.sql) |
| Hạn chế hiện tại là gì? | Chưa có bảng audit, timestamp địa chỉ, tọa độ. Một số route/UI và Service kho/booking còn chờ. Test HTTP biệt lập và nghiệm thu Postman/UI là các bằng chứng khác nhau. [Ma trận A–F](integration/decisions-11-12.md) |

Khi giải thích một luồng trước giảng viên, mở endpoint trước, chỉ ra kiểm quyền của actor và trường lấy từ Session, rồi lần sang hàm xử lý và câu SQL. Kết thúc bằng một tình huống sai và status HTTP tương ứng.
