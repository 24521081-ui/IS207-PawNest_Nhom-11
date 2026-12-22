import pathlib,subprocess,json
base=pathlib.Path(__file__).resolve().parent;root=base.parents[1]
node=pathlib.Path.home()/'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node.exe'
checks=[]
for name in ['app/Services/KyBaoCaoChiNhanh.php','app/Services/TongQuanChiNhanh.php','app/Views/VanHanh/TongQuanChiNhanh.php','handover/fullstack-demo/runtime/app/Views/layouts/KhungNoiBoMoi.php','handover/fullstack-demo/runtime/app/Views/layouts/FrameLeTanMoi.php']:
 r=subprocess.run(['C:/xampp/php/php.exe','-l',str(root/name)],capture_output=True,text=True);checks.append({'check':'PHP lint '+name,'status':'PASS' if r.returncode==0 else 'FAIL','output':r.stdout+r.stderr})
for name in ['public/js/BranchOverview.js','public/js/BranchAnalytics.js','handover/fullstack-demo/runtime/public/js/ReceptionUnified.js']:
 r=subprocess.run([str(node),'--check',str(root/name)],capture_output=True,text=True);checks.append({'check':'JS syntax '+name,'status':'PASS' if r.returncode==0 else 'FAIL','output':r.stdout+r.stderr})
source=json.loads((base/'source-verification.json').read_text())
checks.append({'check':'Original backend/customer archive hashes','status':'PASS' if not source['backendDifferences'] and not source['customerDifferences'] else 'FAIL','evidence':source,'limitation':'Additional projection/helper services not present in original archive; not a DB content checksum.'})
(base/'vt05-v1.4/verification-results.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps({'pass':sum(x['status']=='PASS' for x in checks),'fail':[x for x in checks if x['status']=='FAIL']}))
raise SystemExit(any(x['status']=='FAIL' for x in checks))
