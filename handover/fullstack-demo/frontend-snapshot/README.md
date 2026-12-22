# Bản sao Frontend demo tích hợp, 22/12/2026

Sao chép nguyên byte từ `../runtime/`: Views, layout, component, JavaScript, CSS, font, ảnh, route và entry point. MANIFEST.json ghi SHA-256 từng file. Đây là source bàn giao riêng, không được router của checkout chính nạp và không tự động ghi đè app/public ở gốc.

Nền demo: `origin/merge/test@1f00e3e` (xem ../README.md và ../source-verification.json). Backend/API/Core/SQL, vendor, database.local.php, session, tài khoản và runtime secrets không nằm trong gói này. Muốn phục dựng demo, checkout đúng nền backend và đối chiếu từng file với manifest; cấu hình kết nối và credential cấp riêng. Không chép toàn bộ vào fe/my như một bước nâng cấp Backend.

Các file source không được sửa trong đợt publish. Tài liệu và kết quả kiểm thử lịch sử trong thư mục cha ghi môi trường, phạm vi và blocker; không coi snapshot này là nghiệm thu production.
