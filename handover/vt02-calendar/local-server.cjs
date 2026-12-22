const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const workspace=path.resolve(__dirname,'../..');
function html(mode='calendar') {return execFileSync('C:/xampp/php/php.exe',[path.join(__dirname,'render-fixture.php'),mode],{encoding:'utf8'});}
function createServer({demo=false}={}) {
    const pages=new Map();
    for(const mode of ['calendar','overview','services','assignments','rooms']) pages.set('/'+mode,html(mode));
    for(const mode of ['calendar','overview']) pages.set('/before-'+mode,fs.readFileSync(path.join(__dirname,`before-${mode}.html`),'utf8'));
    const fixture=require('./fixture.cjs');
    let demoHtml=pages.get('/calendar');
    if(demo) {
        const script=`<script>window.addEventListener('load',function(){ReceptionCalendar.mount(document.getElementById('reception-calendar'),{snapshot:${JSON.stringify(fixture).replace(/</g,'\\u003c')},now:function(){return new Date('2026-12-20T11:05:00+07:00')}});window.updateReceptionClock=function(){document.getElementById('reception-clock').textContent='UI fixture · 11:05 · 20/12/2026';};window.updateReceptionClock();});</script>`;
        demoHtml=demoHtml.replace('</body>',script+'</body>');
        // Every Calendar entry, including sidebar/query navigation, must keep the demo data.
        pages.set('/calendar',demoHtml);
    }
    const mime={'.css':'text/css','.js':'text/javascript','.ttf':'font/ttf','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
    return http.createServer((req,res)=>{
        let url;try{url=new URL(req.url,'http://localhost');}catch{res.writeHead(400);return res.end();}
        let relative;try{relative=decodeURIComponent(url.pathname);}catch{res.writeHead(400);return res.end();}
        res.setHeader('Cache-Control','no-store');
        let body=relative==='/'?demoHtml:pages.get(relative);
        if(relative==='/index.php') {
            const route=url.searchParams.get('trang'),tab=url.searchParams.get('tab');
            body=pages.get(route==='le-tan-tong-quan'&&tab==='overview'?'/overview':tab==='services'?'/services':tab==='assignments'?'/assignments':tab==='rooms'?'/rooms':'/calendar');
        }
        if(body) {res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(body);}
        if(!/^\/(tainguyen|js)\//.test(relative)){res.writeHead(404);return res.end();}
        const file=path.resolve(workspace,'public','.'+relative);
        if(!file.startsWith(path.join(workspace,'public')+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end();}
        res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
    });
}
module.exports={createServer,html};
if(require.main===module){const server=createServer({demo:true});server.listen(Number(process.argv[2])||0,'127.0.0.1',()=>console.log(`CALENDAR_DEMO=http://127.0.0.1:${server.address().port}/`));}
