from pathlib import Path
import json, hashlib, difflib
out=Path(__file__).parent
base=out.resolve().parents[1]
before=json.loads((out/'baseline.json').read_text(encoding='utf8'))
checks={name:hashlib.sha256((base/name).read_bytes()).hexdigest()==sha for name,sha in before.items() if Path(name).as_posix()!='app/Views/layouts/KhungVanHanh.php'}
(out/'freeze-verification.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
assert all(checks.values()),checks
file='app/Views/layouts/KhungVanHanh.php'
old=(out/'KhungVanHanh.php.before').read_text(encoding='utf8').splitlines(True)
new=(base/file).read_text(encoding='utf8').splitlines(True)
(out/'task-layout.diff').write_text(''.join(difflib.unified_diff(old,new,fromfile=file+'.before',tofile=file)),encoding='utf8')
def luminance(color):
    rgb=[int(color[i:i+2],16)/255 for i in (1,3,5)]
    rgb=[v/12.92 if v<=0.04045 else ((v+0.055)/1.055)**2.4 for v in rgb]
    return sum(x*y for x,y in zip(rgb,[0.2126,0.7152,0.0722]))
contrast={color:round(1.05/(luminance(color)+0.05),2) for color in ['#1768C4','#008744','#B77900','#D32F35']}
(out/'contrast.json').write_text(json.dumps(contrast,indent=2),encoding='utf8')
results=json.loads((out/'test-results.json').read_text(encoding='utf8'))['results']
print(json.dumps({'freeze':all(checks.values()),'checks':len(checks),'browser_pass':sum(r['status']=='PASS' for r in results),'browser_total':len(results),'contrast':contrast}))
