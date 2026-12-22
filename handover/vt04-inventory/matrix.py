from pathlib import Path
import re,json,collections
prompt=Path(r'C:/Users/anhhi/.codex/attachments/9054217d-de91-4de7-9cbe-6a62c8141087/Pasted text.txt').read_text(encoding='utf-8')
passes={'UI25','UI27','UI28','UI30','UI34','UI35','BUS01','BUS02','BUS03','BUS04','BUS05','BUS06','BUS07','BUS08','BUS09','BUS10','BUS11','BUS12','BUS13','BUS14','BUS15','BUS16','BUS17','BUS18','BUS19','BUS23','BUS27','BUS28','BUS32','BUS40','REG02','REG07','REG12'}
rows=[]
for id,title in re.findall(r'\| ((?:UI|BUS|SEC|REG)\d\d) \| ([^|]+) \|',prompt):
 status='PASS' if id in passes else 'BLOCKED' if id.startswith('SEC') or id in {'BUS38','BUS39','REG16'} else 'NOT_RUN'
 req='R13–R17' if id.startswith('BUS') and int(id[3:])<=19 else 'R29–R45' if id.startswith('BUS') else 'R19–R47' if id.startswith('UI') else 'R60–R65' if id.startswith('SEC') else 'R53–R59'
 rows.append(dict(id=id,requirement=req,title=title.strip(),preconditions='Local preview VT04 / isolated fixture; no live inventory API',steps='See check.cjs and policy.cjs for executed assertions; otherwise execute the named case manually',expected=title.strip(),actual='Assertion passed; presentation only' if status=='PASS' else 'No branch-scoped API available' if status=='BLOCKED' else 'Not individually verified',status=status,evidence='policy-results.json / browser-results.json' if status=='PASS' else None))
assert len(rows)==120
Path('handover/vt04-inventory/test-cases.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
summary='| Nhóm | Tổng | PASS | FAIL | BLOCKED | NOT_RUN |\n|---|---:|---:|---:|---:|---:|\n'
for group in ['UI','BUS','SEC','REG']:
 subset=[r for r in rows if r['id'].startswith(group)];c=collections.Counter(r['status'] for r in subset);summary+=f"| {group} | {len(subset)} | {c['PASS']} | {c['FAIL']} | {c['BLOCKED']} | {c['NOT_RUN']} |\n"
Path('handover/vt04-inventory/test-summary.md').write_text(summary,encoding='utf-8')
