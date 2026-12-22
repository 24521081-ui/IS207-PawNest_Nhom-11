import pathlib,zipfile,json,hashlib,subprocess
out=pathlib.Path(__file__).resolve().parent;target=out/'runtime'
protected=[];customer=[]
with zipfile.ZipFile(out/'backend.zip') as z:
 for name in z.namelist():
  if name.endswith('/'):continue
  if name.startswith(('app/Core/','app/Controllers/','app/Models/','app/Services/','public/api/','database/')):
   p=target/name;protected.append({'file':name,'same':p.exists() and hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256(z.read(name)).digest()})
  if name.startswith(('app/Views/CuaHang/','app/Views/TaiKhoan/')) or name in ['public/js/DatLich.js','public/js/DatHang.js','public/js/GioHang.js','public/js/DonHang.js']:
   p=target/name;customer.append({'file':name,'same':p.exists() and hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256(z.read(name)).digest()})
# Remove transient session tokens/credential stamps from evidence at rest.
def redact(v):
 if isinstance(v,list):return [redact(x) for x in v]
 if isinstance(v,dict):return {k:('[redacted]' if k.lower() in ['csrf_token','credential_stamp','mat_khau_bam','password','csrfToken'.lower()] else redact(x)) for k,x in v.items()}
 return v
for f in out.glob('*.json'):
 try:data=json.loads(f.read_text(encoding='utf-8-sig'));f.write_text(json.dumps(redact(data),ensure_ascii=False,indent=2),encoding='utf8')
 except (ValueError,UnicodeError):pass
report={'protectedBackendFiles':len(protected),'backendDifferences':[x for x in protected if not x['same']],'customerFiles':len(customer),'customerDifferences':[x for x in customer if not x['same']]}
(out/'source-verification.json').write_text(json.dumps(report,indent=2),encoding='utf8')
print(json.dumps(report))
