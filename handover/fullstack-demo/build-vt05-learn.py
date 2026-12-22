import pathlib
root=pathlib.Path(__file__).resolve().parents[2]
rows=[
('Phân công','Dashboard CN thuộc Mỹ, báo cáo Minh/Lương; Excel vắng mặt','Dùng ownership hàng 56–61, ghi rõ thiếu Excel','SOURCE_AUDITED','team-ownership.md'),
('Checkout và runtime','Baseline local khác backend export','Ghi cả fe/my@acc30858 và merge/test@1f00e3e','SOURCE_AUDITED','VT05_AUDIT_V1.4.md'),
('Working tree','Nhiều thay đổi đã có trước','Không reset/ghi đè hoặc nhận toàn bộ diff là đợt này','SOURCE_AUDITED','git status / checkpoint I'),
('Database Freeze','Đợt trước có seed/mutation được phép','Đợt VT05 mới không kế thừa quyền mutation','SOURCE_AUDITED','prompt / checkpoint I'),
('Backend gốc','110 file gốc so với archive','Hash file gốc; công khai hai service thêm mới','HASH_TESTED','source-verification.json'),
('Khách hàng Định','Consumer đã có trong bản merge','Giữ 55 file consumer theo archive','HASH_TESTED','source-verification.json'),
('Header/sidebar','Component dùng chung có 11 nhóm','Giữ component, ghi khác mẫu 9 nhóm','UI_PRESENTATION_TESTED','01-laptop-unavailable.png'),
('Laptop','Khoảng trắng đẩy nội dung xuống thấp','Thu padding/gap; đo đáy nội dung, không scale trang','UI_PRESENTATION_TESTED','ui-results.json / Content fits laptop'),
('KPI','Bốn vị trí cố định','Doanh thu, profit, đơn, lượt thú đúng thứ tự','UI_PRESENTATION_TESTED','ui-results.json / Four KPI order'),
('Thiếu dữ liệu','Không được biến unknown thành 0','Giữ — và lý do; 0 chỉ khi nguồn xác nhận','SOURCE_AUDITED','BranchOverview.js'),
('Projection','Không có aggregate HTTP V1.4 được duyệt','Đọc nội bộ View cho công thức đã có, không thêm endpoint','SOURCE_AUDITED','TongQuanChiNhanh.php'),
('Scope','Branch không lấy từ query string','Role chính xác VT05 và Ma_CN phiên đăng nhập','PDO_DOUBLE_TESTED','projection-unit-results.json'),
('Snapshot','KPI khác query có thể khác cutoff','Một read-only REPEATABLE READ và reference chung','PDO_DOUBLE_TESTED','projection-unit-results.json'),
('Timezone','DATETIME không tự mang timezone','Kiểm DB offset +07, lỗi thì unavailable','PDO_DOUBLE_TESTED','projection-unit-results.json'),
('Half-open','Cuối kỳ dễ đếm trùng','Dùng >=start và <end, giữ microseconds','UNIT_TESTED','period-results.json'),
('Kỳ so sánh','Tháng khác độ dài','Clamp ngày đối chiếu và giữ clock','UNIT_TESTED','period-results.json'),
('Growth','Previous zero/âm không thể suy tỷ lệ thường','Dùng helper và không chia 0; live vẫn chưa chứng nhận','UNIT_TESTED','period-results.json'),
('Đơn hoàn thành','Ngày tạo không phải ngày hoàn thành','Reuse Hoàn Thành/Ngay_Hoan_Thanh gồm POS/online','PDO_DOUBLE_TESTED','projection-unit-results.json'),
('Doanh thu','Doanh số trước hoàn khác net','Không vẽ từ trường khác nghĩa','BLOCKED','VT05_AUDIT_V1.4.md'),
('Giá vốn','Thiếu snapshot cost dịch vụ','Không giả lịch sử bằng giá vốn hiện tại','BLOCKED','VT05_AUDIT_V1.4.md'),
('Lượt thú','Nhiều dịch vụ không phải nhiều lượt','Chờ completion timestamp/grouping thống nhất','BLOCKED','VT05_AUDIT_V1.4.md'),
('Chờ duyệt','Nháp không phải chờ duyệt','Chờ policy, không đếm tất cả Nháp','BLOCKED','VT05_AUDIT_V1.4.md'),
('Tồn thấp','Khả dụng khác tồn vật lý','Reuse view <= định mức, count distinct SKU','PDO_DOUBLE_TESTED','TongQuanChiNhanh.php'),
('Stock detail','Không tải toàn bộ lịch sử để count FE','Lazy GET trang đầu; revision guard chống kết quả cũ','SOURCE_AUDITED','BranchOverview.js'),
('Phòng','Occupied không nằm ở enum vật lý','EXISTS actual stay, mỗi phòng một count; unknown partial','PDO_DOUBLE_TESTED','projection-unit-results.json'),
('Grooming','Qua ngày gây lệch nhóm today','Giữ unavailable khi chưa có grouping rõ','BLOCKED','VT05_AUDIT_V1.4.md'),
('Workload','Không mặc định ca 8h','Chờ ca/swap và duration vệ sinh/lưu trú','BLOCKED','VT05_AUDIT_V1.4.md'),
('Line','Tương lai không được thành doanh thu 0','null tạo gap; crosshair/keyboard giải thích rõ','UI_PRESENTATION_TESTED','ui-results.json / Future distinct from zero'),
('Donut','Hover khác lựa chọn giữ','Click toggle, Escape/reset kỳ, keyboard; zero neutral','UI_PRESENTATION_TESTED','ui-results.json / Donut selection'),
('Wrapper lễ tân','Backend cũ còn shell khác','Bọc nội dung và CSRF; CSS specificity bảo đảm toggle hiện','UI_PRESENTATION_TESTED','shell-results.json'),
('DB demo','Datadir cũ bị Access Denied','Không lách quyền/reset; đánh dấu live BLOCKED','BLOCKED','checkpoint I'),
('Nghiệm thu','Harness không chứng minh live E2E','Tách 120 ca khỏi assertions, không VERIFIED khi còn bắt buộc','EVIDENCE_RECORDED','test-matrix.json'),
]
assert len(rows)==32
doc='# VT05 V1.4 — Learn bổ sung trên runtime mới\n\n2026-12-21. Bổ sung lịch sử, không thay các Learn cũ. Evidence trong `handover/fullstack-demo/` và `vt05-v1.4/`; các file code dưới app/public của workspace hoặc runtime theo audit. Source mới không tự chứng minh live.\n\n'
for i,(title,problem,decision,status,source) in enumerate(rows,1):
 doc+=f'## {i:02}. {title}\n\n- Bối cảnh/vấn đề: {problem}.\n- Quyết định: {decision}.\n- Lý do: bảo toàn nghĩa dữ liệu, phạm vi và tính trung thực của bằng chứng.\n- Source: `{source}`.\n- Áp dụng: chỉ trong phạm vi và trạng thái nêu tại checkpoint mới.\n- Anti-pattern: nâng source audit, fixture hoặc unit test thành chứng nhận live.\n- Test: đối chiếu evidence nguồn trên; ca live tương ứng trong matrix chưa được nâng PASS.\n- Dependency/giới hạn: DB demo truy cập được, contract nghiệp vụ đủ điều kiện và visual review khi liên quan.\n- Trạng thái xác minh: **{status}**.\n\n'
(root/'docs/integration/vt05-overview-v1.4-runtime-learn.md').write_text(doc,encoding='utf8')
links={
 'docs/integration/vt05-overview-learn.md':'[32 Learn bổ sung runtime mới](vt05-overview-v1.4-runtime-learn.md)',
 '.agents/skills/pawnest-fe/SKILL.md':'[Learn runtime VT05 V1.4](../../../docs/integration/vt05-overview-v1.4-runtime-learn.md)',
 '.agents/skills/pawnest-integration/SKILL.md':'[Learn runtime VT05 V1.4](../../../docs/integration/vt05-overview-v1.4-runtime-learn.md)',
 'handover/fullstack-demo/README.md':'[Checkpoint VT05 V1.4](vt05-v1.4/VT05_TongQuan_V1.4_Checkpoint.md) và [gallery kiểm tra giao diện](vt05-v1.4/preview.html)',
}
for name,link in links.items():
 path=root/name;body=path.read_text(encoding='utf-8-sig');marker='## VT05 V1.4 — runtime refinement, 21/12/2026'
 if marker not in body:
  body+='\n\n'+marker+'\n\n'+link+'. Runtime `merge/test@1f00e3e` có API mới hơn checkout baseline; kết luận thiếu API cũ cần đọc đúng môi trường. Projection server read-only bổ sung không tạo endpoint HTTP. Renderer chart chỉ thử trong harness tách riêng; không đưa fixture vào vận hành. DB demo dừng và metadata datadir bị Access Denied, nên trạng thái **IMPLEMENTED_NOT_VERIFIED**; không dùng kết quả live đợt trước thay kiểm tra đợt này.\n'
  path.write_text(body,encoding='utf8')
print('32 supplementary Learn entries; history retained.')
