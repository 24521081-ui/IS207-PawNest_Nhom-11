from pathlib import Path
import subprocess,os,json,re,base64,tempfile
ROOT=Path(__file__).resolve().parents[2];OUT=Path(__file__).parent
PHP='C:/xampp/php/php.exe'
NODE='C:/Users/anhhi/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
lint=[]
for folder,ext,command in [('app/Views','.php',[PHP,'-l']),('public/js','.js',[NODE,'--check'])]:
 for f in (ROOT/folder).rglob('*'+ext):
  p=subprocess.run(command+[str(f)],capture_output=True,text=True)
  lint.append({'file':f.relative_to(ROOT).as_posix(),'passed':p.returncode==0,'error':p.stderr.strip() if p.returncode else ''})
(OUT/'lint-results.json').write_text(json.dumps(lint,ensure_ascii=False,indent=2),encoding='utf8')
index=(ROOT/'public/index.php').read_text(encoding='utf-8-sig')
roles=dict(re.findall(r"'([^']+)'\s*=>\s*\[\s*'role'\s*=>\s*'(VT0[2-6])'",index))
cases=[{'trang':route,'previewRole':role} for route,role in roles.items()]
for params in [{'trang':'le-tan-tong-quan','tab':'overview'},{'trang':'le-tan-tong-quan','tab':'history'},*({'trang':'le-tan-lich-dat','tab':t} for t in ['rooms','services','assignments']),*({'trang':'branch-dashboard','view':v} for v in ['services','materials','products','inventory','donations']),*({'trang':r,'backend':'1'} for r in ['le-tan-pos','warehouse-inbound','warehouse-stocktake','branch-bookings'])]:cases.append({**params,'previewRole':roles[params['trang']]})
results=[]
with tempfile.TemporaryDirectory() as sessions:
 for query in cases:
  payload=base64.b64encode(json.dumps(query).encode()).decode()
  code=f"""$_GET=json_decode(base64_decode('{payload}'),true);$_SERVER['REMOTE_ADDR']='127.0.0.1';$_SERVER['HTTP_HOST']='127.0.0.1';$_SERVER['REQUEST_METHOD']='GET';$_SERVER['SCRIPT_NAME']='/index.php';ob_start();register_shutdown_function(function(){{$html=ob_get_clean();echo json_encode(['html'=>$html,'http'=>http_response_code(),'fatal'=>error_get_last()],JSON_INVALID_UTF8_SUBSTITUTE);}});include '{ROOT.as_posix()}/public/index.php';"""
  p=subprocess.run([PHP,'-d','session.save_path='+sessions,'-r',code],cwd=ROOT,env={**os.environ,'PAWNEST_ENV':'development'},capture_output=True,encoding='utf8',errors='replace')
  try:
   data=json.loads(p.stdout);html=data.pop('html');assets=re.findall(r'(?:src|href)="((?:js|tainguyen)/[^"?]+)',html)
   missing=[a for a in assets if not (ROOT/'public'/a).is_file()]
   results.append({'query':query,**data,'stderr':p.stderr,'missing':missing,'passed':not data['fatal'] and not p.stderr and not missing and p.returncode==0 and (bool(html) or data['http']==302)})
  except ValueError:results.append({'query':query,'passed':False,'output':p.stdout[:500],'stderr':p.stderr})
(OUT/'route-results.json').write_text(json.dumps(results,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'lintCases':len(lint),'lintFailed':[x for x in lint if not x['passed']],'routes':len(results),'routeFailed':[x for x in results if not x['passed']]},ensure_ascii=False))
