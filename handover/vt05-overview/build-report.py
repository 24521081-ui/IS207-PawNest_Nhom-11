"""Build traceable documentation from actual local evidence, never invent test results."""
from pathlib import Path
import json, hashlib, collections

ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
def read_json(name): return json.loads((OUT/name).read_text(encoding='utf-8-sig'))
browser=read_json('browser-results.json')
period=read_json('period-results.json')
groups={
'UI': ('Header đúng component|Sidebar đúng component|Active menu đúng|Thu gọn Sidebar|Không trùng thông tin|Layout ba tầng|Bốn KPI đúng thứ tự|Typography|Fresh Analytics Palette|Đường phân cách section|Dropdown kỳ báo cáo|Mặc định Tháng này|Khoảng thời gian đối chiếu|Positive trend|Negative trend|Neutral trend|Tooltip tăng trưởng|Line chart|Crosshair|Tooltip biểu đồ|Donut mặc định|Hover donut|Click giữ lựa chọn|Click lại bỏ chọn|Reset khi đổi kỳ|Legend tương tác|Cần xử lý|Panel mở|Panel đóng cùng mục|Escape đóng panel|Chuyển nội dung panel|Panel không làm dịch chuyển dashboard|Grooming|Phòng lưu trú|Khối lượng nhân viên|Panel nhân viên|Viewport 1366 × 768|Viewport 1440 × 900|Viewport 1920 × 1080|Viewport nhỏ và zoom 125–150%').split('|'),
'BUS': ('Doanh thu kỳ hiện tại|Doanh thu kỳ đối chiếu|Không đếm trùng đặt cọc|Không đếm trùng thanh toán|Không ghi nhận lịch chưa đủ điều kiện|Voucher theo contract|Hoàn trả theo contract|Giá vốn đủ dữ liệu|Giá vốn thiếu dữ liệu|Không sử dụng giá vốn lịch sử giả định|Lợi nhuận gộp âm|Đếm đơn hàng hợp lệ|Đơn bị hủy|Đơn nhiều chi tiết|Đơn nhiều lần thanh toán|Một thú nhiều dịch vụ|Một lịch nhiều thú|Lịch kết hợp|Một thú nhiều lượt độc lập|Hôm nay cùng cutoff|Bảy ngày gần nhất|Month-to-Date|Tháng trước đầy đủ|Tháng khác số ngày|Chuyển năm|Previous bằng 0|Previous âm|Thiếu dữ liệu đối chiếu|KPI khớp line chart|Không có doanh thu tương lai giả|Donut khớp doanh thu|Không đếm trùng doanh thu lịch kết hợp|Donut khi không có doanh thu|Phiếu nhập chờ duyệt|Phiếu kiểm kê chờ duyệt|Lịch quá giờ chưa tiếp nhận|Tồn khả dụng dưới hoặc bằng định mức|Grooming hoàn thành|Grooming đang chăm sóc|Grooming chưa thực hiện|Phòng đang sử dụng|Phòng chờ vệ sinh và sẵn sàng|Thời lượng ca và công việc phân công|Phân rã khối lượng, công việc trùng thời gian và quá tải').split('|'),
'SEC': ('Chưa đăng nhập|Session hết hạn|Role khách hàng|Role VT02|Role VT03|Role VT04|Role VT05 hợp lệ|VT06 theo contract thực tế|Branch ID bị chỉnh sửa|Truy cập panel khác chi nhánh|IDOR|XSS tên nhân viên|XSS nội dung phiếu|SQL Injection|Kỳ báo cáo không hợp lệ|Không rò rỉ dữ liệu qua JSON, tooltip và chart').split('|'),
'REG': ('VT02 Tổng quan|VT02 Lịch hẹn|VT02 Phân công|VT02 Phòng lưu trú|VT02 Thanh toán|VT03 Grooming|VT03 Chăm sóc lưu trú|VT03 Vệ sinh phòng|VT04 Tổng quan|VT04 Tồn kho|VT04 Phiếu nhập kho|VT04 Kiểm kê|VT04 Biến động kho|F20–F23 không bị ảnh hưởng|F24–F27 không bị ảnh hưởng|Loading state|Empty state|Error và partial data|Đổi kỳ liên tục không bị stale response|Keyboard, reduced motion và hiệu năng tổng thể').split('|')}
assert [len(v) for v in groups.values()]==[40,44,16,20]
# Only complete requirements exercised by this run receive PASS. Helper unit tests are supplemental.
passed={'UI04':'Sidebar collapses','UI07':'Four KPI correct order','UI11':'Period today','UI12':'Default month','UI28':'Panel receipts','UI29':'Same group closes panel','UI30':'Panel Escape close restores focus','UI31':'Panel stock','UI32':'Panel overlays without moving dashboard','SEC01':'Unauthenticated route redirects'}
notrun={'UI01','UI02','UI03','UI05','UI06','UI08','UI09','UI10','UI37','UI38','UI39','UI40',*[f'SEC{i:02}' for i in range(2,17)],*[f'REG{i:02}' for i in range(1,21)]}
rows=[]
for group,labels in groups.items():
    for i,label in enumerate(labels,1):
        ident=f'{group}{i:02}'
        status='PASS' if ident in passed else 'NOT_RUN' if ident in notrun else 'BLOCKED'
        evidence='browser-results.json / '+passed[ident] if status=='PASS' else 'AUDIT.md'
        actual=('Đã thực thi trên local preview; assertion PASS.' if status=='PASS' else 'Chưa chạy toàn bộ ca nghiệm thu này. Có smoke/helper evidence riêng, không thay thế E2E.' if status=='NOT_RUN' else 'Thiếu contract/dataset/API live; UI chỉ hiển thị unavailable. Không đánh giá business kết quả từ fixture.')
        rows.append(dict(id=ident,requirement=label,preconditions='Checkout fe/my; server :60937. Live case cần tài khoản/chi nhánh/dataset thử đã duyệt.',input=label,expected='Đúng yêu cầu V1.4 mục 30: '+label,actual=actual,status=status,evidence=evidence,note='Preview không chứng minh live ACL/đối soát.'))
(OUT/'test-matrix.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
table=['# Acceptance matrix — 120 ca','', 'Không gán PASS từ source inspection hoặc unit test cho ca live chưa chạy. Chi tiết preconditions/input/expected/actual/evidence trong test-matrix.json.','', '| ID | Requirement / input | Preconditions | Expected | Actual | Status | Evidence / notes |','|---|---|---|---|---|---|---|']
for r in rows:
    table.append(f"| {r['id']} | {r['requirement']} | {r['preconditions']} | {r['expected']} | {r['actual']} | {r['status']} | {r['evidence']} |")
(OUT/'TEST_MATRIX.md').write_text('\n'.join(table)+'\n',encoding='utf8')
counts=collections.Counter(r['status'] for r in rows)

learns=[
('Cấu trúc dashboard VT05','Management.js dùng dashboard 4 card nghiệp vụ cũ','View TongQuanChiNhanh.php tách ba tầng theo prompt','app/Views/VanHanh/TongQuanChiNhanh.php','UI06','DESIGN_APPROVED / source verified'),
('Header và Sidebar','Khung dùng chung đã có nhiều consumer','Reuse component, chỉ mount view và asset khi branchOverview','app/Views/layouts/KhungVanHanh.php','UI01–UI04','SOURCE_VERIFIED; visual signoff pending'),
('Branch context','Auth hiện trả Ma_CN, không Ten_CN','Hiển thị mã nhánh xác thực, không tên từ map demo','app/Models/TaiKhoan.php; KhungVanHanh.php','SEC09','SOURCE_VERIFIED; live branch ACL NOT_RUN'),
('Role authorization','Router requireRole exact VT05','Không mở quyền VT06 hoặc role khác','public/index.php; app/Core/Auth.php','SEC01–SEC08','SOURCE_VERIFIED; unauth redirect tested only'),
('Database Freeze','Không có yêu cầu đổi schema','Không query/seed/migration/ghi DB','handover/vt05-overview/database-before.json','REG14','HASH_VERIFIED source only'),
('Audit classification','Demo và source thật khác nhau','Dùng REUSE/PARTIAL/MISSING/CONFLICT/BLOCKED theo từng nguồn','handover/vt05-overview/AUDIT.md','BUS01–BUS44','SOURCE_VERIFIED'),
('Doanh thu và thực thu','View hóa đơn tính dòng tiền ròng','Không dùng thực thu làm doanh thu','database/05_Views.sql vw_tong_hop_hoa_don','BUS01–BUS04','DEPENDENCY_NOT_IMPLEMENTED'),
('Tiền đặt cọc','Thanh toán và booking là nguồn riêng','Không cộng cọc rồi cộng lại hóa đơn','database/01_Tables.sql Thanh_Toan, Dat_Lich','BUS03','DESIGN_APPROVED; recognition pending'),
('Doanh thu thuần','View doanh số trước hoàn tiền','Giữ revenue — khi chưa xác nhận recognition','database/05_Views.sql vw_doanh_thu_ban_hang','BUS01–BUS07','SOURCE_VERIFIED; policy pending'),
('Lợi nhuận gộp','Giá vốn bình quân là snapshot hiện tại','Giữ tên/vị trí, — và tooltip; hoãn xác minh sâu','database/05_Views.sql vw_bien_loi_nhuan_sku','BUS08–BUS11','DESIGN_APPROVED / blocked tooltip tested'),
('Định nghĩa đơn hàng','Source view lọc Hoàn Thành và Ngay_Hoan_Thanh','Candidate hợp lệ Hoàn Thành; chờ POS/refund/API xác nhận','database/05_Views.sql','BUS12–BUS15','SOURCE_VERIFIED candidate, not confirmed policy'),
('Lượt thú phục vụ','CT_Dat_DV và CT_TC_Dat_Phong có pet identity','Cần distinct booking/pet cùng completion, không đếm dịch vụ','database/01_Tables.sql','BUS16–BUS19','DEPENDENCY_NOT_IMPLEMENTED'),
('Month-to-Date','Tháng chưa hoàn tất không so cả tháng','Pure helper giữ reference/cutoff, không wire trước timezone','app/Services/KyBaoCaoChiNhanh.php','BUS22','UNIT_TESTED; not live certified'),
('Same-period comparison','Cần khoảng kỳ trước tương ứng','Today/last7 dịch đúng số ngày, tháng trước full half-open','app/Services/KyBaoCaoChiNhanh.php','BUS20–BUS25','UNIT_TESTED; contract pending'),
('Timezone và cutoff','BE-TIMEZONE vẫn PENDING, PHP runtime chưa chứng minh business timezone','Timezone phải explicit từ caller; không hardcode giờ/ngày live','pending-decisions.md; KyBaoCaoChiNhanh.php','BUS20–BUS25','SOURCE_VERIFIED pending; test timezone explicit only'),
('Growth edge cases','Previous 0/âm/missing làm tỷ lệ sai nghĩa','Pure helper trả null, không Infinity; không tự 0','app/Services/KyBaoCaoChiNhanh.php','BUS26–BUS28','UNIT_TESTED; UI growth success blocked'),
('Revenue accumulation','Không có analytics series nguồn thật','Chưa render đường số liệu; chờ series cùng cutoff khớp KPI','app/Views/VanHanh/TongQuanChiNhanh.php','BUS29–BUS30','DEPENDENCY_NOT_IMPLEMENTED'),
('Revenue composition reconciliation','Lịch kết hợp/voucher chưa có phân bổ xác nhận','Chỉ giữ ba nhãn; không chia giả, không category thứ tư','TongQuanChiNhanh.php; database/01_Tables.sql','BUS31–BUS33','DESIGN_APPROVED; data/interaction success BLOCKED'),
('Phiếu nhập chờ duyệt','Schema Nháp/Đã Duyệt/Đã Hủy','Không map Nháp sang Chờ duyệt; panel nêu dependency','database/01_Tables.sql; docs/integration/vt04-receipts-learn.md','BUS34','SOURCE_VERIFIED conflict'),
('Phiếu kiểm kê chờ duyệt','Chênh lệch chưa chứng minh workflow duyệt','Không đếm mọi phiếu chênh lệch','docs/integration/vt04-stocktake-learn.md','BUS35','DEPENDENCY_NOT_IMPLEMENTED'),
('Lịch hẹn quá giờ','Bản connected TEMP khác checkout','Chờ planned intake/actual state; không tự grace period','handover/backend-connected/REPORT.md','BUS36','SOURCE_VERIFIED separation'),
('Tồn khả dụng và định mức','View cảnh báo dùng <= theo SKU','Reuse policy, không SL_Ton_Thuc_Te hoặc cộng trùng kho','database/05_Views.sql vw_canh_bao_ton_kho','BUS37','SOURCE_VERIFIED; API blocked'),
('Grooming theo lượt thú','Nhiều service có thể cùng pet/booking','Ba nhóm loại trừ; thiếu aggregator giữ —','database/01_Tables.sql CT_Dat_DV','BUS38–BUS40','DESIGN_APPROVED; aggregator pending'),
('Room occupancy snapshot','Phong ENUM không có occupied; CT_Dat_Phong có Đang Lưu Trú','Distinct phòng có thực ở, mẫu số bảo trì cần duyệt','database/01_Tables.sql; docs/integration/vt02-rooms-learn.md','BUS41–BUS42','SOURCE_VERIFIED; snapshot API pending'),
('Staff workload và ca','PC_DV không đủ ca swap/cleaning/stay duration','Không hardcode 8h; không lấy số giờ lưu trú làm giờ nhân viên','database/01_Tables.sql PC_DV; docs/frontend/assignment-principles.md','BUS43–BUS44','DEPENDENCY_NOT_IMPLEMENTED'),
('Workload khác productivity','Khối lượng là phân công, chưa phải hiệu quả','Không gắn nhãn năng suất hoặc kết luận cao là tốt','Prompt V1.4 sections 20–21','BUS44','DESIGN_APPROVED'),
('Fresh Analytics tokens','Màu analytic khác màu điều hướng','Scope variables trong .vt05-analytics, giữ shell','public/tainguyen/BranchOverview.css','UI09','SOURCE_VERIFIED; visual review pending'),
('Progressive Disclosure','Chi tiết chỉ xuất hiện khi mở panel','Một panel overlay, chuyển nội dung qua nhóm; không workflow duyệt','public/js/BranchOverview.js; TongQuanChiNhanh.php','UI28–UI32','PREVIEW_TESTED unavailable panels'),
('Interaction Polish','Animation chỉ panel mở, không toàn trang','240ms panel; hover row150ms, reduced-motion none','public/tainguyen/BranchOverview.css','REG20','PREVIEW_TESTED subset'),
('Loading/Empty/Error/Blocked','Không có endpoint khác query rỗng thành công','Runtime chỉ BLOCKED, không giả LOADING/success/empty/error','public/js/BranchOverview.js','REG16–REG18','PREVIEW_TESTED BLOCKED; remaining pending'),
('Consistency/stale/performance','Chưa có network analytics hoặc response để stale','Không request endpoint tưởng tượng; đổi kỳ không đổi snapshot hôm nay','public/js/BranchOverview.js; browser-results.json','REG19–REG20','PREVIEW_TESTED local only; live perf blocked'),
('Accessibility/security/regression','Shared shell phải bảo toàn; dữ liệu không được leak','Native buttons/select, focus tooltip/Escape, panel nonmodal và return focus; textContent','BranchOverview.js; browser-results.json; TEST_MATRIX.md','SEC01–SEC16, REG01–REG20','PREVIEW_TESTED subset; live tests NOT_RUN'),
]
assert len(learns)==32
text=['# VT05 Tổng quan V1.4 — Skill Learn','', 'Phân biệt DESIGN_APPROVED từ prompt Minh; SOURCE_VERIFIED từ checkout; UNIT/PREVIEW_TESTED chỉ theo evidence. Không có giả định developer nào được nâng thành policy. Không có endpoint mới được duyệt.','']
for i,(name,context,decision,source,tests,status) in enumerate(learns,1):
    text += [f'## {i:02}. {name}',f'- Bối cảnh: {context}.',f'- Vấn đề: cần phân biệt bằng chứng hiện có với yêu cầu V1.4 về {name.lower()}.',f'- Quyết định: {decision}.','- Lý do: bảo toàn tính đúng đắn và Database Freeze; tiếp tục UI độc lập khi dependency chưa sẵn sàng.',f'- Source/bằng chứng: `{source}`.',f'- Cách áp dụng: {decision}; đối chiếu AUDIT và checkpoint trước tích hợp.','- Anti-pattern: dùng StaffDemo/storage/giá trị minh họa để che dữ liệu chưa xác minh.',f'- Test liên quan: {tests}; xem test-matrix.json, period-results.json, browser-results.json.', '- Dependency/giới hạn: live API/contract/scope/recognition cần Minh + Lương xác nhận theo từng chỉ số; preview không chứng minh production.',f'- Trạng thái xác minh: {status}.','']
(ROOT/'docs/integration/vt05-overview-learn.md').write_text('\n'.join(text),encoding='utf8')

before=read_json('database-before.json')
freeze=[]
for item in before:
    file=Path(item['Path']); after=hashlib.sha256(file.read_bytes()).hexdigest().upper()
    freeze.append({'file':str(file.relative_to(ROOT)), 'before':item['Hash'],'after':after,'status':'PASS' if after==item['Hash'] else 'FAIL'})
(OUT/'database-freeze.json').write_text(json.dumps(freeze,indent=2),encoding='utf8')
shots=sorted((OUT/'screenshots').glob('*.png'))
(OUT/'SCREENSHOTS.md').write_text('# Screenshot evidence\n\nẢnh chụp local preview runtime, không dùng ảnh mẫu. Không có ảnh success chart/donut/workload vì thiếu nguồn. Các ảnh trùng bố cục chỉ là mốc đối chiếu, không phải tình huống dữ liệu khác nhau. 960×600 là effective CSS viewport tương ứng 1440/1.5, chưa phải browser zoom thật.\n\n'+'\n'.join(f'- [{p.stem}](screenshots/{p.name})' for p in shots)+'\n',encoding='utf8')
(OUT/'test-summary.json').write_text(json.dumps({'acceptance':dict(counts),'total':len(rows),'supplementalBrowser':len(browser['results']),'supplementalPeriod':len(period),'screenshots':len(shots)},indent=2),encoding='utf8')
print(json.dumps({'acceptance':dict(counts),'total':len(rows),'supplementalBrowser':len(browser['results']),'supplementalPeriod':len(period),'screenshots':len(shots)}))
