"""Read-only Git/source inspection and PHP preview routing smoke; never connects a browser or seeds DB."""
import base64
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
PHP = Path('C:/xampp/php/php.exe')


def git(*args):
    result = subprocess.run(['git', *args], cwd=ROOT, capture_output=True, encoding='utf-8', errors='replace')
    return {'exit': result.returncode, 'output': result.stdout.strip(), 'error': result.stderr.strip()}


index = (ROOT / 'public/index.php').read_text(encoding='utf-8-sig')
roles = {}
for route, role in re.findall(r"'([^']+)'\s*=>\s*\[\s*'role'\s*=>\s*'(VT0[2-6])'", index):
    roles[route] = role
cases = [{'trang': route, 'previewRole': role} for route, role in roles.items()]
for params in [
    {'trang': 'le-tan-tong-quan', 'tab': 'overview'},
    {'trang': 'le-tan-tong-quan', 'tab': 'history'},
    *({'trang': 'le-tan-lich-dat', 'tab': tab} for tab in ['rooms', 'services', 'assignments']),
    {'trang': 'le-tan-lich-dat', 'queue': 'fees'},
    *({'trang': 'branch-dashboard', 'view': view} for view in ['services', 'materials', 'products', 'inventory', 'donations']),
    *({'trang': 'system-reports', 'view': view} for view in ['finance', 'sales', 'services', 'stays', 'inventory', 'donations']),
]:
    cases.append({**params, 'previewRole': roles[params['trang']]})

evidence = {
    'scope': 'Local refs and registered worktrees on 2026-12-22; no fetch or checkout.',
    'head': git('rev-parse', 'HEAD'), 'branch': git('branch', '--show-current'),
    'worktrees': git('worktree', 'list', '--porcelain'),
    'references': {}, 'history': {}, 'render': [],
    'limitations': ['PHP HTML preview smoke only, not JavaScript execution, real login, live DB, ACL or mutation verification.',
                   'No claim about unfetched remote commits, deleted refs or external artifacts.'],
}
for ref in ['fe/my', 'feature/my-vt02-vt06', 'fe/merge']:
    tree = git('ls-tree', '-r', '--name-only', ref)
    paths = tree['output'].splitlines()
    evidence['references'][ref] = {
        'head': git('rev-parse', ref)['output'],
        'candidate_paths': [p for p in paths if re.search(r'Goods|Supply|Supplier|HangHoa|CungUng|Executive|Workforce|Warehouse|Reception|BranchOverview|vt06-goods', p)],
        'stock_supplier_text': git('grep', '-n', '-i', '-e', 'Lựa chọn nhà cung cấp', '-e', 'Tình trạng kho toàn hệ thống', ref, '--', 'app', 'public'),
    }
for name, args in {
    'goods_documents': ['log', '--all', '--oneline', '--', 'handover/vt06-goods', 'docs/integration/vt06-goods-learn.md'],
    'supplier_screen': ['log', '--all', '--oneline', '-S', 'Lựa chọn nhà cung cấp', '--', 'app', 'public'],
    'stock_screen': ['log', '--all', '--oneline', '-S', 'Tình trạng kho toàn hệ thống', '--', 'app', 'public'],
    'ui_layout': ['log', '--all', '--oneline', '--', 'app/Views/layouts/KhungVanHanh.php'],
    'all_ui_paths': ['log', '--all', '--name-only', '--format=', '--', 'app', 'public'],
}.items():
    value = git(*args)
    if name == 'all_ui_paths':
        value['output'] = '\n'.join(sorted({p for p in value['output'].splitlines() if re.search(r'Goods|Supply|Supplier|HangHoa|CungUng|Executive|Workforce|Warehouse|Reception|BranchOverview', p)}))
    evidence['history'][name] = value

worktree = Path('C:/Users/anhhi/AppData/Local/Temp/PawNest-fe-merge-14')
evidence['merge_worktree_status'] = git('-c', f'safe.directory={worktree.as_posix()}', '-C', str(worktree), 'status', '--short')
evidence['merge_worktree_candidate_paths'] = [p.relative_to(worktree).as_posix() for d in ['app', 'public', 'handover'] for p in (worktree / d).rglob('*') if p.is_file() and re.search(r'Goods|Supply|Supplier|HangHoa|CungUng|Executive|Workforce|Warehouse|Reception|vt06', str(p.relative_to(worktree)), re.I)]

if PHP.exists():
    with tempfile.TemporaryDirectory(prefix='pawnest-route-audit-') as session_dir:
        for query in cases:
            payload = base64.b64encode(json.dumps(query).encode()).decode()
            entry = json.dumps((ROOT / 'public/index.php').as_posix())
            code = f'''$_GET=json_decode(base64_decode('{payload}'),true);
$_SERVER['REMOTE_ADDR']='127.0.0.1';$_SERVER['HTTP_HOST']='127.0.0.1';
$_SERVER['REQUEST_METHOD']='GET';$_SERVER['SCRIPT_NAME']='/index.php';
ob_start();register_shutdown_function(function(){{
$html=ob_get_contents();ob_end_clean();
echo json_encode(['html'=>$html,'http'=>http_response_code(),'resolved'=>$GLOBALS['trang']??null,
'view'=>$GLOBALS['cauHinh']['file']??null,'includes'=>get_included_files(),
'fatal'=>error_get_last()],JSON_INVALID_UTF8_SUBSTITUTE);
}});include {entry};'''
            proc = subprocess.run([str(PHP), '-d', f'session.save_path={session_dir}', '-r', code], cwd=ROOT,
                                  env={**os.environ, 'PAWNEST_ENV': 'development'}, capture_output=True, encoding='utf-8', errors='replace')
            item = {'query': query, 'exit': proc.returncode, 'stderr': proc.stderr.strip()}
            try:
                raw = json.loads(proc.stdout)
                html = raw.pop('html')
                item.update(raw)
                item['includes'] = [p.replace('\\', '/').removeprefix(ROOT.as_posix() + '/') for p in item['includes']]
                item['scripts'] = re.findall(r'<script[^>]*src="([^"]+)"', html)
                item['styles'] = re.findall(r'<link[^>]*href="([^"]+\.css)"', html)
                item['mount_ids'] = re.findall(r'\bid="([^"]+)"', html)
                item['h1'] = re.findall(r'<h1[^>]*>(.*?)</h1>', html, re.S)
                item['missing_assets'] = [p for p in item['scripts'] + item['styles'] if not (ROOT / 'public' / p).is_file()]
                item['html_bytes'] = len(html.encode())
                expected_redirect = query['trang'] in ['warehouse-products', 'system-reports']
                dispatch_ok = (item['http'] == 302 and item['html_bytes'] == 0) if expected_redirect else (bool(item['h1']) and item['http'] in [False, 200])
                item['result'] = 'PASS' if dispatch_ok and proc.returncode == 0 and not proc.stderr.strip() and not item['missing_assets'] and item['fatal'] is None else 'REVIEW'
            except (ValueError, KeyError):
                item['result'] = 'ERROR'
                item['output_excerpt'] = proc.stdout[:500]
            evidence['render'].append(item)
else:
    evidence['limitations'].append('PHP unavailable; no preview render run.')

(OUT / 'evidence.json').write_text(json.dumps(evidence, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
matrix = ['# Route → View → renderer, fe/my local workspace', '',
          'Ngày 22/12/2026. Sinh từ PHP preview thực thi public/index.php; UI mới được xác định theo View và script đã nạp, không phải live E2E.', '',
          '| Role | Route / tham số | View khai báo → View thực nạp | Renderer | Trạng thái gắn UI |',
          '|---|---|---|---|---|']
new_scripts = {'ReceptionPayment', 'ReceptionCalendar', 'ReceptionAssignment', 'PhongLeTan', 'WarehouseOverview', 'WarehouseMovements', 'BranchOverview', 'BranchEmployees', 'BranchBookings', 'BranchRooms', 'BranchServices', 'BranchGoods', 'BranchReports', 'BranchInfo', 'ExecutiveDashboard', 'WorkforceDashboard'}
for item in evidence['render']:
    query = item['query']
    route = query['trang']
    label = route + ''.join('&' + k + '=' + v for k, v in query.items() if k not in ['trang', 'previewRole'])
    scripts = [Path(p).stem for p in item.get('scripts', [])]
    renderers = [s for s in scripts if s in new_scripts or s in ['AdminConsole', 'Management', 'LeTan', 'StaffDemo']]
    actual = [p.removeprefix('app/Views/VanHanh/') for p in item.get('includes', []) if p.startswith('app/Views/VanHanh/')]
    state = 'UI mới đã gắn' if new_scripts.intersection(scripts) else 'Renderer cũ'
    if route == 'le-tan-tong-quan' and query.get('tab') == 'overview':
        state = 'View tổng quan mới; còn nạp legacy scripts'
    elif new_scripts.intersection(scripts) and 'StaffDemo' in scripts:
        state = 'UI mới đã gắn; còn nạp legacy scripts'
    if item.get('http') == 302:
        state = 'Redirect alias (kiểm status PHP; chưa follow HTTP)'
    matrix.append(f"| {query['previewRole']} | `{label}` | `{item.get('view')}` → {', '.join(actual) or 'không render body'} | {', '.join(renderers) or '—'} | {state} |")
(OUT / 'ROUTE_MATRIX.md').write_text('\n'.join(matrix) + '\n', encoding='utf-8')
print(json.dumps({'routes': len(roles), 'cases': len(evidence['render']),
                  'pass': sum(x['result'] == 'PASS' for x in evidence['render']),
                  'review': [{ 'query': x['query'], 'stderr': x['stderr'], 'fatal': x.get('fatal'), 'missing': x.get('missing_assets')} for x in evidence['render'] if x['result'] != 'PASS'],
                  'refs': evidence['references'], 'historical_ui_paths': evidence['history']['all_ui_paths']}, ensure_ascii=False))
