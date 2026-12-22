from pathlib import Path
import hashlib,json,sys,difflib
out=Path(__file__).resolve().parent;base=out.parents[1]
allowed=['public/index.php','app/Views/layouts/KhungVanHanh.php','app/Views/Components/ManagementPages.php']
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
if '--capture' in sys.argv:
    files=[p for folder in ['app','public','database'] for p in (base/folder).rglob('*') if p.is_file() and p.suffix in ['.php','.js','.css','.sql']]
    (out/'baseline.json').write_text(json.dumps({p.relative_to(base).as_posix():sha(p) for p in files},indent=2),encoding='utf8')
    for name in allowed:(out/(Path(name).name+'.before')).write_bytes((base/name).read_bytes())
else:
    before=json.loads((out/'baseline.json').read_text(encoding='utf8'));changed=[n for n,h in before.items() if sha(base/n)!=h]
    assert set(changed)==set(allowed),changed
    for name in allowed:(out/(Path(name).name+'.diff')).write_text(''.join(difflib.unified_diff((out/(Path(name).name+'.before')).read_text(encoding='utf8').splitlines(True),(base/name).read_text(encoding='utf8').splitlines(True),fromfile=name+'.before',tofile=name)),encoding='utf8')
    result={'changed_existing':changed,'unchanged':len(before)-len(changed),'database_unchanged':all(sha(base/n)==h for n,h in before.items() if n.startswith('database/'))}
    (out/'freeze-verification.json').write_text(json.dumps(result,indent=2),encoding='utf8');print(json.dumps(result))
