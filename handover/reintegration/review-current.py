from pathlib import Path
import subprocess,json,hashlib

root=Path(__file__).resolve().parents[2]
out=Path(__file__).parent
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest().upper()
tracked=subprocess.check_output(['git','diff','--name-only'],cwd=root,text=True).splitlines()
untracked=subprocess.check_output(['git','ls-files','--others','--exclude-standard'],cwd=root,text=True).splitlines()
files=[p for p in tracked+untracked if p.startswith(('app/','public/'))]
review=[]
for name in files:
    p=root/name
    binary=p.suffix in ('.woff','.woff2','.ttf','.png','.jpg','.webp')
    text='' if binary else p.read_text(encoding='utf-8-sig')
    review.append({'file':name,'sha256':sha(p),'bytes':p.stat().st_size,'lines':None if binary else len(text.splitlines()),'conflict_markers':any(line.startswith(('<<<<<<< ','>>>>>>> ')) for line in text.splitlines())})
protected=json.loads((out/'team-protected-baseline.json').read_text(encoding='utf-8-sig'))
changed=[name for name,value in protected.items() if not (root/name).is_file() or sha(root/name)!=value.upper()]
report={'branch':subprocess.check_output(['git','branch','--show-current'],cwd=root,text=True).strip(),'head':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),'reviewed':review,'protected_count':len(protected),'protected_changed':changed,'excel_present':bool(list(root.rglob('PawNest_KeHoach_FE_BE_ChiTiet.xlsx')))}
original=json.loads((out/'original-preservation.json').read_text(encoding='utf-8-sig'))
source=Path('C:/Users/anhhi/Documents/GitHub/PawNest-Integration')
original_head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=source,text=True).strip()
report['original_worktree']={'head':original_head,'baseline_head':original['head'],'files_checked':len(original['files']),'changed':[name for name,value in original['files'].items() if not (source/name).is_file() or sha(source/name)!=value.upper()]}
(out/'review-current.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'files_reviewed':len(review),'protected_count':len(protected),'protected_changed':changed,'conflict_files':[r['file'] for r in review if r['conflict_markers']],'excel_present':report['excel_present'],'original_worktree':report['original_worktree']},ensure_ascii=False))
