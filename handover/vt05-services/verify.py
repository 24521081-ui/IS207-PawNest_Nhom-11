from pathlib import Path
import hashlib, json, sys, difflib
out=Path(__file__).resolve().parent
base=out.parents[1]
layout='app/Views/layouts/KhungVanHanh.php'
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
if '--capture' in sys.argv:
    files=[p for folder in ['app','public','database'] for p in (base/folder).rglob('*') if p.is_file() and p.suffix in ['.php','.js','.css','.sql']]
    (out/'baseline.json').write_text(json.dumps({p.relative_to(base).as_posix():digest(p) for p in files},indent=2),encoding='utf8')
    (out/'layout.before').write_bytes((base/layout).read_bytes())
else:
    before=json.loads((out/'baseline.json').read_text(encoding='utf8'))
    changed=[name for name,sha in before.items() if digest(base/name)!=sha]
    assert changed==[layout],changed
    (out/'freeze-verification.json').write_text(json.dumps({'changed_existing':changed,'unchanged':len(before)-1,'database_unchanged':all(digest(base/n)==s for n,s in before.items() if n.startswith('database/'))},indent=2),encoding='utf8')
    (out/'task-layout.diff').write_text(''.join(difflib.unified_diff((out/'layout.before').read_text(encoding='utf8').splitlines(True),(base/layout).read_text(encoding='utf8').splitlines(True),fromfile=layout+'.before',tofile=layout)),encoding='utf8')
    def lum(c):
        rgb=[int(c[i:i+2],16)/255 for i in [1,3,5]]
        return sum(a*b for a,b in zip([x/12.92 if x<=0.04045 else ((x+.055)/1.055)**2.4 for x in rgb],[.2126,.7152,.0722]))
    colors={c:round(1.05/(lum(c)+.05),2) for c in ['#008744','#D32F35','#78838B','#286594','#90B7A7','#B6C8D5']}
    (out/'contrast.json').write_text(json.dumps(colors,indent=2),encoding='utf8')
    print(json.dumps({'changed_existing':changed,'unchanged':len(before)-1,'contrast':colors}))
