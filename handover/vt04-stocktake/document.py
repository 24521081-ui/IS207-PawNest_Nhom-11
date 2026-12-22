from pathlib import Path
import json,re,collections
folder=Path('handover/vt04-stocktake')
prompt=Path(r'C:/Users/anhhi/.codex/attachments/419efbe4-b8dc-4919-98af-c626d20910fe/Pasted text.txt').read_text(encoding='utf-8')
models=json.loads((folder/'model-results.json').read_text());ids={r['id'] for r in models if r['id'].startswith('BUS-')}
passed=ids|set('UI-T05 UI-T06 UI-T07 UI-T12 UI-T23 UI-T25 UI-T26 UI-T28 UI-T30 UI-T33 UI-T34 UI-T35 BUS-T01 BUS-T02 BUS-T03 BUS-T04 BUS-T06 BUS-T08 BUS-T11 BUS-T12 BUS-T45 REG-T12'.split())
rows=[]
for id,title in re.findall(r'\| ((?:UI|BUS|SEC|REG)-T\d\d) \| ([^|]+) \|',prompt):
 blocked=id.startswith('SEC-') or (id.startswith('BUS-') and int(id[-2:])>=41 and id!='BUS-T45') or id in ['REG-T02','REG-T06','REG-T07','REG-T08','REG-T09','REG-T10','REG-T11','REG-T13','REG-T14']
 status='PASS' if id in passed else 'BLOCKED' if blocked else 'NOT_RUN'
 rows.append(dict(id=id,preconditions='Local PHP 8074 / Chrome / server-gated VT04 preview; no live count API',input=title.strip(),steps='Run model.cjs / check.cjs for executed assertions. Otherwise execute the described case after backend contract is available.',expected=title.strip(),actual='Executed isolated fixture/presentation assertion PASS' if status=='PASS' else 'No verified live backend contract/environment' if status=='BLOCKED' else 'Not individually run',status=status,evidence='model-results.json / model.cjs' if id in ids else 'browser-results.json / check.cjs / screenshots' if status=='PASS' else None))
assert len(rows)==120
(folder/'test-cases.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
summary='| Nhóm | Tổng | PASS | FAIL | BLOCKED | NOT_RUN |\n|---|---:|---:|---:|---:|---:|\n'
for group in ['UI','BUS','SEC','REG','TOTAL']:
 subset=rows if group=='TOTAL' else [r for r in rows if r['id'].startswith(group)];c=collections.Counter(r['status'] for r in subset);summary+=f"| {group} | {len(subset)} | {c['PASS']} | {c['FAIL']} | {c['BLOCKED']} | {c['NOT_RUN']} |\n"
(folder/'test-summary.md').write_text(summary,encoding='utf-8')
concepts=[
('Information Architecture','List, selector, count form have distinct purposes','WarehouseCount.js','pick()/form()','Do not add count actions to Overview/Inventory'),
('Minimalist Enterprise UI','No need for count dashboard or financial values','CountWorkspace.php','Single table without money columns','Do not add KPI cards'),
('Design Token Reuse','Counting must match VT04 operations','WarehouseCount.css','Navy actions, thin grey borders','Do not recolor global role theme'),
('Shared Component Architecture','Copying inventory selector duplicates search/selection','WarehouseInventory.js','warehouse-selector-mode switches five-column view','Do not duplicate the entire inventory implementation'),
('Accessible Data Table','Count and reason inputs need SKU labels','CountWorkspace.php / WarehouseCount.js','aria-label includes SKU','Do not rely on color alone'),
('Keyboard Focus Management','Dialog/panel close must be operable','WarehouseCount.js','Native dialog, X and Escape','Do not remove focus-visible globally'),
('Scroll Containment','Large counts overflow laptop height','WarehouseCount.css','#wc-scroll flex:1; min-height:0','Do not crop content with hidden overflow'),
('Sticky Header Management','Multiple group headers obscure counted rows','CountWorkspace.php','One thead, opaque sticky th','Do not add a sticky header per group'),
('Fixed Action Footer','Review/cancel must remain reachable','CountWorkspace.php','.wr-form-footer outside scroll','Do not place footer inside tbody'),
('Progressive Disclosure','Historical details need an overlay','WarehouseCount.js','panel() uses saved fixture lines','Do not replace history with current stock'),
('Contextual Action','Starting selection must not create a document','WarehouseCount.js','#wc-start only adds memory draft','Do not generate database IDs in browser'),
('Shared SKU Selection','Warehouse selection differs from page selection','WarehouseInventory.js','allWarehouse() versus wi-all','Do not treat filtered page as whole warehouse'),
('Selection State Management','Appending counted SKU must preserve results','WarehouseCountDraft.js','add() skips existing keys','Do not reset prior snapshot/count/reason'),
('Indeterminate Checkbox','Partial page selection needs a third state','WarehouseInventory.js','eligible count sets indeterminate','Do not select items already in draft'),
('Draft State Management','No persistence API exists','WarehouseCountDraft.js','lines Map / note in memory','Do not claim durable save or use browser storage'),
('User Input Preservation','Rendering entire form on each keystroke loses focus','WarehouseCount.js','input updates delta cell and totals only','Do not rebuild App Shell per input'),
('Completion Progress','Empty input does not mean counted zero','WarehouseCountDraft.js','summary() counts valid quantities only','Do not use truthiness to count zero'),
('Conditional Input Validation','Reasons only matter for nonzero variance','WarehouseCount.js','disabled reason on unknown/matched result','Do not submit a stale reason after matching'),
('Error Recovery','Unknown backend state is not a successful count','WarehouseCount.js','Review confirmation remains disabled','Do not create a fake success receipt'),
('Input Bias Prevention','Prefilled system quantities can bias physical counting','WarehouseCountDraft.js','count starts as empty string','Do not prefill zero or previous counts'),
('Physical Inventory Counting','Reserved stock can still be physically present','WarehouseCountDraft.js','system uses item.actual','Do not compare counted units against available'),
('Cycle Counting','A session may count one SKU or many','WarehouseCount.js','Partial selection and whole warehouse option','Do not force every count to cover all SKU'),
('Inventory Reconciliation','Delta must preserve decimal precision','WarehouseCountDraft.js','Scaled BigInt: counted minus snapshot','Do not subtract binary floating point quantities'),
('Variance Analysis','Mixed units cannot be summed meaningfully','WarehouseCount.js','diff() counts mismatched SKU','Do not sum negative bags with positive bottles'),
('Null vs Zero','Uncounted and no physical stock are different states','WarehouseCountDraft.js','quantity(\'\') null; quantity(\'0\') 0n','Do not use Number(\'\') or fallback zero'),
('Inventory Snapshot','History must retain original system quantity','WarehouseCountFixture.js','Historical 24 remains 24 despite current inventory 4','Do not recalculate historical differences'),
('Reserved Stock Protection','A reduction can violate reserved-stock invariant','database/04_Procedures.sql (read only)','sp_bien_dong_ton checks physical >= reserved','Do not release holds or cancel orders from count UI'),
('Inventory Adjustment','Count submission and adjustment are separate','WarehouseCount.js','No API write or procedure call','Do not update inventory in memory as business success'),
('Concurrent Transaction Control','Sales may occur while counting','database/04_Procedures.sql (read only)','sp_xac_nhan_kiem_ke locks and checks snapshot/movement','Do not lock entire warehouse throughout UI session'),
('Stale Data Detection','Equal quantity does not prove no intervening movement','database/01_Tables.sql (read only)','CT_Kiem_Ke.Ma_BD_Cuoi plus SL_He_Thong','Do not rely on frontend timestamp as version'),
('Separation of Duties','VT04 records counts; manager approval stays separate','WarehouseCount.js','No approve button, no fabricated approved state','Do not map Nháp to approved/completed'),
('Transaction Safety and Idempotency','Procedure presence does not prove caller transaction/ACL/replay safety','Checkpoint / WarehouseCount.js','Submit blocked pending actual API and result lookup','Do not claim disabled UI makes backend idempotent')]
text='# VT04 Kiểm kê V1.0 — Learn\n\n21/12/2026. UI_READY_BACKEND_BLOCKED. Uses existing FE/Integration Learn structure; Backend skill used for read-only SQL audit. Each row records concept, PawNest problem/cause, application/source example, mistake to avoid and verification.\n\n| Concept | PawNest problem / cause | Application / file / example | Avoid | Verification |\n|---|---|---|---|---|\n'
for name,problem,file,example,avoid in concepts:
 verify='model.cjs + model-results.json' if file=='WarehouseCountDraft.js' else 'check.cjs + browser-results.json; individual coverage in test-cases.json'
 if 'database/' in file:verify='Source audit only; live concurrency/security BLOCKED, not PASS'
 text+=f'| {name} | {problem}. Existing demo/absent live contract cannot establish production behavior. | `{file}`: {example}. | {avoid}. | {verify}. |\n'
text+='''\n## Eight required lessons\n\n1. Physical vs available: compare actual stock; holds may be physically present.\n2. Null vs zero: empty is uncounted, zero is a valid count.\n3. Input bias: never prefill counted quantity from system stock or prior count.\n4. Snapshot integrity: saved historical system/count values do not change when current inventory changes.\n5. Concurrent transactions: a stale difference can be false; never blindly subtract it from new inventory.\n6. Reserved stock: never cancel orders, release holds or clamp stock to bypass an invariant.\n7. Approval boundary: recording/submit does not adjust stock; manager approval remains outside VT04.\n8. Shared component: inventory selector is shared, count and receipt draft/submit logic remain separate.\n\n## Limits\n\nThe new count draft is memory-only across the four-screen workspace. Leaving for movements/reload/close loses it with browser beforeunload where available. Historical and draft contexts in fixtures are explicitly unverified presentation inputs. No frontend timestamp/version is fabricated as proof of consistency. API list/snapshot/context/revalidation/submit and object ACL are absent. Existing SQL checks do not replace a tested authenticated transactional Service. No mock fallback, schema changes or live business writes.\n'''
Path('docs/integration/vt04-stocktake-learn.md').write_text(text,encoding='utf-8')
