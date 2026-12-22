"""Build a scoped acceptance record from evidence; never promote fixture tests to live tests."""
import json, pathlib, collections, html

base=pathlib.Path(__file__).resolve().parent
root=base.parents[1]
out=base/'vt05-v1.4'
matrix=json.loads((root/'handover/vt05-overview/test-matrix.json').read_text(encoding='utf-8-sig'))
passed={'UI04':'Sidebar collapses','UI07':'Four KPI order','UI12':'Default month',
 'UI18':'Line chart paths','UI19':'Crosshair visible','UI20':'Chart focus tooltip',
 'UI21':'Donut default total','UI22':'Donut hover','UI23':'Donut selection',
 'UI24':'Donut click clears','UI25':'Period resets donut','UI26':'Legend keyboard',
 'UI28':'Panel receipts','UI31':'Panel counts / Panel late / Panel stock','UI32':'Panel overlay',
 'UI37':'Content fits laptop','UI38':'No horizontal overflow 1440','UI39':'No horizontal overflow 1920',
 'UI14':'Positive growth','UI15':'Negative growth','UI16':'Neutral growth','UI30':'Escape closes panel'}
for case in matrix:
 case.update(preconditions='Runtime merge/test@1f00e3e; presentation harness riêng, không kết nối DB. Live case cần DB demo được khôi phục quyền truy cập.',
  actual='Chưa chạy lại nghiệm thu live. MySQL demo :64559 không chạy; đọc metadata datadir cũ bị Access Denied.',
  status='BLOCKED' if case['id'].startswith(('BUS','SEC','REG')) else 'NOT_RUN',
  evidence='VT05_TongQuan_V1.4_Checkpoint.md',note='Không dùng kết quả fullstack cũ để công nhận đợt này. PASS UI chỉ trong presentation harness, không chứng minh dữ liệu/API/ACL live.')
 if case['id'] in passed:
  case.update(status='PASS',actual='Assertion PASS trong presentation harness: '+passed[case['id']],evidence='ui-results.json / '+passed[case['id']])
  if case['id'] in ['UI14','UI15','UI16','UI30']:case['evidence']='snapshot-ui-results.json / '+passed[case['id']]
 if case['id'] in ['UI38','UI39']:
  case['note']+=' Assertion xác nhận không tràn ngang; duyệt thiết kế bằng mắt vẫn pending.'
counts=collections.Counter(c['status'] for c in matrix)
(out/'test-matrix.json').write_text(json.dumps(matrix,ensure_ascii=False,indent=2),encoding='utf8')
(out/'test-matrix.md').write_text('# Acceptance matrix — 120 ca\n\nPASS UI chỉ là presentation; toàn bộ nghiệp vụ, ACL và hồi quy live chưa nghiệm thu.\n\n| ID | Requirement | Status | Evidence |\n|---|---|---|---|\n'+'\n'.join(f"| {c['id']} | {c['requirement']} | {c['status']} | {c['evidence']} |" for c in matrix),encoding='utf8')
shots=sorted(out.glob('[0-9][0-9]-*.png'))
gallery='<!doctype html><html lang="vi"><meta charset="utf-8"><title>VT05 — Evidence</title><style>body{font:16px system-ui;margin:24px;color:#123047}img{max-width:100%;border:1px solid #ccd4df}figure{margin:28px 0}</style><h1>VT05 V1.4 — bằng chứng giao diện</h1><p>Presentation harness riêng. Ảnh có biểu đồ dùng fixture được gắn nhãn; không phải dữ liệu/API live. Chưa nghiệm thu đầy đủ.</p>'
gallery+=''.join(f'<figure><figcaption>{html.escape(p.name)}</figcaption><a href="{p.name}"><img loading="lazy" src="{p.name}" alt="{html.escape(p.stem)}"></a></figure>' for p in shots)
(out/'preview.html').write_text(gallery,encoding='utf8')
checkpoint=f'''# VT05_TongQuan_V1.4_Checkpoint

## I. Environment

2026-12-21. Workspace `fe/my@acc30858afeb4c64d0457dd70137ee43ee288e88`. Runtime cô lập export từ `merge/test@1f00e3e`; không merge/commit/push và giữ các diff có sẵn. Owner: Mỹ dashboard CN; Minh báo cáo/kho/lifecycle; Lương order/Auth; Định consumer. Excel không có tại checkout để xác nhận tiến độ/deadline, dùng team-ownership.md hàng 56–61 và 62–73. Codex chỉnh theo yêu cầu người dùng.

Database Freeze đợt này: không seed/reset, migration, thay schema hoặc mutation nghiệp vụ. HTTP :60940 phục vụ assets; MySQL :64559 đã dừng. Hai lần khởi động lại không thành vì metadata datadir TEMP cũ báo EPERM/Access Denied; không thay quyền hoặc tạo DB khác để lách lỗi. Đây là lỗi quyền hệ điều hành, không phải automatic approval rejection.

## II. Implementation Summary

Tái sử dụng layout/menu nội bộ và backend/customer của bản export. VT05 ba tầng, bốn KPI đúng thứ tự, bốn kỳ, đường phân cách, panel bên phải, tooltip và trạng thái chưa có nguồn. Renderer line/donut thuần có tương tác chuột/bàn phím; chỉ gắn fixture trong harness, chưa nối doanh thu chưa xác minh. Không thêm endpoint HTTP.

File chính: `app/Services/TongQuanChiNhanh.php`, `KyBaoCaoChiNhanh.php`, `app/Views/VanHanh/TongQuanChiNhanh.php`, `public/js/BranchOverview.js`, `BranchAnalytics.js`, `public/tainguyen/BranchOverview.css`. `vt05-refresh.py` chép vào runtime và nối projection server vào layout runtime. `ReceptionUnified.css` sửa độ ưu tiên nút toggle của wrapper VT02; bản gốc nội dung backend giữ nguyên. Script chuẩn bị/chạy và harness ở thư mục cha.

Projection mới đọc read-only REPEATABLE READ, chỉ role VT05/branch từ session, một reference timestamp, không trả lịch sử toàn bộ về FE. Stock detail dùng GET API kho có sẵn khi mở panel. 110 file backend gốc và 55 file consumer được đối chiếu archive bằng verify.py; có thêm hai service projection/helper, vì vậy không gọi toàn bộ backend là không thay đổi. Không có bằng chứng checksum DB live ở đợt này.

## III. Data Verification

| Chỉ số | Nguồn / công thức | Verification status |
|---|---|---|
| Doanh thu thuần, line, donut | Báo cáo hiện có chưa xác nhận đủ recognition/refund/allocation | BLOCKED; vận hành hiện — |
| Lợi nhuận | Giá vốn snapshot hàng; thiếu cost dịch vụ | BLOCKED; không suy giá vốn lịch sử |
| Đơn hàng | Don_Hang branch phiên, Hoàn Thành, Ngay_Hoan_Thanh trong [start,end), gồm POS/online | SOURCE_AUDITED / PDO_DOUBLE_TESTED; SQL live NOT_RUN |
| So sánh kỳ | KyBaoCaoChiNhanh; 4 kỳ cùng NOW(6), clamp ngày, giữ cutoff và microseconds; DB offset phải +07 | 17 helper tests PASS; live NOT_RUN |
| Lượt thú hoàn thành | Thiếu timestamp hoàn thành và grouping lượt thú đã thống nhất | BLOCKED |
| Nhập/kiểm kê chờ duyệt | Nháp chưa đồng nghĩa chờ duyệt | BLOCKED policy |
| Quá giờ | Chưa có aggregate contract tiếp nhận thực tế đủ điều kiện | BLOCKED |
| Tồn thấp | vw_canh_bao_ton_kho: khả dụng <= định mức; distinct SKU theo branch | SOURCE_AUDITED / PDO_DOUBLE_TESTED; live NOT_RUN |
| Phòng | Count từng phòng; actual arrival/no departure; ready/cleaning theo physical enum; unknown giữ partial | SOURCE_AUDITED / PDO_DOUBLE_TESTED; live NOT_RUN |
| Grooming hôm nay | Chưa chốt per booking/pet với trường hợp qua ngày | BLOCKED |
| Workload | Thiếu ca/swap, thời lượng lưu trú/vệ sinh | BLOCKED |

## IV. UI Verification

21 ảnh đánh số tại [gallery](preview.html), thêm ảnh wrapper lễ tân. 01–10: unavailable/panel/kỳ/sidebar; 11–19 và 21: fixture biểu đồ riêng; 20: reduced motion. Mọi ảnh harness có nhãn, không phải screenshot sau đăng nhập live. Đã xem ảnh desktop; vẫn cần người dùng duyệt visual cuối.

Khác mẫu: giữ header/sidebar đang có theo yêu cầu không redesign component dùng chung (header 90px, menu VT05 11 nhóm thay vì mẫu 9); tên/profile harness chỉ dùng kiểm thử. Khoảng trắng nội dung được thu gọn ở laptop, không scale trang hoặc cắt dữ liệu. KPI/charts/ops không có nguồn hiển thị — thay vì số mẫu trên ảnh. Donut/line đẹp như mẫu chỉ được chứng minh ở fixture, chưa nhất quán với KPI live. Grooming/workload chưa đủ dữ liệu; chưa coi hoàn thành. Không có tuyên bố toàn bộ shared sidebar nằm trong 768px: assertion chỉ đo khối nội dung dashboard. Mobile/960px/1440/1920 không tràn ngang; zoom125–150% chưa chạy.

## V. Test Results

Acceptance matrix: Total {len(matrix)}; PASS {counts['PASS']}; FAIL {counts['FAIL']}; BLOCKED {counts['BLOCKED']}; NOT_RUN {counts['NOT_RUN']}. [Chi tiết](test-matrix.md), [JSON đầy đủ input/expected/actual/evidence](test-matrix.json).

Kiểm tra bổ sung, không cộng gộp vào 120 ca: 30/30 assertions presentation PASS; 12/12 assertions snapshot fixture PASS (bao gồm guard lỗi stock đến muộn khi chuyển panel); 12/12 projection PDO-double PASS; 17/17 period helper PASS; 8/8 wrapper VT02 harness PASS. Không có JS exception ở các harness. PDO double không chứng minh SQL chạy trên MySQL hoặc ACL end-to-end. Lint PHP/JS và đối chiếu source được ghi ở verification-results.json. Các E2E order/booking/kho/chăm sóc ở checkpoint fullstack trước là lịch sử, không chạy lại đợt freeze này.

## VI. Deferred Items

Giá vốn lịch sử; phân bổ cost dịch vụ; recognition doanh thu thuần và hoàn trả/voucher/cọc; phân bổ lịch kết hợp; completion timestamp/grouping lượt thú; thời lượng chăm sóc lưu trú/vệ sinh; ca/swap/trùng thời gian/quá tải; phân biệt Nháp/chờ duyệt; aggregate quá giờ; dependency trang nghiệp vụ VT05. Khôi phục quyền truy cập DB demo trước khi kiểm tra read projection, timezone, isolation, live branch/IDOR/SQLi/XSS và hồi quy mọi role. Không mở rộng API/schema để giải dependency khi chưa được duyệt.

## VII. Skill Learn

[32 Learn bổ sung](../../../docs/integration/vt05-overview-v1.4-runtime-learn.md), nguồn từ audit/source/test thực tế. Giữ lịch sử Learn cũ và thêm liên kết refinement vào FE/Integration Skill. Kết luận thiếu API của checkout cũ không được áp dụng chung cho runtime mới; runtime mới vẫn chưa có đủ dữ liệu V1.4.

## VIII. Final Status

**IMPLEMENTED_NOT_VERIFIED**. UI độc lập và đọc projection đã triển khai; còn live verification, số liệu nghiệp vụ và visual approval. Không dùng VERIFIED hoặc tuyên bố demo full toàn bộ hệ thống.
'''
(out/'VT05_TongQuan_V1.4_Checkpoint.md').write_text(checkpoint,encoding='utf8')
print(json.dumps({'acceptance':dict(counts),'total':len(matrix),'screenshots':len(shots)}))
