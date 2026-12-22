from pathlib import Path
import re,json
base=Path(__file__).resolve().parent
spec=Path('C:/Users/anhhi/.codex/attachments/19cc8450-12ad-47c6-a985-33e930078ba8/Pasted text.txt').read_text(encoding='utf-8')
cases=[]
for group,num,requirement in re.findall(r'^(UI|BUS|SEC|REG)(\d{2})\. (.+)$',spec,re.M):
    blocked=group=='SEC' or group=='BUS'
    cases.append(dict(id=group+num,requirement=requirement,preconditions='Current checkout; read API unavailable',steps='Exercise requirement on branch-scoped test environment; see check.cjs for smoke procedure',expected=requirement,actual='Backend contract unavailable' if blocked else 'Route HTTP 500 prevents browser verification',evidence='VT04_BienDongKho_V1.5_Checkpoint.md',status='BLOCKED' if blocked else 'NOT_RUN'))
assert len(cases)==120,len(cases)
(base/'test-cases.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2),encoding='utf-8')
topics=re.findall(r'^\| (SK\d{2}) \| ([^|]+) \| ([^|]+) \|',spec,re.M)
assert len(topics)==32
text=['# VT04 Biến động kho V1.5 — Learn\n','21/12/2026. Source audit và UI triển khai; runtime backend BLOCKED, browser route HTTP 500. Không suy thiết kế được duyệt thành triển khai đã nghiệm thu.\n']
for id,title,meaning in topics:
    text.append(f'## {id} — {title.strip()}\n\nKhái niệm: {meaning.strip()}. PawNest: ledger mới chỉ có delta trong Bien_Dong_TK, chưa có read contract hoặc snapshot đã chứng minh.\n\nNguồn: `public/js/WarehouseMovements.js`, `app/Views/VanHanh/Kho/Movements.php`, `public/tainguyen/WarehouseMovements.css`; schema tham chiếu `database/01_Tables.sql`. Áp dụng trong audit/checkpoint theo đúng giới hạn dữ liệu, giữ shell và không tạo nghiệp vụ mới. Tránh suy dữ liệu hoặc quyền từ fixture, ENUM hay menu.\n\nKiểm thử: PHP/Node syntax PASS; hành vi runtime NOT_RUN do HTTP 500, API/ACL/snapshot BLOCKED. Bài học: cần bằng chứng trên đúng checkout trước khi gắn trạng thái PASS; xem mapping và pending decisions trong checkpoint.\n')
Path('docs/integration/vt04-movements-learn.md').write_text('\n'.join(text),encoding='utf-8')
print('Generated 120 acceptance cases and 32 Learn entries')
