// Loopback-only presentation demo. Does not proxy cookies, POSTs or API calls.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),publicRoot=path.join(root,'public');
const roles={VT02:['Lễ tân','le-tan-lich-dat'],VT03:['Chăm sóc','care-assignments'],VT04:['Kho hàng','warehouse-dashboard'],VT05:['Quản lý chi nhánh','branch-dashboard'],VT06:['Tổng quản lý','system-dashboard']};
const fixture=structuredClone(require('../vt02-calendar/fixture.cjs'));
for(let i=0;i<36;i++){
 const date='2026-12-'+String(20+Math.floor(i/6)).padStart(2,'0'),hour=String(8+i%6*2).padStart(2,'0');
 fixture.bookings.push({id:'BOOK-EXTRA-'+String(i+1).padStart(3,'0'),branch:'CN01',customer:{name:['Nguyễn Hà Anh','Trần Minh Thư','Lê Hoàng Nam','Phạm Ngọc Mai','Võ Gia Hân','Đặng Thanh Hà'][i%6],phone:'0900 000 000'},kind:['Grooming','Lưu trú','Kết hợp'][i%3],receiveAt:date+'T'+hour+':15:00+07:00',handoverAt:date+'T'+String(Number(hour)+1).padStart(2,'0')+':45:00+07:00',receivedAt:i%4===1?date+'T'+hour+':15:00+07:00':null,handedOverAt:null,status:i%11===0?'cancelled':'confirmed',unread:i%4===0,pets:Array.from({length:i%5===0?2:1},(_,j)=>({id:'PET-EXTRA-'+i+'-'+j,name:['Bắp','Mochi','Bông','Milo','Lucky','Mây'][((i+j)%6)],service:i%3===1?'Lưu trú mẫu':'Tắm, sấy và vệ sinh móng',employeeName:i%3?'Lê Thanh Hà':'Trần Minh Tú',completed:false}))});
}
const portal=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>PawNest · 5 vai trò có dữ liệu mẫu</title><style>body{font:16px/1.6 'Segoe UI',sans-serif;color:#27364b;max-width:1000px;margin:60px auto;padding:20px}h1{font-size:28px}a{display:block;border:1px solid #d6dce1;padding:18px;margin:12px 0;color:inherit;text-decoration:none;border-radius:5px}a:hover{background:#edf4ff}small{color:#526176}</style><h1>PawNest · Demo 5 vai trò</h1><p>Dữ liệu mẫu giao diện · không phải số liệu kinh doanh thật · API bị chặn trên bản demo này.</p>${Object.entries(roles).map(([r,[label,route]])=>`<a href="index.php?trang=${route}&previewRole=${r}" target="_blank">${r} · ${label} →</a>`).join('')}<small>Các thao tác mô phỏng cũ có thể lưu trong browser storage riêng của cổng demo. Không kết nối hay ghi database.</small></html>`;
const server=http.createServer(async(req,res)=>{
 try{
 const url=new URL(req.url,'http://127.0.0.1');
 res.setHeader('Cache-Control','no-store');
 if(req.method!=='GET'||url.pathname.startsWith('/api/')){res.writeHead(405,{'Content-Type':'application/json'});return res.end(JSON.stringify({error:'Bản demo dữ liệu mẫu không gọi API nghiệp vụ.'}));}
 if(url.pathname==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(portal);}
 if(url.pathname==='/sample.js'){res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(fs.readFileSync(path.join(__dirname,'sample.js')));}
 if(url.pathname==='/extra-data.js'){res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(fs.readFileSync(path.join(__dirname,'extra-data.js')));}
 if(url.pathname==='/reception-overview.js'){res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(fs.readFileSync(path.join(__dirname,'reception-overview.js')));}
 if(url.pathname==='/rooms-fixture.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(require('../vt02-rooms/demo-data.cjs')));}
 if(url.pathname==='/calendar-fixture.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(fixture));}
 if(url.pathname==='/index.php'){
   const role=url.searchParams.get('previewRole');
   if(!roles[role]){res.writeHead(302,{Location:'/'});return res.end();}
   // Upstream gets no session cookie: only existing development preview is reachable.
   const upstream=await fetch('http://127.0.0.1:60937'+url.pathname+url.search,{redirect:'manual'});
   let html=await upstream.text();
   if(!html.includes('"preview":true')){res.writeHead(403);return res.end('Only local development preview is allowed.');}
   html=html.replace('<script src="js/StaffTable.js" defer>', '<script src="/extra-data.js" defer></script><script src="js/StaffTable.js" defer>');
   html=html.replace('</body>','<script src="/reception-overview.js" defer></script><script src="/sample.js" defer></script></body>');
   res.writeHead(upstream.status,{'Content-Type':'text/html; charset=utf-8'});return res.end(html);
 }
 if(!/^\/(js|tainguyen)\//.test(url.pathname)){res.writeHead(404);return res.end();}
 const file=path.resolve(publicRoot,'.'+decodeURIComponent(url.pathname));
 if(!file.startsWith(publicRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
 const mime={'.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.ttf':'font/ttf','.woff2':'font/woff2'};
 if(url.pathname==='/js/AdminConsole.js'){
   const code=fs.readFileSync(file,'utf8');
   const extended=code.replace(/    return data;\r?\n}/,'    return window.extendRoleData ? window.extendRoleData(data) : data;\n}').replace('{root:adminRoot,admin,db,esc:escAdmin,operations:loadOperations}','{root:adminRoot,admin,db:window.extendRoleData ? window.extendRoleData(db) : db,esc:escAdmin,operations:loadOperations}');
   res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(extended);
 }
 if(/^\/js\/Warehouse(Overview|Receipt|Count)Fixture\.js$/.test(url.pathname)){
   res.setHeader('Content-Type','text/javascript; charset=utf-8');return res.end(fs.readFileSync(file,'utf8')+'\nwindow.extendWarehouseSamples?.();\n');
 }
 res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
 }catch(error){res.writeHead(502,{'Content-Type':'text/plain; charset=utf-8'});res.end('Demo upstream chưa sẵn sàng: '+error.message);}
});
server.listen(60938,'127.0.0.1',()=>console.log('ROLE_SAMPLE_DEMO=http://127.0.0.1:60938/'));
